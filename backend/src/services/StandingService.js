import { literal, Op } from 'sequelize';
import {
  db,
  Ranking,
  Stage,
  Ship,
  Point,
} from '../models/index.js';
import { AppError } from '../utils/apiResponse.js';

const TOP_PER_HEAT_SQUAD = 5;
const TOP_FOR_FINAL = 7;

function normalizeTimeMs(timeStr) {
  if (!timeStr) return Number.MAX_SAFE_INTEGER;
  const [hms, msPart = '0'] = String(timeStr).split('.');
  const [hh, mm, ss] = hms.split(':').map(Number);
  const ms = Number(msPart.padEnd(3, '0').slice(0, 3));
  return ((hh * 3600 + mm * 60 + ss) * 1000) + ms;
}

export class StandingService {
  async #assertShipsExist(shipIds, transaction) {
    const existingShips = await Ship.findAll({
      where: { ship_id: { [Op.in]: shipIds } },
      attributes: ['ship_id'],
      transaction,
    });

    const foundShipIds = new Set(existingShips.map((s) => s.ship_id));
    const missingShipIds = shipIds.filter((id) => !foundShipIds.has(id));
    if (missingShipIds.length > 0) {
      throw new AppError(
        `Ship(s) not found: ${missingShipIds.join(', ')}`,
        404
      );
    }
  }

  /**
   * Enforces stage progression rules for HEAT, SEMIFINAL, and FINAL.
   */
  async #assertStageProgressionRules(stage, rankingInput, transaction) {
    const incomingShipIds = rankingInput.map((item) => item.ship_id);

    if (stage.stage_type === 'HEAT') {
      const otherHeatStages = await Stage.findAll({
        where: {
          season_id: stage.season_id,
          stage_type: 'HEAT',
          stage_id: { [Op.ne]: stage.stage_id },
        },
        attributes: ['stage_id'],
        transaction,
      });

      const otherHeatStageIds = otherHeatStages.map((s) => s.stage_id);
      if (otherHeatStageIds.length > 0) {
        const conflictingRankings = await Ranking.findAll({
          where: {
            stage_id: { [Op.in]: otherHeatStageIds },
            ship_id: { [Op.in]: incomingShipIds },
          },
          attributes: ['ship_id', 'stage_id'],
          transaction,
        });

        if (conflictingRankings.length > 0) {
          const dupShips = [...new Set(conflictingRankings.map((r) => r.ship_id))];
          throw new AppError(
            `Ship(s) already assigned to another HEAT squad in this season: ${dupShips.join(', ')}`,
            409
          );
        }
      }
      return;
    }

    if (stage.stage_type === 'SEMIFINAL') {
      const heatStages = await Stage.findAll({
        where: {
          season_id: stage.season_id,
          stage_type: 'HEAT',
        },
        order: [
          ['scheduled_at', 'ASC'],
          ['stage_id', 'ASC'],
        ],
        attributes: ['stage_id'],
        transaction,
      });

      if (heatStages.length === 0) {
        throw new AppError(
          'Cannot record SEMIFINAL standings before HEAT stage standings exist',
          409
        );
      }

      const allowedShipIds = new Set();
      for (const heatStage of heatStages) {
        const topHeatRankings = await Ranking.findAll({
          where: {
            stage_id: heatStage.stage_id,
            race_status: 'FINISHED',
            finish_position: {
              [Op.ne]: null,
              [Op.lte]: TOP_PER_HEAT_SQUAD,
            },
          },
          order: [['finish_position', 'ASC']],
          limit: TOP_PER_HEAT_SQUAD,
          attributes: ['ship_id'],
          transaction,
        });

        for (const row of topHeatRankings) {
          allowedShipIds.add(row.ship_id);
        }
      }

      const invalidShips = incomingShipIds.filter((id) => !allowedShipIds.has(id));
      if (invalidShips.length > 0) {
        throw new AppError(
          `SEMIFINAL only allows top ${TOP_PER_HEAT_SQUAD} finishers per HEAT squad. Ineligible ship_id(s): ${[...new Set(invalidShips)].join(', ')}`,
          422
        );
      }
      return;
    }

    if (stage.stage_type === 'FINAL') {
      const semifinalStage = await Stage.findOne({
        where: {
          season_id: stage.season_id,
          stage_type: 'SEMIFINAL',
        },
        attributes: ['stage_id'],
        transaction,
      });

      if (!semifinalStage) {
        throw new AppError(
          'Cannot record FINAL standings before a SEMIFINAL stage exists in this season',
          409
        );
      }

      const topSemifinalRankings = await Ranking.findAll({
        where: {
          stage_id: semifinalStage.stage_id,
          race_status: 'FINISHED',
          finish_position: {
            [Op.ne]: null,
            [Op.lte]: TOP_FOR_FINAL,
          },
        },
        order: [['finish_position', 'ASC']],
        limit: TOP_FOR_FINAL,
        attributes: ['ship_id'],
        transaction,
      });

      if (topSemifinalRankings.length === 0) {
        throw new AppError(
          'Cannot record FINAL standings before SEMIFINAL standings are recorded',
          409
        );
      }

      const allowedShipIds = new Set(topSemifinalRankings.map((r) => r.ship_id));
      const invalidShips = incomingShipIds.filter((id) => !allowedShipIds.has(id));
      if (invalidShips.length > 0) {
        throw new AppError(
          `FINAL only allows top ${TOP_FOR_FINAL} finishers from SEMIFINAL. Ineligible ship_id(s): ${[...new Set(invalidShips)].join(', ')}`,
          422
        );
      }
    }
  }

  async #buildRankingRows(stage, rankingInput, transaction) {
    const shipIds = rankingInput.map((item) => item.ship_id);
    await this.#assertShipsExist(shipIds, transaction);
    await this.#assertStageProgressionRules(stage, rankingInput, transaction);

    const finishedItems = rankingInput
      .filter((item) => item.race_status === 'FINISHED')
      .sort((a, b) => normalizeTimeMs(a.elapsed_times) - normalizeTimeMs(b.elapsed_times));

    const positionByShipId = new Map();
    finishedItems.forEach((item, idx) => {
      positionByShipId.set(item.ship_id, idx + 1);
    });

    // Align finish_position (1..10) directly with point_id in `points`
    const pointRows = await Point.findAll({
      attributes: ['point_id', 'point_value'],
      transaction,
    });
    const pointIdByPosition = new Map();
    for (const pt of pointRows) {
      const pos = Number(pt.point_id);
      if (Number.isInteger(pos) && pos > 0 && !pointIdByPosition.has(pos)) {
        pointIdByPosition.set(pos, pt.point_id);
      }
    }

    return rankingInput.map((item) => {
      const isFinished = item.race_status === 'FINISHED';
      const finishPosition = isFinished ? positionByShipId.get(item.ship_id) ?? null : null;
      const pointId =
        isFinished && finishPosition !== null
          ? pointIdByPosition.get(finishPosition) ?? null
          : null;

      return {
        stage_id: stage.stage_id,
        ship_id: item.ship_id,
        finish_position: finishPosition,
        elapsed_times: isFinished ? item.elapsed_times : item.elapsed_times ?? null,
        race_status: item.race_status,
        point_id: pointId,
      };
    });
  }

  async createStageStandings({ stage_id, ranking }) {
    return db.transaction(async (transaction) => {
      const stage = await Stage.findByPk(stage_id, { transaction });
      if (!stage) {
        throw new AppError(`Stage #${stage_id} not found`, 404);
      }

      const existingCount = await Ranking.count({
        where: { stage_id },
        transaction,
      });
      if (existingCount > 0) {
        throw new AppError(
          `Standings already exist for stage #${stage_id}.`,
          409
        );
      }

      const rowsToInsert = await this.#buildRankingRows(stage, ranking, transaction);
      const created = await Ranking.bulkCreate(rowsToInsert, {
        transaction,
        returning: true,
      });

      return {
        stage_id: stage.stage_id,
        count: created.length,
        rankings: created,
      };
    });
  }

  async findAll(stageId) {
    const where = {};
    if (stageId !== null && stageId !== undefined && stageId !== '') {
      where.stage_id = Number.parseInt(stageId, 10);
    }

    return Ranking.findAll({
      where,
      order: [
        [literal('CASE WHEN `finish_position` IS NULL THEN 1 ELSE 0 END'), 'ASC'],
        ['finish_position', 'ASC'],
        ['ranking_id', 'ASC'],
      ],
    });
  }

  async updateStageStandings(stageId, { ranking }) {
    return db.transaction(async (transaction) => {
      const stage = await Stage.findByPk(Number.parseInt(stageId, 10), { transaction });
      if (!stage) {
        return null;
      }

      const updatedRows = await this.#buildRankingRows(stage, ranking, transaction);
      const incomingShipIds = updatedRows.map((r) => r.ship_id);

      await Ranking.destroy({
        where: {
          stage_id: stage.stage_id,
          ship_id: { [Op.notIn]: incomingShipIds },
        },
        transaction,
      });

      for (const row of updatedRows) {
        const existing = await Ranking.findOne({
          where: { stage_id: stage.stage_id, ship_id: row.ship_id },
          transaction,
        });

        if (existing) {
          await existing.update(row, { transaction });
        } else {
          await Ranking.create(row, { transaction });
        }
      }

      const refreshed = await Ranking.findAll({
        where: { stage_id: stage.stage_id },
        order: [
          [literal('CASE WHEN `finish_position` IS NULL THEN 1 ELSE 0 END'), 'ASC'],
          ['finish_position', 'ASC'],
          ['ranking_id', 'ASC'],
        ],
        transaction,
      });

      return {
        stage_id: stage.stage_id,
        count: refreshed.length,
        rankings: refreshed,
      };
    });
  }
}

export default new StandingService();
