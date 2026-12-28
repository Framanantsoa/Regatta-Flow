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

/**
 * Fetches all points from `/points`.
 */
export function usePoints() {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    api
      .get('/points', { signal: controller.signal })
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.data ?? [];
        setPoints(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (isCanceled(err)) return;
        setError(getErrorMessage(err, 'Failed to fetch points.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  return { points, loading, error, refetch };
}
