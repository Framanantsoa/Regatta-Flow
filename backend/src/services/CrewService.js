import { Op } from 'sequelize';
import {
  db,
  Season,
  SeasonClub,
  SeasonClubMember,
  Skipper,
  Club,
  ClubMember,
  Sponsor,
  Category,
  Ship,
  ShipSponsor,
  VCrew,
} from '../models/index.js';
import { AppError } from '../utils/apiResponse.js';
import 'dotenv/config';

const MAX_CLUBS_PER_SEASON = 16;
const LOCKED_SEASON_STATUSES = new Set(['COMPLETED', 'ARCHIVED']);

const parsedLimit = Number(process.env.AUTOCOMPLETE_MAX_RESULTS);
const MAX_AUTOCOMPLETE_RESULTS =
  Number.isInteger(parsedLimit) && parsedLimit > 0 ? parsedLimit : 10;

function escapeLikePattern(value) {
  return String(value ?? '')
    .trim()
    .replace(/[\\%_]/g, '\\$&');
}

export class CrewService 
{
  // ---------------------------------------------------------------------------
  // Autocomplete lookup helpers -> Array<{ id, name }>
  // ---------------------------------------------------------------------------

async findClubByName(clubName) {
    const escaped = escapeLikePattern(clubName);
    if (!escaped) return [];

    const rows = await Club.findAll({
      where: { club_name: { [Op.like]: `%${escaped}%` } },
      attributes: ['club_id', 'club_name', 'skipper_id'],
      order: [['club_name', 'ASC']],
      limit: MAX_AUTOCOMPLETE_RESULTS,
    });

    return rows.map((row) => ({
      id: row.club_id,
      name: row.club_name,
      skipper_id: row.skipper_id ?? null,
    }));
  }

  async findShipByName(shipName) {
    const escaped = escapeLikePattern(shipName);
    if (!escaped) return [];

    const rows = await Ship.findAll({
      where: { ship_name: { [Op.like]: `%${escaped}%` } },
      attributes: ['ship_id', 'ship_name', 'ship_size', 'category_id'],
      order: [['ship_name', 'ASC']],
      limit: MAX_AUTOCOMPLETE_RESULTS,
    });

    return rows.map((row) => ({
      id: row.ship_id,
      name: row.ship_name,
      ship_size: row.ship_size !== null ? Number(row.ship_size) : '',
      category_id: row.category_id ?? '',
    }));
  }

  async findSkipperByName(skipperName) {
    const escaped = escapeLikePattern(skipperName);
    if (!escaped) return [];

    const rows = await Skipper.findAll({
      where: { skipper_name: { [Op.like]: `%${escaped}%` } },
      attributes: ['skipper_id', 'skipper_name', 'birthday', 'gender'],
      order: [['skipper_name', 'ASC']],
      limit: MAX_AUTOCOMPLETE_RESULTS,
    });

    return rows.map((row) => ({
      id: row.skipper_id,
      name: row.skipper_name,
      birthday: row.birthday ?? '',
      gender: row.gender ?? 'MALE',
    }));
  }

  async findSponsorByName(sponsorName) {
    const escaped = escapeLikePattern(sponsorName);
    if (!escaped) return [];

    const rows = await Sponsor.findAll({
      where: { sponsor_name: { [Op.like]: `%${escaped}%` } },
      attributes: ['sponsor_id', 'sponsor_name', 'gender'],
      order: [['sponsor_name', 'ASC']],
      limit: MAX_AUTOCOMPLETE_RESULTS,
    });

    return rows.map((row) => ({
      id: row.sponsor_id,
      name: row.sponsor_name,
      gender: row.gender ?? '',
    }));
  }

  async findMemberByName(memberName) {
    const escaped = escapeLikePattern(memberName);
    if (!escaped) return [];

    const rows = await ClubMember.findAll({
      where: { member_name: { [Op.like]: `%${escaped}%` } },
      attributes: ['member_id', 'member_name', 'member_birthday', 'gender'],
      order: [['member_name', 'ASC']],
      limit: MAX_AUTOCOMPLETE_RESULTS,
    });

    return rows.map((row) => ({
      id: row.member_id,
      name: row.member_name,
      member_birthday: row.member_birthday ?? '',
      gender: row.gender ?? 'MALE',
    }));
  }

  // ---------------------------------------------------------------------------
  // Read queries
  // ---------------------------------------------------------------------------

  async findAllShipCategories() {
    return await Category.findAll();
  }

  async findCrewsWith(filters = {}) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;
    const searchTerm = String(filters.search ?? '').trim();

    const where = {};

    if (filters.season_id) {
      where.season_id = Number(filters.season_id);
    }

    if (filters.season_year) {
      where.season_year = Number(filters.season_year);
    }

    if (searchTerm) {
      const escaped = escapeLikePattern(searchTerm);
      const pattern = { [Op.like]: `%${escaped}%` };

      where[Op.or] = [
        { club: pattern },
        { skipper: pattern },
        { ship: pattern },
        { season_name: pattern },
      ];
    }

    const { rows: crewRows, count } = await VCrew.findAndCountAll({
      where,
      limit,
      offset,
      order: [['season_club_id', 'DESC']],
    });

    const rows = crewRows.map((row) => ({
      club_id: row.club_id,
      ship_id: row.ship_id ?? null,
      season_id: row.season_id,
      skipper: row.skipper ?? '',
      gender: row.gender ?? '',
      club: row.club,
      ship: row.ship ?? '',
      membersCount: Number(row.membersCount ?? 0),
      sponsorsCount: Number(row.sponsorsCount ?? 0),
      season: row.season_name,
    }));

    return { rows, count, page, limit };
  }

  async findCrew(clubId, seasonId = null) {
    const parsedSeasonId = seasonId ? Number(seasonId) : null;

    const club = await Club.findByPk(clubId, {
      include: [
        { model: Skipper, as: 'skipper' },
        {
          model: SeasonClubMember,
          as: 'seasonClubMembers',
          where: parsedSeasonId ? { season_id: parsedSeasonId } : undefined,
          required: false,
          include: [{ model: ClubMember, as: 'member' }],
        },
        {
          model: SeasonClub,
          as: 'clubSeasons',
          where: parsedSeasonId ? { season_id: parsedSeasonId } : undefined,
          required: Boolean(parsedSeasonId),
          include: [{ model: Season, as: 'season' }],
        },
        {
          model: Ship,
          as: 'ships',
          include: [
            { model: Category, as: 'category' },
            {
              model: ShipSponsor,
              as: 'shipSponsors',
              where: parsedSeasonId ? { season_id: parsedSeasonId } : undefined,
              required: false,
              include: [{ model: Sponsor, as: 'sponsor' }],
            },
          ],
        },
      ],
    });

    if (!club) return null;

    const primaryShip = club.ships?.[0] ?? null;
    const activeSeasonLink = club.clubSeasons?.[0] ?? null;
    const season = activeSeasonLink?.season ?? null;
    const targetSeasonId = parsedSeasonId ?? season?.season_id ?? null;

    const members = (club.seasonClubMembers ?? [])
      .filter((scm) =>
        targetSeasonId ? Number(scm.season_id) === Number(targetSeasonId) : true
      )
      .map((scm) => scm.member)
      .filter(Boolean)
      .map((m) => ({
        member_id: m.member_id,
        member_name: m.member_name,
        member_birthday: m.member_birthday,
        gender: m.gender,
        club_id: m.club_id,
      }));

    const sponsors = (primaryShip?.shipSponsors ?? [])
      .filter((ss) =>
        targetSeasonId ? Number(ss.season_id) === Number(targetSeasonId) : true
      )
      .map((ss) => ({
        ship_sponsor_id: ss.ship_sponsor_id,
        sponsor_id: ss.sponsor_id,
        sponsor_name: ss.sponsor?.sponsor_name ?? '',
        gender: ss.sponsor?.gender ?? null,
        spent_money: ss.spent_money ?? null,
        season_id: ss.season_id ?? targetSeasonId,
      }));

    return {
      club_id: club.club_id,
      ship_id: primaryShip?.ship_id ?? null,
      season_id: season?.season_id ?? null,
      skipper: club.skipper?.skipper_name ?? '',
      gender: club.skipper?.gender ?? '',
      birthday: club.skipper?.birthday ?? '',
      club: club.club_name,
      ship: primaryShip?.ship_name ?? '',
      shipCategory: primaryShip?.category?.category_name ?? '',
      shipSize: primaryShip?.ship_size ? Number(primaryShip.ship_size) : 0,
      members,
      sponsors,
      season: season?.season_name ?? '',
    };
  }

  // ---------------------------------------------------------------------------
  // Internal transactional helpers
  // ---------------------------------------------------------------------------

  async #resolveSeason(seasonId, transaction) {
    const season = await Season.findByPk(seasonId, { transaction });
    if (!season) {
      throw new AppError(`Season #${seasonId} not found`, 404);
    }

    if (LOCKED_SEASON_STATUSES.has(season.status)) {
      throw new AppError(
        `Season "${season.season_name}" is already ${season.status.toLowerCase()} and cannot be modified`,
        409
      );
    }
    return season;
  }

  async #resolveCategory(categoryId, transaction) {
    const category = await Category.findByPk(categoryId, { transaction });
    if (!category) {
      throw new AppError(`Category #${categoryId} not found`, 404);
    }
    return category;
  }

  async #resolveSkipper(skipperData, existingSkipperId, transaction) {
    const name = skipperData.skipper_name
      ? String(skipperData.skipper_name).trim()
      : null;

    if (existingSkipperId && name) {
      const currentSkipper = await Skipper.findByPk(existingSkipperId, {
        transaction,
      });
      const conflictingSkipper = await Skipper.findOne({
        where: { skipper_name: name },
        transaction,
      });

      if (
        conflictingSkipper &&
        conflictingSkipper.skipper_id !== existingSkipperId
      ) {
        await conflictingSkipper.update(
          {
            ...(skipperData.birthday ? { birthday: skipperData.birthday } : {}),
            ...(skipperData.gender ? { gender: skipperData.gender } : {}),
          },
          { transaction }
        );
        return conflictingSkipper;
      }

      if (currentSkipper) {
        await currentSkipper.update(
          {
            skipper_name: name,
            ...(skipperData.birthday ? { birthday: skipperData.birthday } : {}),
            ...(skipperData.gender ? { gender: skipperData.gender } : {}),
          },
          { transaction }
        );
        return currentSkipper;
      }
    }

    let skipper =
      (existingSkipperId
        ? await Skipper.findByPk(existingSkipperId, { transaction })
        : null) ||
      (name
        ? await Skipper.findOne({ where: { skipper_name: name }, transaction })
        : null);

    if (!skipper) {
      skipper = await Skipper.create(
        {
          skipper_name: name,
          birthday: skipperData.birthday,
          gender: skipperData.gender,
        },
        { transaction }
      );
    } else {
      await skipper.update(
        {
          ...(name ? { skipper_name: name } : {}),
          ...(skipperData.birthday ? { birthday: skipperData.birthday } : {}),
          ...(skipperData.gender ? { gender: skipperData.gender } : {}),
        },
        { transaction }
      );
    }

    return skipper;
  }

  async #resolveClub(clubName, skipperId, existingClubId, transaction) {
    const name = String(clubName).trim();
    let club =
      (existingClubId
        ? await Club.findByPk(existingClubId, { transaction })
        : null) || (await Club.findOne({ where: { club_name: name }, transaction }));

    if (!club) {
      club = await Club.create(
        {
          club_name: name,
          skipper_id: skipperId,
        },
        { transaction }
      );
    } else {
      await club.update(
        {
          ...(name ? { club_name: name } : {}),
          skipper_id: skipperId,
        },
        { transaction }
      );
    }

    return club;
  }

  async #attachClubToSeason(seasonId, clubId, transaction) {
    const existingLink = await SeasonClub.findOne({
      where: { season_id: seasonId, club_id: clubId },
      transaction,
    });

    if (existingLink) {
      return existingLink;
    }

    const currentCount = await SeasonClub.count({
      where: { season_id: seasonId },
      transaction,
    });

    if (currentCount >= MAX_CLUBS_PER_SEASON) {
      throw new AppError(
        `A season cannot have more than ${MAX_CLUBS_PER_SEASON} clubs`,
        409
      );
    }

    return SeasonClub.create(
      { season_id: seasonId, club_id: clubId },
      { transaction }
    );
  }

  async #resolveShip(shipData, clubId, categoryId, existingShipId, transaction) {
    const name = String(shipData.ship_name).trim();
    let ship =
      (existingShipId
        ? await Ship.findByPk(existingShipId, { transaction })
        : null) || (await Ship.findOne({ where: { ship_name: name }, transaction }));

    if (!ship) {
      ship = await Ship.create(
        {
          ship_name: name,
          ship_size: shipData.ship_size ?? null,
          category_id: categoryId,
          club_id: clubId,
        },
        { transaction }
      );
    } else {
      await ship.update(
        {
          ...(name ? { ship_name: name } : {}),
          ship_size:
            shipData.ship_size !== undefined ? shipData.ship_size : ship.ship_size,
          category_id: categoryId ?? ship.category_id,
          club_id: clubId,
        },
        { transaction }
      );
    }

    return ship;
  }

  async #syncMembers(clubId, seasonId, members = [], replaceSeasonRoster, transaction) {
    if (!Array.isArray(members)) return;

    if (replaceSeasonRoster) {
      await SeasonClubMember.destroy({
        where: { club_id: clubId, season_id: seasonId },
        transaction,
      });
    }

    if (members.length === 0) return;

    const existingSeasonLinks = await SeasonClubMember.findAll({
      where: { club_id: clubId, season_id: seasonId },
      include: [{ model: ClubMember, as: 'member', attributes: ['member_name'] }],
      transaction,
    });

    const seenInSeason = new Set(
      existingSeasonLinks.map((scm) =>
        String(scm.member?.member_name ?? '').trim().toLowerCase()
      )
    );

    const requestSeen = new Set();

    for (const m of members) {
      const trimmedName = String(m.member_name).trim();
      const key = trimmedName.toLowerCase();

      if (requestSeen.has(key)) {
        throw new AppError(
          `Duplicate member "${trimmedName}" in request`,
          409
        );
      }
      requestSeen.add(key);

      if (!replaceSeasonRoster && seenInSeason.has(key)) {
        throw new AppError(
          `Member "${trimmedName}" is already assigned to this club for this season`,
          409
        );
      }

      let member = await ClubMember.findOne({
        where: { club_id: clubId, member_name: trimmedName },
        transaction,
      });

      if (!member) {
        member = await ClubMember.create(
          {
            member_name: trimmedName,
            member_birthday: m.member_birthday ?? null,
            gender: m.gender,
            club_id: clubId,
          },
          { transaction }
        );
      } else {
        await member.update(
          {
            member_birthday: m.member_birthday ?? member.member_birthday,
            ...(m.gender ? { gender: m.gender } : {}),
          },
          { transaction }
        );
      }

      await SeasonClubMember.findOrCreate({
        where: {
          season_id: seasonId,
          club_id: clubId,
          member_id: member.member_id,
        },
        defaults: {
          season_id: seasonId,
          club_id: clubId,
          member_id: member.member_id,
        },
        transaction,
      });
    }
  }

  async #syncSponsors(shipId, seasonId, sponsors = [], replaceExisting, transaction) {
    if (replaceExisting) {
      const destroyWhere = { ship_id: shipId };
      if (seasonId) {
        destroyWhere.season_id = seasonId;
      }
      await ShipSponsor.destroy({ where: destroyWhere, transaction });
    }

    if (!Array.isArray(sponsors) || sponsors.length === 0) return;

    const seenSponsorNames = new Set();

    for (const item of sponsors) {
      const sponsorName = String(item.sponsor_name).trim();
      const key = sponsorName.toLowerCase();

      if (seenSponsorNames.has(key)) {
        throw new AppError(`Duplicate sponsor "${sponsorName}" in request`, 409);
      }
      seenSponsorNames.add(key);

      let sponsor = await Sponsor.findOne({
        where: { sponsor_name: sponsorName },
        transaction,
      });

      if (!sponsor) {
        sponsor = await Sponsor.create(
          {
            sponsor_name: sponsorName,
            gender: item.gender ?? null,
          },
          { transaction }
        );
      } else if (item.gender !== undefined) {
        await sponsor.update({ gender: item.gender }, { transaction });
      }

      if (!replaceExisting) {
        const existingLink = await ShipSponsor.findOne({
          where: {
            ship_id: shipId,
            sponsor_id: sponsor.sponsor_id,
            ...(seasonId ? { season_id: seasonId } : {}),
          },
          transaction,
        });

        if (existingLink) {
          throw new AppError(
            `Sponsor "${sponsorName}" is already assigned to this ship for this season`,
            409
          );
        }
      }

      await ShipSponsor.create(
        {
          ship_id: shipId,
          sponsor_id: sponsor.sponsor_id,
          season_id: seasonId,
          spent_money: item.spent_money ?? null,
        },
        { transaction }
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Create & Update (all-or-none transactions)
  // ---------------------------------------------------------------------------

  async createCrew(input) {
    const seasonId = Number(input.season_id);

    const clubId = await db.transaction(async (transaction) => {
      await this.#resolveSeason(seasonId, transaction);
      await this.#resolveCategory(input.category_id, transaction);

      const skipper = await this.#resolveSkipper(
        {
          skipper_name: input.skipper_name,
          birthday: input.birthday,
          gender: input.gender,
        },
        null,
        transaction
      );

      const club = await this.#resolveClub(
        input.club_name,
        skipper.skipper_id,
        null,
        transaction
      );

      const alreadyInSeason = await SeasonClub.findOne({
        where: { season_id: seasonId, club_id: club.club_id },
        transaction,
      });

      if (alreadyInSeason) {
        throw new AppError(
          `Club "${club.club_name}" is already registered for this season`,
          409
        );
      }

      await this.#attachClubToSeason(seasonId, club.club_id, transaction);

      const ship = await this.#resolveShip(
        {
          ship_name: input.ship_name,
          ship_size: input.ship_size,
        },
        club.club_id,
        input.category_id,
        null,
        transaction
      );

      await this.#syncMembers(
        club.club_id,
        seasonId,
        input.members,
        false,
        transaction
      );
      await this.#syncSponsors(
        ship.ship_id,
        seasonId,
        input.sponsors,
        false,
        transaction
      );

      return club.club_id;
    });

    return this.findCrew(clubId, seasonId);
  }

  async updateCrew(clubId, input) {
    const resultSeasonId = await db.transaction(async (transaction) => {
      const existingClub = await Club.findByPk(clubId, { transaction });
      if (!existingClub) {
        return null;
      }

      const season = await this.#resolveSeason(Number(input.season_id), transaction);
      if (input.category_id) {
        await this.#resolveCategory(input.category_id, transaction);
      }

      const skipper = await this.#resolveSkipper(
        {
          skipper_name: input.skipper_name,
          birthday: input.birthday,
          gender: input.gender,
        },
        existingClub.skipper_id,
        transaction
      );

      const club = await this.#resolveClub(
        input.club_name ?? existingClub.club_name,
        skipper.skipper_id,
        existingClub.club_id,
        transaction
      );

      await this.#attachClubToSeason(season.season_id, club.club_id, transaction);

      const existingShip = await Ship.findOne({
        where: { club_id: club.club_id },
        transaction,
      });

      const ship = await this.#resolveShip(
        {
          ship_name: input.ship_name ?? existingShip?.ship_name,
          ship_size:
            input.ship_size !== undefined ? input.ship_size : existingShip?.ship_size,
        },
        club.club_id,
        input.category_id ?? existingShip?.category_id,
        existingShip?.ship_id ?? null,
        transaction
      );

      if (Array.isArray(input.members)) {
        await this.#syncMembers(
          club.club_id,
          season.season_id,
          input.members,
          true,
          transaction
        );
      }

      if (Array.isArray(input.sponsors)) {
        await this.#syncSponsors(
          ship.ship_id,
          season.season_id,
          input.sponsors,
          true,
          transaction
        );
      }

      return season.season_id;
    });

    if (resultSeasonId === null) return null;
    return this.findCrew(clubId, resultSeasonId);
  }
}

export default new CrewService();
