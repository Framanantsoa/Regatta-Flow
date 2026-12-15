import standingService from '../services/StandingService.js';
import { ApiController } from './ApiController.js';
import { AppError } from '../utils/apiResponse.js';
import {
  standingListQuerySchema,
  createStandingSchema,
  updateStandingSchema,
  stageIdParamSchema,
  eligibleShipsQuerySchema,
} from '../validators/standingSchema.js';

export class StandingController extends ApiController 
{
   async index(req, res) {
      const { stage_id } = await this.parse(standingListQuerySchema, req.query, {
         stripUnknown: true,
      });
      const data = await standingService.findAll(stage_id ?? null);

      return this.ok(res, data, 'Standings retrieved successfully');
   }


   async eligible(req, res) {
      const { stage_id } = await this.parse(
         eligibleShipsQuerySchema,
         req.query,
         { stripUnknown: true }
      );

      const data = await standingService.getEligibleShipsByStage(stage_id);

      return this.ok(res, data, 'Eligible ships retrieved successfully');
   }


   async store(req, res) {
      const payload = await this.parse(createStandingSchema, req.body, {
         stripUnknown: true,
      });
      const created = await standingService.createStageStandings(payload);

      return this.ok(res, created, 'Stage standings created successfully', 201);
   }


   async update(req, res) {
      const { stageId } = await this.parse(stageIdParamSchema, req.params, {
         stripUnknown: true,
      });
      const payload = await this.parse(updateStandingSchema, req.body, {
         stripUnknown: true,
      });

      const updated = await standingService.updateStageStandings(stageId, payload);
      if (!updated) {
         throw new AppError('Stage not found', 404);
      }

      return this.ok(res, updated, 'Stage standings updated successfully');
   }
}

export default new StandingController();
