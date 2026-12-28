import { Op } from 'sequelize';
import { Port, PortDistance } from '../models/index.js';
import { AppError } from '../utils/apiResponse.js';

/**
 * @typedef {object} PortDistanceResult
 * @property {object} portA
 * @property {object} portB
 * @property {number | null} distance - Distance in nautical miles (NM)
 */

export class PortService 
{
    /**
     * Fetches all ports (`SELECT *`).
     *
     * @returns {Promise<Array<import('sequelize').Model>>}
     */
    async getAllPorts() {
        return Port.findAll({ order: [['port_id', 'ASC']] });
    }

  /**
   * Fetches two ports by ID and the distance between them.
   * Normalizes port IDs to match `port_a_id < port_b_id` in `port_distances`.
   *
   * @param {number} firstPortId
   * @param {number} secondPortId
   * @returns {Promise<PortDistanceResult>}
   */
    async getDistanceBetweenPorts(firstPortId, secondPortId) {
        const idA = Number(firstPortId);
        const idB = Number(secondPortId);

        if (!Number.isInteger(idA) || idA <= 0 || !Number.isInteger(idB) || idB <= 0) {
            throw new AppError('Both portA-ID and portB-ID must be valid positive integers');
        }

        if (idA === idB) {
            throw new AppError('portA-ID and portB-ID must be different ports');
        }

        const ports = await Port.findAll({
            attributes: ['port_id', 'port_name'],
            where: {
                port_id: { [Op.in]: [idA, idB] },
            },
            raw: true,
        });

        const portMap = new Map(ports.map((p) => [p.port_id, p]));
        const rawPortA = portMap.get(idA) ?? null;
        const rawPortB = portMap.get(idB) ?? null;

        if (!rawPortA || !rawPortB) {
            throw new AppError('One or both requested ports were not found', 404);
        }

        const port_a_id = Math.min(idA, idB);
        const port_b_id = Math.max(idA, idB);

        const pairRecord = await PortDistance.findOne({
            where: { port_a_id, port_b_id },
            raw: true,
        });

        const distance =
         pairRecord && pairRecord.distance_nm !== null && pairRecord.distance_nm !== undefined
            ? Number(pairRecord.distance_nm) : null;

        return { distance };
    }
}

export default new PortService();
