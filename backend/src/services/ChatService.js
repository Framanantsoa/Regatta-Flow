import 'dotenv/config';
import { GoogleGenAI, Type } from '@google/genai';
import { Point, Port, Season, Stage } from '../models/index.js';
import { PortService } from './PortService.js';
import { SeasonService } from './SeasonService.js';
import stageService from './StageService.js';
import standingService from './StandingService.js';
import crewService from './CrewService.js';

const ai = new GoogleGenAI({}); // Uses GEMINI_API_KEY from .env
const MODEL_NAME = 'gemini-3.5-flash-lite';

const portService = new PortService();
const seasonService = new SeasonService();

const SYSTEM_INSTRUCTION = `
You are the official assistant for RegattaFlow, the Regatta Championship & Fleet Telemetry application.
Strictly follow these rules:
1. ONLY answer questions about RegattaFlow: seasons, stages/courses (HEAT, SEMIFINAL, FINAL), ports and nautical mile distances, crews/clubs/ships/skippers/members/sponsors/categories, points, standings/rankings, and stage eligibility rules.
2. Whenever a user asks about data in RegattaFlow (standings, points, stages, ports, distances between ports, seasons, crews, ships, skippers, sponsors, members, or eligible ships), call the provided read-only tools first. Never guess or invent records.
3. If a user asks about anything outside RegattaFlow (general knowledge, unrelated coding, personal advice, news, etc.), politely decline and state that you only answer questions about RegattaFlow and its database.
4. Present tool results clearly and concisely, preserving exact names, IDs, point values, times, statuses, and units (such as nautical miles).
`;

function serialize(value) {
   if (value === null || value === undefined) return value;
   if (Array.isArray(value)) return value.map((item) => serialize(item));
   if (typeof value === 'object' && typeof value.toJSON === 'function') {
      return value.toJSON();
   }
   if (typeof value === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(value)) {
         out[k] = serialize(v);
      }
      return out;
   }
   return value;
}

const TOOL_HANDLERS = {
   async getAllPoints() {
      const rows = await Point.findAll({ order: [['point_value', 'DESC']] });
      return { points: serialize(rows) };
   },

   async getAllPorts() {
      const rows = await portService.getAllPorts();
      return { ports: serialize(rows) };
   },

   async getDistanceBetweenPorts({ firstPortId, secondPortId }) {
      const result = await portService.getDistanceBetweenPorts(firstPortId, secondPortId);
      return serialize(result);
   },

   async getSeasons(filters = {}) {
      const result = await seasonService.findAll(filters);
      return serialize(result);
   },

   async getSeasonById({ seasonId, includeStages = false }) {
      const season = await seasonService.findById(Number(seasonId), {
         includeStages: Boolean(includeStages),
      });
      return { season: serialize(season) };
   },

   async getStages(filters = {}) {
      const result = await stageService.findAll(filters);
      return serialize(result);
   },

   async getStageById({ stageId }) {
      const stage = await stageService.findById(Number(stageId));
      return { stage: serialize(stage) };
   },

   async getStandings({ stageId } = {}) {
      const rows = await standingService.findAll(stageId ?? null);
      return { standings: serialize(rows) };
   },

   async getEligibleShipsForStage({ stageId }) {
      const ships = await standingService.getEligibleShipsByStage(Number(stageId));
      return { eligibleShips: serialize(ships) };
   },

   async getEligibleShips({ seasonId, stageType, excludeStageId = null }) {
      const ships = await standingService.getEligibleShips({
         seasonId: Number(seasonId),
         stageType,
         excludeStageId: excludeStageId ? Number(excludeStageId) : null,
      });
      return { eligibleShips: serialize(ships) };
   },

   async getCrews(filters = {}) {
      const result = await crewService.findCrewsWith(filters);
      return serialize(result);
   },

   async getCrewDetails({ clubId, seasonId = null }) {
      const crew = await crewService.findCrew(
         Number(clubId),
         seasonId ? Number(seasonId) : null
      );
      return { crew: serialize(crew) };
   },

   async getShipCategories() {
      const categories = await crewService.findAllShipCategories();
      return { categories: serialize(categories) };
   },

   async searchEntities({ type, query }) {
      const q = String(query ?? '').trim();
      switch (type) {
         case 'club':
            return { results: await crewService.findClubByName(q) };
         case 'ship':
            return { results: await crewService.findShipByName(q) };
         case 'skipper':
            return { results: await crewService.findSkipperByName(q) };
         case 'sponsor':
            return { results: await crewService.findSponsorByName(q) };
         case 'member':
            return { results: await crewService.findMemberByName(q) };
         default:
            return { error: `Unsupported search type: ${type}` };
      }
   },
};

const FUNCTION_DECLARATIONS = [
   {
      name: 'getAllPoints',
      description: 'Get the championship point scale ordered from highest to lowest point_value.',
      parameters: {
         type: Type.OBJECT,
         properties: {},
      },
   },
   {
      name: 'getAllPorts',
      description: 'Get all registered regatta ports.',
      parameters: {
         type: Type.OBJECT,
         properties: {},
      },
   },
   {
      name: 'getDistanceBetweenPorts',
      description: 'Get the nautical mile distance between two port IDs.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            from: { type: Type.INTEGER, description: 'First port ID.' },
            to: { type: Type.INTEGER, description: 'Second port ID.' },
         },
         required: ['from', 'to'],
      },
   },
   {
      name: 'getSeasons',
      description: 'List or search regatta seasons with optional filters.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            page: { type: Type.INTEGER, description: 'Page number (default 1).' },
            limit: { type: Type.INTEGER, description: 'Items per page (max 50).' },
            season_year: { type: Type.INTEGER, description: 'Filter by season year.' },
            status: {
               type: Type.STRING,
               description: 'Filter by status: UPCOMING, ACTIVE, COMPLETED, or ARCHIVED.',
            },
            search: { type: Type.STRING, description: 'Search by season name.' },
            includeStages: { type: Type.BOOLEAN, description: 'Include stages in each season.' },
         },
      },
   },
   {
      name: 'getSeasonById',
      description: 'Get a single season by seasonId, optionally including its stages.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            seasonId: { type: Type.INTEGER, description: 'Season ID.' },
            includeStages: { type: Type.BOOLEAN, description: 'Whether to include stages.' },
         },
         required: ['seasonId'],
      },
   },
   {
      name: 'getStages',
      description: 'List or filter stages/courses from v_stages.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            page: { type: Type.INTEGER, description: 'Page number (default 1).' },
            limit: { type: Type.INTEGER, description: 'Items per page (max 50).' },
            season_id: { type: Type.INTEGER, description: 'Filter by season_id.' },
            stage_type: {
               type: Type.STRING,
               description: 'Filter by stage_type: HEAT, SEMIFINAL, or FINAL.',
            },
            starting_port: { type: Type.INTEGER, description: 'Filter by starting port ID.' },
            finishing_port: { type: Type.INTEGER, description: 'Filter by finishing port ID.' },
            search: { type: Type.STRING, description: 'Search by stage name.' },
         },
      },
   },
   {
      name: 'getStageById',
      description: 'Get details for a single stage by stageId.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            stageId: { type: Type.INTEGER, description: 'Stage ID.' },
         },
         required: ['stageId'],
      },
   },
   {
      name: 'getStandings',
      description: 'Get race standings/rankings, optionally filtered by stageId.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            stageId: { type: Type.INTEGER, description: 'Optional stage ID to filter rankings.' },
         },
      },
   },
   {
      name: 'getEligibleShipsForStage',
      description: 'Get eligible ships for an existing stage based on its season and stage_type (HEAT, SEMIFINAL, FINAL).',
      parameters: {
         type: Type.OBJECT,
         properties: {
            stageId: { type: Type.INTEGER, description: 'Stage ID.' },
         },
         required: ['stageId'],
      },
   },
   {
      name: 'getEligibleShips',
      description: 'Get eligible ships for a given seasonId and stageType (HEAT, SEMIFINAL, FINAL).',
      parameters: {
         type: Type.OBJECT,
         properties: {
            seasonId: { type: Type.INTEGER, description: 'Season ID.' },
            stageType: { type: Type.STRING, description: 'HEAT, SEMIFINAL, or FINAL.' },
            excludeStageId: { type: Type.INTEGER, description: 'Optional stage ID to exclude for HEAT.' },
         },
         required: ['seasonId', 'stageType'],
      },
   },
   {
      name: 'getCrews',
      description: 'List or search crews/entries across seasons with optional filters.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            page: { type: Type.INTEGER, description: 'Page number (default 1).' },
            limit: { type: Type.INTEGER, description: 'Items per page (max 100).' },
            season_id: { type: Type.INTEGER, description: 'Filter by season_id.' },
            season_year: { type: Type.INTEGER, description: 'Filter by season_year.' },
            search: { type: Type.STRING, description: 'Search by club, skipper, ship, or season name.' },
         },
      },
   },
   {
      name: 'getCrewDetails',
      description: 'Get full details for a club/crew (skipper, ship, category, members, sponsors, season).',
      parameters: {
         type: Type.OBJECT,
            properties: {
            clubId: { type: Type.INTEGER, description: 'Club ID.' },
            seasonId: { type: Type.INTEGER, description: 'Optional season ID filter.' },
         },
         required: ['clubId'],
      },
   },
   {
      name: 'getShipCategories',
      description: 'List all ship categories.',
      parameters: {
         type: Type.OBJECT,
         properties: {},
      },
   },
   {
      name: 'searchEntities',
      description: 'Autocomplete/name search for a club, ship, skipper, sponsor, or member.',
      parameters: {
         type: Type.OBJECT,
         properties: {
            type: {
               type: Type.STRING,
               description: 'Entity type: club, ship, skipper, sponsor, or member.',
            },
            query: { type: Type.STRING, description: 'Name search query.' },
         },
         required: ['type', 'query'],
      },
   },
];

export class ChatService 
{
   async reply({ message, history = [] }) {
      const contents = [
         ...history.map((turn) => ({
            role: turn.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: turn.text }],
         })),
         { role: 'user', parts: [{ text: message }] },
      ];

      const config = {
         systemInstruction: SYSTEM_INSTRUCTION,
         tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
      };

      const maxToolRounds = 6;
      for (let round = 0; round < maxToolRounds; round++) {
         const response = await ai.models.generateContent({
            model: MODEL_NAME, contents, config,
         });

         const functionCalls = response.functionCalls;
         if (!functionCalls || functionCalls.length === 0) {
            return {
               reply: response.text ?? 'Unable to generate a response.',
            };
         }

         const modelContent = response.candidates?.[0]?.content;
         if (modelContent) { contents.push(modelContent); }

         const responseParts = await Promise.all(
            functionCalls.map(async (call) => {
               const handler = TOOL_HANDLERS[call.name];
               if (!handler) {
                  return {
                     functionResponse: {
                        name: call.name,
                        response: { error: `Unknown tool: ${call.name}` },
                     },
                  };
               }

               try {
                  const data = await handler(call.args ?? {});
                  return {
                     functionResponse: {
                        name: call.name,
                        response: data,
                     },
                  };
               } catch (err) {
                  return {
                     functionResponse: {
                        name: call.name,
                        response: { error: err.message || 'Failed to query regatta data' },
                     },
                  };
               }
            })
         );

         contents.push({ role: 'user', parts: responseParts, });
      }

      return {
         reply: 'I reached the lookup limit while checking the regatta database. Please try a more specific question.',
      };
   }
}

export default new ChatService();
