import { useCallback, useState } from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
});

function extractErrorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || err?.message || fallback;
}

function extractFieldErrors(err) {
  const errors = err?.response?.data?.errors;
  return errors && typeof errors === 'object' ? errors : {};
}

export function useStandings() {
  const [eligibleShips, setEligibleShips] = useState([]);
  const [loadingEligible, setLoadingEligible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // GET /api/rankings/eligible?stage_id=...
  const fetchEligibleShips = useCallback(async (stageId) => {
    if (!stageId) {
      setEligibleShips([]);
      return [];
    }
    setLoadingEligible(true);
    setError('');
    try {
      const response = await api.get('/api/rankings/eligible', {
        params: { stage_id: Number(stageId) },
      });
      const list = Array.isArray(response.data?.data)
        ? response.data.data
        : Array.isArray(response.data)
          ? response.data
          : [];
      setEligibleShips(list);
      return list;
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to load eligible ships');
      setError(message);
      throw err;
    } finally {
      setLoadingEligible(false);
    }
  }, []);

  // POST /api/rankings -> { stage_id, ranking }
  const createStandings = useCallback(async ({ stage_id, ranking }) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const response = await api.post('/api/rankings', {
        stage_id: Number(stage_id),
        ranking,
      });
      return response.data?.data ?? response.data;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create stage standings'));
      setFieldErrors(extractFieldErrors(err));
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  // PUT /api/rankings/:stageId -> { ranking }
  const updateStandings = useCallback(async (stageId, ranking) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const response = await api.put(`/api/rankings/${stageId}`, {
        ranking,
      });
      return response.data?.data ?? response.data;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update stage standings'));
      setFieldErrors(extractFieldErrors(err));
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return {
    eligibleShips,
    loadingEligible,
    submitting,
    error,
    fieldErrors,
    fetchEligibleShips,
    createStandings,
    updateStandings,
  };
}

export default useStandings;
