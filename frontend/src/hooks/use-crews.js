import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
});

const INITIAL_META = {
  page: 1,
  limit: 10,
  count: 0,
  totalPages: 1,
};

function extractErrorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || err?.message || fallback;
}

function extractFieldErrors(err) {
  const errors = err?.response?.data?.errors;
  return errors && typeof errors === 'object' ? errors : {};
}

export function useCrews(initialFilters = null) {
  const [crews, setCrews] = useState([]);
  const [crew, setCrew] = useState(null);
  const [meta, setMeta] = useState(INITIAL_META);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // 1. GET /api/crews
  const fetchCrews = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/crews', { params });
      const payload = response.data?.data ?? response.data;

      if (payload && Array.isArray(payload.rows)) {
        const count = payload.count ?? payload.rows.length;
        const limit = payload.limit ?? 10;
        const page = payload.page ?? 1;
        const totalPages =
          payload.totalPages ?? (Math.ceil(count / limit) || 1);

        setCrews(payload.rows);
        setMeta({ page, limit, count, totalPages });
        return payload;
      }

      const list = Array.isArray(payload) ? payload : [];
      setCrews(list);
      setMeta({
        page: 1,
        limit: list.length || 10,
        count: list.length,
        totalPages: 1,
      });
      return list;
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load crews');
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. GET /api/crews/:id
  const fetchCrewById = useCallback(async (id, params = {}) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/api/crews/${id}`, { params });
      const item = response.data?.data ?? response.data ?? null;
      setCrew(item);
      return item;
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load crew details');
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // 3. POST /api/crews
  const createCrew = useCallback(async (payload) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const response = await api.post('/api/crews', payload);
      const created = response.data?.data ?? response.data;
      setCrew(created);
      setMeta((prev) => ({
        ...prev,
        count: prev.count + 1,
      }));
      return created;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create crew'));
      setFieldErrors(extractFieldErrors(err));
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  // 4. PUT /api/crews/:id
  const updateCrew = useCallback(async (id, payload) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const response = await api.put(`/api/crews/${id}`, payload);
      const updated = response.data?.data ?? response.data;
      setCrew(updated);
      setCrews((prev) =>
        prev.map((item) =>
          item.club_id === Number(id) &&
          (!updated?.season_id || item.season_id === updated.season_id)
            ? {
                ...item,
                club_id: updated.club_id,
                ship_id: updated.ship_id,
                season_id: updated.season_id,
                skipper: updated.skipper,
                gender: updated.gender,
                club: updated.club,
                ship: updated.ship,
                membersCount: Array.isArray(updated.members)
                  ? updated.members.length
                  : item.membersCount,
                sponsorsCount: Array.isArray(updated.sponsors)
                  ? updated.sponsors.length
                  : item.sponsorsCount,
                season: updated.season,
              }
            : item
        )
      );
      return updated;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update crew'));
      setFieldErrors(extractFieldErrors(err));
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  useEffect(() => {
    if (initialFilters !== null) {
      fetchCrews(initialFilters).catch(() => {});
    }
  }, [fetchCrews, initialFilters]);

  return {
    crews,
    crew,
    meta,
    loading,
    submitting,
    error,
    fieldErrors,
    fetchCrews,
    fetchCrewById,
    createCrew,
    updateCrew,
  };
}

export default useCrews;
