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
 * Fetches all ports from `/ports`.
 */
export function usePorts() {
  const [ports, setPorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    api
      .get('/ports', { signal: controller.signal })
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.data ?? [];
        setPorts(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (isCanceled(err)) return;
        setError(getErrorMessage(err, 'Failed to fetch ports.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  return { ports, loading, error, refetch };
}

/**
 * Fetches leg distance from `/ports/distance?from=A&to=B`.
 */
export function usePortDistance(fromPortId, toPortId) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const from = fromPortId != null ? String(fromPortId).trim() : '';
    const to = toPortId != null ? String(toPortId).trim() : '';

    if (!from || !to) {
      setResult(null);
      setError('');
      setLoading(false);
      return;
    }

    if (from === to) {
      setResult(null);
      setError('Select two different ports to calculate distance.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    api
      .get('/ports/distance', {
        params: { from, to },
        signal: controller.signal,
      })
      .then(({ data }) => setResult(data?.data ?? data ?? null))
      .catch((err) => {
        if (isCanceled(err)) return;
        setResult(null);
        setError(getErrorMessage(err, 'Failed to fetch port distance.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [fromPortId, toPortId]);

  return { result, loading, error };
}
