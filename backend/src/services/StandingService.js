import { literal, Op } from 'sequelize';
import {
  db,
  Ranking,
  Stage,
  Ship,
  Point,
  Club,
} from '../models/index.js';
import { AppError } from '../utils/apiResponse.js';

const TOP_PER_HEAT_SQUAD = 5;
const TOP_FOR_FINAL = 7;
const VALID_STAGE_TYPES = new Set(['HEAT', 'SEMIFINAL', 'FINAL']);

const SHIP_INCLUDE = [
  {
    model: Club,
    as: 'club',
    attributes: ['club_id', 'club_name'],
  },
];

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
   * Computes eligible ship_ids for a season and stage type.
   * When `strictPrerequisites` is true, throws 409 if required prior stages/standings are missing.
   */
  async #resolveEligibleShipIds(
    { seasonId, stageType, excludeStageId = null, strictPrerequisites = false },
    transaction = null
  ) {
    const parsedSeasonId = Number.parseInt(seasonId, 10);
    const normalizedType = String(stageType ?? '').toUpperCase();

    if (!Number.isInteger(parsedSeasonId) || parsedSeasonId <= 0) {
      throw new AppError('Invalid seasonId', 400);
    }

    if (!VALID_STAGE_TYPES.has(normalizedType)) {
      throw new AppError(`Unsupported stage_type: ${stageType}`, 400);
    }

    if (normalizedType === 'HEAT') {
      const heatWhere = {
        season_id: parsedSeasonId,
        stage_type: 'HEAT',
      };
      if (excludeStageId !== null && excludeStageId !== undefined && excludeStageId !== '') {
        heatWhere.stage_id = { [Op.ne]: Number.parseInt(excludeStageId, 10) };
      }

      const heatStages = await Stage.findAll({
        where: heatWhere,
        attributes: ['stage_id'],
        transaction,
      });
      const heatStageIds = heatStages.map((s) => s.stage_id);

      let assignedShipIds = [];
      if (heatStageIds.length > 0) {
        const assignedRankings = await Ranking.findAll({
          where: { stage_id: { [Op.in]: heatStageIds } },
          attributes: ['ship_id'],
          transaction,
        });
        assignedShipIds = [...new Set(assignedRankings.map((r) => r.ship_id))];
      }

      const shipWhere = {};
      if (assignedShipIds.length > 0) {
        shipWhere.ship_id = { [Op.notIn]: assignedShipIds };
      }

      const ships = await Ship.findAll({
        where: shipWhere,
        attributes: ['ship_id'],
        transaction,
      });

      return new Set(ships.map((s) => s.ship_id));
    }

    if (normalizedType === 'SEMIFINAL') {
      const heatStages = await Stage.findAll({
        where: {
          season_id: parsedSeasonId,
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
        if (strictPrerequisites) {
          throw new AppError(
            'Cannot record SEMIFINAL standings before HEAT stage standings exist',
            409
          );
        }
        return new Set();
      }

      const qualifiedShipIds = new Set();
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
          qualifiedShipIds.add(row.ship_id);
        }
      }

      return qualifiedShipIds;
    }

    // FINAL
    const semifinalStage = await Stage.findOne({
      where: {
        season_id: parsedSeasonId,
        stage_type: 'SEMIFINAL',
      },
      attributes: ['stage_id'],
      transaction,
    });

    if (!semifinalStage) {
      if (strictPrerequisites) {
        throw new AppError(
          'Cannot record FINAL standings before a SEMIFINAL stage exists in this season',
          409
        );
      }
      return new Set();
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

    if (topSemifinalRankings.length === 0 && strictPrerequisites) {
      throw new AppError(
        'Cannot record FINAL standings before SEMIFINAL standings are recorded',
        409
      );
    }

    return new Set(topSemifinalRankings.map((r) => r.ship_id));
  }

  /**
   * Enforces stage progression rules for HEAT, SEMIFINAL, and FINAL.
   */
  async #assertStageProgressionRules(stage, rankingInput, transaction) {
    const incomingShipIds = rankingInput.map((item) => item.ship_id);
    const eligibleShipIds = await this.#resolveEligibleShipIds(
      {
        seasonId: stage.season_id,
        stageType: stage.stage_type,
        excludeStageId: stage.stage_type === 'HEAT' ? stage.stage_id : null,
        strictPrerequisites: true,
      },
      transaction
    );

    if (stage.stage_type === 'HEAT') {
      const ineligibleShips = incomingShipIds.filter((id) => !eligibleShipIds.has(id));
      if (ineligibleShips.length > 0) {
        throw new AppError(
          `Ship(s) already assigned to another HEAT squad in this season: ${[...new Set(ineligibleShips)].join(', ')}`,
          409
        );
      }
      return;
    }

    if (stage.stage_type === 'SEMIFINAL') {
      const invalidShips = incomingShipIds.filter((id) => !eligibleShipIds.has(id));
      if (invalidShips.length > 0) {
        throw new AppError(
          `SEMIFINAL only allows top ${TOP_PER_HEAT_SQUAD} finishers per HEAT squad. Ineligible ship_id(s): ${[...new Set(invalidShips)].join(', ')}`,
          422
        );
      }
      return;
    }

    const invalidShips = incomingShipIds.filter((id) => !eligibleShipIds.has(id));
    if (invalidShips.length > 0) {
      throw new AppError(
        `FINAL only allows top ${TOP_FOR_FINAL} finishers from SEMIFINAL. Ineligible ship_id(s): ${[...new Set(invalidShips)].join(', ')}`,
        422
      );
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
        elapsed_times: isFinished ? item.elapsed_times : null,
        race_status: item.race_status,
        point_id: pointId,
      };
    });
  }

  async getEligibleShips({ seasonId, stageType, excludeStageId = null }) {
    const eligibleShipIds = await this.#resolveEligibleShipIds({
      seasonId,
      stageType,
      excludeStageId,
      strictPrerequisites: false,
    });

    if (eligibleShipIds.size === 0) {
      return [];
    }

    const ships = await Ship.findAll({
      where: { ship_id: { [Op.in]: [...eligibleShipIds] } },
      attributes: ['ship_id', 'ship_name', 'club_id'],
      include: SHIP_INCLUDE,
      order: [['ship_id', 'ASC']],
    });

    return ships.map((s) => {
      const { ship_id, ship_name, club_id } = s.get({ plain: true });
      return { ship_id, ship_name, club_id };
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

  #isEligibleForNextStage(stageType, rowData) {
    const normalizedType = String(stageType ?? '').toUpperCase();
    const limitByStage = {
      HEAT: TOP_PER_HEAT_SQUAD,
      SEMIFINAL: TOP_FOR_FINAL,
    };
    const maxPosition = limitByStage[normalizedType];

    if (!maxPosition) {
      return false;
    }

    return (
      rowData.race_status === 'FINISHED' &&
      rowData.finish_position !== null &&
      rowData.finish_position !== undefined &&
      Number(rowData.finish_position) <= maxPosition
    );
  }

  async findAll(stageId) {
    const where = {};
    let fallbackStageType = null;

    if (stageId !== null && stageId !== undefined && stageId !== '') {
      const parsedStageId = Number.parseInt(stageId, 10);
      where.stage_id = parsedStageId;

      const stage = await Stage.findByPk(parsedStageId, {
        attributes: ['stage_type'],
      });
      fallbackStageType = stage?.stage_type ?? null;
    }

    const rows = await Ranking.findAll({
      where,
      include: [
        {
          model: Stage, as: 'stage', attributes: ['stage_type'],
          required: false,
        },
        {
          model: Ship, as: 'ship', attributes: ['ship_id', 'ship_name'],
          include: SHIP_INCLUDE,
        },
        {
          model: Point, as: 'point', attributes: ['point_id', 'point_value'],
        },
      ],
      order: [
        [literal('CASE WHEN `finish_position` IS NULL THEN 1 ELSE 0 END'), 'ASC'],
        ['finish_position', 'ASC'],
        ['ranking_id', 'ASC'],
      ],
    });

    return rows.map((row) => {
      const data = row.get({ plain: true });
      const stageType = data.stage?.stage_type ?? fallbackStageType;

      return {
        position: data.finish_position ?? null,
        club: data.ship?.club?.club_name ?? null,
        ship_id: data.ship?.ship_id ?? null,
        ship_name: data.ship?.ship_name ?? null,
        elapsed_times: data.elapsed_times ?? null,
        status: data.race_status,
        point: data.point?.point_value ?? 0,
        is_eligible: this.#isEligibleForNextStage(stageType, data),
      };
    });
  }

  async getEligibleShipsByStage(stageId) {
    const parsedStageId = Number.parseInt(stageId, 10);

    if (!Number.isInteger(parsedStageId) || parsedStageId <= 0) {
      throw new AppError('Invalid stage ID', 400);
    }

    const stage = await Stage.findByPk(parsedStageId, {
      attributes: ['stage_id', 'season_id', 'stage_type'],
    });

    if (!stage) {
      throw new AppError(`Stage #${parsedStageId} not found`, 404);
    }

    return this.getEligibleShips({
      seasonId: stage.season_id,
      stageType: stage.stage_type,
      excludeStageId: stage.stage_type === 'HEAT' ? stage.stage_id : null,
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
