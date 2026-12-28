import crewService from '../services/CrewService.js';
import { ApiController } from './ApiController.js';
import { AppError } from '../utils/apiResponse.js';
import {
  crewIdParamSchema,
  crewListQuerySchema,
  createCrewSchema,
  updateCrewSchema,
  lookupNameQuerySchema,
} from '../validators/crewSchema.js';

export class CrewController extends ApiController 
{
    /**
   * GET /api/crews/ship-categories
   */
  async shipCategories(req, res) {
    const categories = await crewService.findAllShipCategories();
    return this.ok(res, categories, 'Categories retrieved successfully');
  }

  /**
   * GET /api/crews
   */
  async index(req, res) {
    const filters = await this.parse(crewListQuerySchema, req.query);
    const crews = await crewService.findCrewsWith(filters);
    return this.ok(res, crews, 'Crews retrieved successfully');
  }

  /**
   * GET /api/crews/:id
   */
  async show(req, res) {
    const { id } = await this.parse(crewIdParamSchema, req.params);
    const { season_id: seasonId } = await this.parse(
      crewListQuerySchema.pick(['season_id']),
      req.query
    );

    const crew = await crewService.findCrew(id, seasonId ?? null);

    if (!crew) {
      throw new AppError('Crew not found', 404);
    }

    return this.ok(res, crew, 'Crew retrieved successfully');
  }

  /**
   * POST /api/crews
   */
  async store(req, res) {
    const data = await this.parse(createCrewSchema, req.body, {
      stripUnknown: true,
    });

    try {
      const crew = await crewService.createCrew(data);
      return this.ok(res, crew, 'Crew created successfully', 201);
    } catch (err) {
      if (err?.name === 'SequelizeUniqueConstraintError') {
        throw new AppError(
          'A conflicting club, ship, skipper, or sponsor record already exists',
          409
        );
      }
      throw err;
    }
  }

  /**
   * PUT /api/crews/:id
   */
  async update(req, res) {
    const { id } = await this.parse(crewIdParamSchema, req.params);
    const data = await this.parse(updateCrewSchema, req.body, {
      stripUnknown: true,
    });

    try {
      const updated = await crewService.updateCrew(id, data);

      if (!updated) {
        throw new AppError('Crew not found', 404);
      }

      return this.ok(res, updated, 'Crew updated successfully');
    } catch (err) {
      if (err?.name === 'SequelizeUniqueConstraintError') {
        throw new AppError(
          'A conflicting club, ship, skipper, or sponsor record already exists',
          409
        );
      }
      throw err;
    }
  }

  // ---------------------------------------------------------------------------
  // Autocomplete lookup endpoints -> { id, name } | null
  // ---------------------------------------------------------------------------

  /**
   * GET /api/crews/lookup/club?name=...
   */
  async lookupClub(req, res) {
    const { name } = await this.parse(lookupNameQuerySchema, req.query);
    const match = await crewService.findClubByName(name);
    return this.ok(res, match, 'Club lookup completed');
  }

  /**
   * GET /api/crews/lookup/ship?name=...
   */
  async lookupShip(req, res) {
    const { name } = await this.parse(lookupNameQuerySchema, req.query);
    const match = await crewService.findShipByName(name);
    return this.ok(res, match, 'Ship lookup completed');
  }

  /**
   * GET /api/crews/lookup/skipper?name=...
   */
  async lookupSkipper(req, res) {
    const { name } = await this.parse(lookupNameQuerySchema, req.query);
    const match = await crewService.findSkipperByName(name);
    return this.ok(res, match, 'Skipper lookup completed');
  }

  /**
   * GET /api/crews/lookup/sponsor?name=...
   */
  async lookupSponsor(req, res) {
    const { name } = await this.parse(lookupNameQuerySchema, req.query);
    const match = await crewService.findSponsorByName(name);
    return this.ok(res, match, 'Sponsor lookup completed');
  }

  /**
   * GET /api/crews/lookup/member?name=...
   */
  async lookupMember(req, res) {
    const { name } = await this.parse(lookupNameQuerySchema, req.query);
    const match = await crewService.findMemberByName(name);
    return this.ok(res, match, 'Member lookup completed');
  }
}

export default new CrewController();
