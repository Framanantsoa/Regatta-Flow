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

export function useStages(initialFilters = null) {
  const [stages, setStages] = useState([]);
  const [stage, setStage] = useState(null);
  const [standings, setStandings] = useState([]);
  const [meta, setMeta] = useState(INITIAL_META);
  const [loading, setLoading] = useState(false);
  const [standingsLoading, setStandingsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [standingsError, setStandingsError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // 1. GET /api/stages
  const fetchStages = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/stages', { params });
      const payload = response.data?.data ?? response.data;

      if (payload && Array.isArray(payload.rows)) {
        setStages(payload.rows);
        setMeta({
          page: payload.page ?? 1,
          limit: payload.limit ?? 10,
          count: payload.count ?? payload.rows.length,
          totalPages: payload.totalPages ?? 1,
        });
        return payload;
      }

      const list = Array.isArray(payload) ? payload : [];
      setStages(list);
      setMeta({
        page: 1,
        limit: list.length || 10,
        count: list.length,
        totalPages: 1,
      });
      return list;
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load stages');
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. GET /api/stages/:id
  const fetchStageById = useCallback(async (id) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/api/stages/${id}`);
      const item = response.data?.data ?? response.data ?? null;
      setStage(item?.detail ?? item);
      return item;
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load stage details');
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // 3. GET /api/rankings?stage_id=...
  const fetchStageStandings = useCallback(async (stageId) => {
    if (!stageId) {
      setStandings([]);
      return [];
    }
    setStandingsLoading(true);
    setStandingsError('');
    try {
      const response = await api.get('/api/rankings', {
        params: { stage_id: stageId },
      });
      const list = Array.isArray(response.data?.data)
        ? response.data.data
        : Array.isArray(response.data)
          ? response.data
          : [];
      setStandings(list);
      return list;
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load stage standings');
      setStandingsError(message);
      throw err;
    } finally {
      setStandingsLoading(false);
    }
  }, []);

  // 4. POST /api/stages
  const createStage = useCallback(async (payload) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const response = await api.post('/api/stages', payload);
      const created = response.data?.data ?? response.data;
      setStages((prev) => [...prev, created]);
      setMeta((prev) => ({
        ...prev,
        count: prev.count + 1,
      }));
      return created;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create stage'));
      setFieldErrors(extractFieldErrors(err));
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  // 5. PUT /api/stages/:id
  const updateStage = useCallback(async (id, payload) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const response = await api.put(`/api/stages/${id}`, payload);
      const updated = response.data?.data ?? response.data;
      setStage(updated);
      setStages((prev) =>
        prev.map((item) => (item.stage_id === Number(id) ? updated : item))
      );
      return updated;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update stage'));
      setFieldErrors(extractFieldErrors(err));
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  // 6. DELETE /api/stages/:id (soft delete)
  const deleteStage = useCallback(async (id) => {
    setSubmitting(true);
    setError('');
    try {
      await api.delete(`/api/stages/${id}`);
      setStages((prev) => prev.filter((item) => item.stage_id !== Number(id)));
      setStage((prev) => (prev?.stage_id === Number(id) ? null : prev));
      setMeta((prev) => ({
        ...prev,
        count: Math.max(0, prev.count - 1),
      }));
      return true;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete stage'));
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  useEffect(() => {
    if (initialFilters !== null) {
      fetchStages(initialFilters).catch(() => {});
    }
  }, [fetchStages, initialFilters]);

  return {
    stages,
    stage,
    standings,
    meta,
    loading,
    standingsLoading,
    submitting,
    error,
    standingsError,
    fieldErrors,
    fetchStages,
    fetchStageById,
    fetchStageStandings,
    createStage,
    updateStage,
    deleteStage,
  };
}

export default useStages;
