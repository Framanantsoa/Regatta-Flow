import stageService from '../services/StageService.js';
import { ApiController } from './ApiController.js';
import { AppError } from '../utils/apiResponse.js';
import {
  stageIdParamSchema,
  stageListQuerySchema,
  createStageSchema,
  updateStageSchema,
} from '../validators/stageSchema.js';

export class StageController extends ApiController 
{
  async index(req, res) {
    const filters = await this.parse(stageListQuerySchema, req.query);
    const stages = await stageService.findAll(filters);
    
    return this.ok(res, stages, 'Stages retrieved successfully');
  }


  async show(req, res) {
    const { id } = await this.parse(stageIdParamSchema, req.params);
    const stage = await stageService.findById(id);

    if (!stage) {
      throw new AppError('Stage not found', 404);
    }

    const data = {
      detail: stage, ranking: {}
    } 

    return this.ok(res, data, 'Stage retrieved successfully');
  }


  async store(req, res) {
    const data = await this.parse(createStageSchema, req.body, { stripUnknown: true });
    try {
      const stage = await stageService.create(data);
      return this.ok(res, stage, 'Stage created successfully', 201);
    } catch (err) {
      if (err?.name === 'SequelizeUniqueConstraintError') {
        throw new AppError('A stage is already scheduled at that timestamp', 409);
      }
      throw err;
    }
  }


  async update(req, res) {
    const { id } = await this.parse(stageIdParamSchema, req.params);
    const data = await this.parse(updateStageSchema, req.body, { stripUnknown: true });
    try {
      const updated = await stageService.update(id, data);

      if (!updated) {
        throw new AppError('Stage not found', 404);
      }

      return this.ok(res, updated, 'Stage updated successfully');
    } catch (err) {
      if (err?.name === 'SequelizeUniqueConstraintError') {
        throw new AppError('A stage is already scheduled at that timestamp', 409);
      }
      throw err;
    }
  }


  async destroy(req, res) {
    const { id } = await this.parse(stageIdParamSchema, req.params);
    const deleted = await stageService.softDelete(id);

    if (!deleted) {
      throw new AppError('Stage not found', 404);
    }

    return this.ok(res, null, 'Stage deleted successfully');
  }
}

export default new StageController();
