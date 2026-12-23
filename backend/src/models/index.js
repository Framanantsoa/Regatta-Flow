import db from '../../config/database.js';
import definePort from './Port.js';
import definePortDistance from './PortDistance.js';
import defineSeason from './Season.js';
import defineSeasonClub from './SeasonClub.js';
import defineStage from './Stage.js';
import defineSkipper from './Skipper.js';
import defineClub from './Club.js';
import defineClubMember from './ClubMember.js';
import defineSponsor from './Sponsor.js';
import defineCategory from './Category.js';
import defineShip from './Ship.js';
import defineShipSponsor from './ShipSponsor.js';
import definePoint from './Point.js';
import defineRanking from './Ranking.js';
import defineStagePrediction from './StagePrediction.js';
import defineVStage from './VStage.js';
import defineVCrew from './VCrew.js';
import defineVRanking from './VRanking.js';
import defineSeasonClubMember from './SeasonClubMember.js';

const Port = definePort(db);
const PortDistance = definePortDistance(db);
const Season = defineSeason(db);
const SeasonClub = defineSeasonClub(db);
const SeasonClubMember = defineSeasonClubMember(db);
const Stage = defineStage(db);
const Skipper = defineSkipper(db);
const Club = defineClub(db);
const ClubMember = defineClubMember(db);
const Sponsor = defineSponsor(db);
const Category = defineCategory(db);
const Ship = defineShip(db);
const ShipSponsor = defineShipSponsor(db);
const Point = definePoint(db);
const Ranking = defineRanking(db);
const StagePrediction = defineStagePrediction(db);
const VStage = defineVStage(db);
const VCrew = defineVCrew(db);
const VRanking = defineVRanking(db);

// Port <-> PortDistance
Port.hasMany(PortDistance, { foreignKey: 'port_a_id', as: 'distancesAsPortA' });
Port.hasMany(PortDistance, { foreignKey: 'port_b_id', as: 'distancesAsPortB' });
PortDistance.belongsTo(Port, { foreignKey: 'port_a_id', as: 'portA' });
PortDistance.belongsTo(Port, { foreignKey: 'port_b_id', as: 'portB' });

// Season <-> Stage
Season.hasMany(Stage, { foreignKey: 'season_id', as: 'stages' });
Stage.belongsTo(Season, { foreignKey: 'season_id', as: 'season' });

// Season <-> Club (via SeasonClub, max 16 clubs per season)
Season.hasMany(SeasonClub, { foreignKey: 'season_id', as: 'seasonClubs' });
SeasonClub.belongsTo(Season, { foreignKey: 'season_id', as: 'season' });

Season.hasMany(SeasonClubMember, { foreignKey: 'season_id', as: 'seasonClubMembers' });
SeasonClubMember.belongsTo(Season, { foreignKey: 'season_id', as: 'season' });

Club.hasMany(SeasonClub, { foreignKey: 'club_id', as: 'clubSeasons' });
Club.hasMany(SeasonClubMember, { foreignKey: 'club_id', as: 'seasonClubMembers' });

SeasonClub.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });
SeasonClubMember.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

ClubMember.hasMany(SeasonClubMember, { foreignKey: 'member_id', as: 'seasonClubMembers' });
SeasonClubMember.belongsTo(ClubMember, { foreignKey: 'member_id', as: 'member' });

Season.belongsToMany(Club, {
  through: SeasonClub,
  foreignKey: 'season_id',
  otherKey: 'club_id',
  as: 'clubs',
});
Club.belongsToMany(Season, {
  through: SeasonClub,
  foreignKey: 'club_id',
  otherKey: 'season_id',
  as: 'seasons',
});

// Port <-> Stage (starting_port & finishing_port)
Port.hasMany(Stage, { foreignKey: 'starting_port', as: 'departingStages' });
Port.hasMany(Stage, { foreignKey: 'finishing_port', as: 'arrivingStages' });
Stage.belongsTo(Port, { foreignKey: 'starting_port', as: 'startingPort' });
Stage.belongsTo(Port, { foreignKey: 'finishing_port', as: 'finishingPort' });

// Skipper <-> Club
Skipper.hasMany(Club, { foreignKey: 'skipper_id', as: 'clubs' });
Club.belongsTo(Skipper, { foreignKey: 'skipper_id', as: 'skipper' });

// Club <-> ClubMember
Club.hasMany(ClubMember, { foreignKey: 'club_id', as: 'members' });
ClubMember.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// Category & Club <-> Ship
Category.hasMany(Ship, { foreignKey: 'category_id', as: 'ships' });
Ship.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Club.hasMany(Ship, { foreignKey: 'club_id', as: 'ships' });
Ship.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// Ship <-> Sponsor (through ShipSponsor with spent_money & optional season_id)
Ship.hasMany(ShipSponsor, { foreignKey: 'ship_id', as: 'shipSponsors' });
ShipSponsor.belongsTo(Ship, { foreignKey: 'ship_id', as: 'ship' });

Sponsor.hasMany(ShipSponsor, { foreignKey: 'sponsor_id', as: 'shipSponsors' });
ShipSponsor.belongsTo(Sponsor, { foreignKey: 'sponsor_id', as: 'sponsor' });

Season.hasMany(ShipSponsor, { foreignKey: 'season_id', as: 'shipSponsors' });
ShipSponsor.belongsTo(Season, { foreignKey: 'season_id', as: 'season' });

Ship.belongsToMany(Sponsor, {
  through: ShipSponsor,
  foreignKey: 'ship_id',
  otherKey: 'sponsor_id',
  as: 'sponsors',
});
Sponsor.belongsToMany(Ship, {
  through: ShipSponsor,
  foreignKey: 'sponsor_id',
  otherKey: 'ship_id',
  as: 'ships',
});

// Stage, Ship & Point <-> Ranking
Stage.hasMany(Ranking, { foreignKey: 'stage_id', as: 'rankings' });
Ranking.belongsTo(Stage, { foreignKey: 'stage_id', as: 'stage' });

Ship.hasMany(Ranking, { foreignKey: 'ship_id', as: 'rankings' });
Ranking.belongsTo(Ship, { foreignKey: 'ship_id', as: 'ship' });

Point.hasMany(Ranking, { foreignKey: 'point_id', as: 'rankings' });
Ranking.belongsTo(Point, { foreignKey: 'point_id', as: 'point' });

// Season, Stage & Ship <-> StagePrediction
Season.hasMany(StagePrediction, { foreignKey: 'season_id', as: 'predictions' });
StagePrediction.belongsTo(Season, { foreignKey: 'season_id', as: 'season' });

Stage.hasMany(StagePrediction, { foreignKey: 'stage_id', as: 'predictions' });
StagePrediction.belongsTo(Stage, { foreignKey: 'stage_id', as: 'stage' });

Ship.hasMany(StagePrediction, { foreignKey: 'ship_id', as: 'predictions' });
StagePrediction.belongsTo(Ship, { foreignKey: 'ship_id', as: 'ship' });

// View Associations (for read queries)
VRanking.belongsTo(VStage, { foreignKey: 'stage_id', as: 'stage' });
VRanking.belongsTo(Ship, { foreignKey: 'ship_id', as: 'ship' });

export {
  db,
  Port,
  PortDistance,
  Season,
  SeasonClub,
  SeasonClubMember,
  Stage,
  Skipper,
  Club,
  ClubMember,
  Sponsor,
  Category,
  Ship,
  ShipSponsor,
  Point,
  Ranking,
  StagePrediction,
  VStage,
  VCrew,
  VRanking,
};
