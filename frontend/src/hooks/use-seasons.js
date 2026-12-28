import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../services/api.js';

function getErrorMessage(err, fallback = 'Request failed.') {
    return (
        err?.response?.data?.message ||
        err?.response?.data?.errors ||
        (err instanceof Error ? err.message : fallback)
    );
}

function isCanceled(err) {
    return axios.isCancel(err) || err?.code === 'ERR_CANCELED';
}

function extractList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.rows)) return data.rows;
    if (Array.isArray(data?.data?.rows)) return data.data.rows;
    if (Array.isArray(data?.data)) return data.data;
    return [];
}

function extractItem(data) {
    if (!data) return null;
    if (data?.data && !Array.isArray(data.data) && typeof data.data === 'object') {
        return data.data;
    }
    return data;
}

/**
 * Fetches seasons from `/seasons` with optional query parameters.
 *
 * @param {Object} [params] - e.g. `{ page, limit, season_year, status, search, sortBy, sortOrder, includeStages }`
 */
export function useSeasons(params = {}) {
    const [seasons, setSeasons] = useState([]);
    const [meta, setMeta] = useState({ count: 0, page: 1, limit: 10, totalPages: 1 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const paramsKey = JSON.stringify(params);
    const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');

        const parsedParams = JSON.parse(paramsKey);

        api
         .get('/seasons', {
            params: parsedParams, signal: controller.signal,
         })
         .then(({ data }) => {
            setSeasons(extractList(data));

            const payload = data?.data && !Array.isArray(data.data) ? data.data : data;
            if (payload && typeof payload === 'object') {
                setMeta({
                    count: payload.count ?? 0,
                    page: payload.page ?? 1,
                    limit: payload.limit ?? 10,
                    totalPages: payload.totalPages ?? 1,
                });
            }
         })
         .catch((err) => {
            if (isCanceled(err)) return;
            setError(getErrorMessage(err, 'Failed to fetch seasons.'));
         })
         .finally(() => {
            if (!controller.signal.aborted) setLoading(false);
         });

        return () => controller.abort();
    }, [paramsKey, reloadKey]);

    return { seasons, meta, loading, error, refetch };
}

/**
 * Fetches a single season by ID from `/seasons/:id`.
 *
 * @param {number|string|null|undefined} seasonId
 * @param {Object} [params] - e.g. `{ includeStages: true }`
 */
export function useSeason(seasonId, params = {}) {
    const [season, setSeason] = useState(null);
    const [loading, setLoading] = useState(Boolean(seasonId));
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const paramsKey = JSON.stringify(params);
    const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

    useEffect(() => {
        const numericId = Number(seasonId);
        if (!seasonId || !Number.isInteger(numericId) || numericId <= 0) {
            setSeason(null);
            setLoading(false);
            setError('');
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        setError('');

        api
         .get(`/seasons/${numericId}`, {
            params: JSON.parse(paramsKey), signal: controller.signal,
         })
         .then(({ data }) => {
            setSeason(extractItem(data));
         })
         .catch((err) => {
            if (isCanceled(err)) return;
            setError(getErrorMessage(err, 'Failed to fetch season.'));
         })
         .finally(() => {
            if (!controller.signal.aborted) setLoading(false);
         });

        return () => controller.abort();
    }, [seasonId, paramsKey, reloadKey]);

    return { season, loading, error, refetch };
}
