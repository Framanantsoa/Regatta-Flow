import { Op } from 'sequelize';
import { Season, Stage } from '../models/index.js';
import { AppError } from '../utils/apiResponse.js';

const ALLOWED_STATUSES = new Set(['UPCOMING', 'ACTIVE', 'COMPLETED', 'ARCHIVED']);
const ALLOWED_SORT_FIELDS = new Set([
    'season_id',
    'season_name',
    'season_year',
    'start_date',
    'end_date',
    'status',
    'created_at',
]);

export class SeasonService {
    /**
     * Fetches paginated & filtered seasons.
     *
     * @param {Object} [options]
     * @param {number} [options.page=1]
     * @param {number} [options.limit=10]
     * @param {number} [options.season_year]
     * @param {'UPCOMING'|'ACTIVE'|'COMPLETED'|'ARCHIVED'} [options.status]
     * @param {string} [options.search]
     * @param {string} [options.sortBy='start_date']
     * @param {'ASC'|'DESC'} [options.sortOrder='DESC']
     * @param {boolean} [options.includeStages=false]
     * @returns {Promise<{ rows: Array<import('sequelize').Model>, count: number, page: number, limit: number, totalPages: number }>}
     */
    async findAll(options = {}) {
        const page = Math.max(1, Number.parseInt(options.page ?? 1, 10) || 1);
        const limit = Math.min(50,
            Math.max(1, Number.parseInt(options.limit ?? 10, 10) || 10));
        const offset = (page - 1) * limit;

        const where = {};

        if (options.season_year !== undefined && options.season_year !== null && options.season_year !== '') {
            where.season_year = Number.parseInt(options.season_year, 10);
        }

        if (options.status && ALLOWED_STATUSES.has(options.status)) {
            where.status = options.status;
        }

        if (options.search && options.search.trim() !== '') {
            where.season_name = {
                [Op.like]: `%${options.search.trim()}%`,
            };
        }

        const sortBy = ALLOWED_SORT_FIELDS.has(options.sortBy)
            ? options.sortBy : 'start_date';
        const sortOrder = String(options.sortOrder).toUpperCase() === 'ASC'
            ? 'ASC' : 'DESC';

        const include = options.includeStages ? [
            {
                model: Stage,
                as: 'stages',
            },
        ] : [];

        const { count, rows } = await Season.findAndCountAll({
            where,
            include,
            order: [[sortBy, sortOrder]],
            limit,
            offset,
            distinct: true,
        });

        return {
            rows,
            count,
            page,
            limit,
            totalPages: Math.ceil(count / limit) || 1,
        };
    }

    /**
     * Fetches a single season by primary key.
     *
     * @param {number} seasonId
     * @param {{ includeStages?: boolean }} [options]
     * @returns {Promise<import('sequelize').Model|null>}
     */
    async findById(seasonId, options = {}) {
        const include = options.includeStages
            ? [{ model: Stage, as: 'stages' }] : [];

        const season = await Season.findByPk(seasonId, { include });
        if (!season) {
            throw new AppError('Season ID not found', 404);
        }

        return season;
    }


    async create(data) {
        const existing = await Season.findOne({
            where: { season_name: data.season_name },
            attributes: ['season_id'],
        });
        if (existing) {
            throw new AppError('Season name already exists', 409);
        }

        return await Season.create({
            season_name: data.season_name,
            season_year: data.season_year,
            start_date: data.start_date,
            end_date: data.end_date,
            status: data.status ?? 'UPCOMING',
        });
    }

    async update(seasonId, data) {
        const season = await this.findById(seasonId);

        if (data.season_name !== undefined && data.season_name !== season.season_name) {
            const duplicate = await Season.findOne({
                where: {
                    season_name: data.season_name,
                    season_id: { [Op.ne]: seasonId },
                },
                attributes: ['season_id'],
            });
            if (duplicate) {
                throw new AppError('Season name already exists', 409);
            }
        }

        const nextStart = data.start_date ?? season.start_date;
        const nextEnd = data.end_date ?? season.end_date;
        if (String(nextEnd) < String(nextStart)) {
            throw new AppError('End date must be on or after start date', 400);
        }

        await season.update({
            ...(data.season_name !== undefined ? { season_name: data.season_name } : {}),
            ...(data.season_year !== undefined ? { season_year: data.season_year } : {}),
            ...(data.start_date !== undefined ? { start_date: data.start_date } : {}),
            ...(data.end_date !== undefined ? { end_date: data.end_date } : {}),
            ...(data.status !== undefined ? { status: data.status } : {}),
        });
        return season;
    }
}

export default new SeasonService();
