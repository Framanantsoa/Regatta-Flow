import seasonService from '../services/SeasonService.js';
import { ApiController } from './ApiController.js';
import {
    createSeasonSchema,
    seasonIdParamSchema,
    updateSeasonSchema,
} from '../validators/seasonSchema.js';

export class SeasonController extends ApiController 
{
    /**
     * GET /api/seasons
     *
     * @param {import('express').Request} req
     * @param {import('express').Response} res
     */
    async index(req, res) {
        const result = await seasonService.findAll({
            page: req.query.page,
            limit: req.query.limit,
            season_year: req.query.season_year,
            status: req.query.status,
            search: req.query.search,
            sortBy: req.query.sortBy,
            sortOrder: req.query.sortOrder,
            includeStages: req.query.includeStages === 'true',
        });

        return this.ok(res, result, 'Seasons retrieved successfully');
    }

    /**
     * GET /api/seasons/:id
     *
     * @param {import('express').Request} req
     * @param {import('express').Response} res
     */
    async findById(req, res) {
        const seasonId = Number.parseInt(req.params.id, 10);
        const season = await seasonService.findById(seasonId, {
            includeStages: req.query.includeStages === 'true',
        });

        return this.ok(res, season, 'Season retrieved successfully');
    }

    async store(req, res) {
        const payload = await this.parse(createSeasonSchema, req.body);
        const season = await seasonService.create(payload);

        return this.ok(res, season, 'Season created successfully');
    }

    async update(req, res) {
        const { id } = await this.parse(seasonIdParamSchema, req.params);
        const payload = await this.parse(updateSeasonSchema, req.body);
        const season = await seasonService.update(id, payload);

        return this.ok(res, season, 'Season updated successfully');
    }
}

export default new SeasonController();
