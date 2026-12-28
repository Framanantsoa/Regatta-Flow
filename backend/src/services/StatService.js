import { QueryTypes } from 'sequelize';
import {
   db,
   Season,
   Stage,
} from '../models/index.js';
import { AppError } from '../utils/apiResponse.js';

function parseSeasonId(seasonId) {
   const numericId = Number(seasonId);
   if (!Number.isInteger(numericId) || numericId <= 0) {
      throw new AppError('Invalid season_id parameter.', 400);
   }
   return numericId;
}

const ACTUAL_SUMMARY_SQL = `
   SELECT
      COALESCE(s.stages_completed, 0) AS stagesCompleted,
      COALESCE(leader.ship_name, '') AS topBoat,
      COALESCE(ROUND(r_stats.avg_points, 1), 0) AS avgPoints
   FROM (SELECT :seasonId AS season_id) base
   LEFT JOIN (
      SELECT
         vr.season_id,
         COUNT(DISTINCT vr.stage_id) AS stages_completed
      FROM v_rankings vr
      WHERE vr.season_id = :seasonId
      GROUP BY vr.season_id
   ) s ON s.season_id = base.season_id
   LEFT JOIN (
      SELECT
         vr.season_id,
         AVG(vr.point_value) AS avg_points
      FROM v_rankings vr
      WHERE vr.season_id = :seasonId
      GROUP BY vr.season_id
   ) r_stats ON r_stats.season_id = base.season_id
   LEFT JOIN (
      SELECT
         vr.season_id,
         sh.ship_name,
         SUM(vr.point_value) AS total_points
      FROM v_rankings vr
      JOIN ships sh ON sh.ship_id = vr.ship_id
      WHERE vr.season_id = :seasonId
      GROUP BY vr.season_id, sh.ship_id, sh.ship_name
      ORDER BY total_points DESC, sh.ship_name ASC
      LIMIT 1
   ) leader ON leader.season_id = base.season_id
`;

const ACTUAL_BOATS_SQL = `
   SELECT
      sh.ship_id AS shipId,
      sh.ship_name AS name,
      c.club_name AS club,
      COALESCE(SUM(vr.point_value), 0) AS points,
      COALESCE(
         ROUND(
            (
               SUM(
                  CASE
                     WHEN vr.race_status = 'FINISHED'
                      AND vr.finish_position IS NOT NULL
                      AND vr.finish_position <= 3
                     THEN 1 ELSE 0
                  END
               ) * 100.0
            ) / NULLIF(COUNT(vr.ranking_id), 0),
            1
         ),
         0.0
      ) AS top3Rate
   FROM v_rankings vr
   JOIN ships sh ON sh.ship_id = vr.ship_id
   JOIN clubs c ON c.club_id = sh.club_id
   WHERE vr.season_id = :seasonId
   GROUP BY sh.ship_id, sh.ship_name, c.club_name
   ORDER BY points DESC, top3Rate DESC, sh.ship_name ASC
`;

export class StatService 
{
   async getActualStats(seasonId) {
      const numericSeasonId = parseSeasonId(seasonId);

      const season = await Season.findByPk(numericSeasonId, {
         attributes: ['season_id', 'season_name', 'season_year', 'status'],
      });
      if (!season) {
         throw new AppError('Season not found.', 404);
      }

      const [summaryRows, boatRows] = await Promise.all([
         db.query(ACTUAL_SUMMARY_SQL, {
            replacements: { seasonId: numericSeasonId },
            type: QueryTypes.SELECT,
         }),
         db.query(ACTUAL_BOATS_SQL, {
            replacements: { seasonId: numericSeasonId },
            type: QueryTypes.SELECT,
         }),
      ]);

      const summaryRow = summaryRows[0] ?? {
         stagesCompleted: 0,
         topBoat: null,
         avgPoints: 0,
      };

      return {
         season,
         summary: {
            stagesCompleted: Number(summaryRow.stagesCompleted ?? 0),
            topBoat: summaryRow.topBoat || null,
            avgPoints: Number(summaryRow.avgPoints ?? 0),
         },
         boats: boatRows.map((row) => ({
            shipId: Number(row.shipId),
            name: row.name,
            club: row.club,
            points: Number(row.points ?? 0),
            top3Rate: Number(row.top3Rate ?? 0),
         })),
      };
   }

   async getForecastStats(seasonId) {
      const numericSeasonId = parseSeasonId(seasonId);

      const season = await Season.findByPk(numericSeasonId, {
         attributes: ['season_id', 'season_name', 'season_year', 'status'],
      });
      if (!season) {
         throw new AppError('Season not found.', 404);
      }

      const latestStage = await Stage.findOne({
         where: { season_id: numericSeasonId, deleted_at: null },
         order: [['scheduled_at', 'DESC'], ['stage_id', 'DESC']],
         attributes: ['stage_id', 'stage_name', 'stage_type', 'scheduled_at'],
      });

      const rows = await db.query(`
      SELECT
         sh.ship_id AS shipId,
         sh.ship_name AS name,
         c.club_name AS club,
         COALESCE(SUM(vr.point_value), 0) AS totalPoints,
         COALESCE(
         ROUND(
            (
               SUM(
               CASE
                  WHEN vr.race_status = 'FINISHED'
                  AND vr.finish_position IS NOT NULL
                  AND vr.finish_position <= 3
                  THEN 1 ELSE 0
               END
               ) * 100.0
            ) / NULLIF(COUNT(vr.ranking_id), 0),
            1
         ),
         0.0
         ) AS top3Rate
      FROM ships sh
      JOIN clubs c ON c.club_id = sh.club_id
      LEFT JOIN v_rankings vr
         ON vr.ship_id = sh.ship_id
      AND vr.season_id = :seasonId
      GROUP BY sh.ship_id, sh.ship_name, c.club_name
      ORDER BY totalPoints DESC, top3Rate DESC, sh.ship_name ASC`
      ,
         {
            replacements: { seasonId: numericSeasonId },
            type: QueryTypes.SELECT,
         }
      );

      const maxPoints = Math.max(
         ...rows.map((r) => Number(r.totalPoints ?? 0)),
         1
      );

      return {
         season,
         stageLabel: latestStage
            ? `${latestStage.stage_name} (${latestStage.stage_type})`
            : null,
         source: 'sql_projection',
         computedAt: null,
         boats: rows.map((row, index) => {
            const points = Number(row.totalPoints ?? 0);
            const top3Rate = Number(row.top3Rate ?? 0);
            const score = Number((points * 0.7 + top3Rate * 0.3).toFixed(1));
            const top3Prob = Number(
               Math.min(100, (points / maxPoints) * 0.6 + top3Rate * 0.4).toFixed(1)
            );

            return {
               shipId: Number(row.shipId),
               name: row.name,
               club: row.club ?? '',
               rank: index + 1,
               top3Prob,
               score,
            };
         }),
      };
   }
}

export default new StatService();
