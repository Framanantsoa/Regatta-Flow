import { ApiController } from './ApiController.js';
import statService from '../services/StatService.js';
import { seasonStatsQuerySchema } from '../validators/statSchema.js';

export class StatController extends ApiController 
{
   async actual(req, res) {
      const { season_id } = await this.parse(seasonStatsQuerySchema, req.query, {
         stripUnknown: true,
      });

      const data = await statService.getActualStats(season_id);

      return this.ok(res, data, 'Actual statistics retrieved successfully');
   }

   async forecast(req, res) {
      const { season_id } = await this.parse(seasonStatsQuerySchema, req.query, {
         stripUnknown: true,
      });

      const data = await statService.getForecastStats(season_id);

      return this.ok(res, data, 'Forecast statistics retrieved successfully');
   }
}

export default new StatController();
