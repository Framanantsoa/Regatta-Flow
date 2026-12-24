import { useCallback, useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export function useStats(seasonId) {
   const [actual, setActual] = useState(null);
   const [forecast, setForecast] = useState(null);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState(null);
   const [reloadKey, setReloadKey] = useState(0);

   const refetch = useCallback(() => {
      setReloadKey((prev) => prev + 1);
   }, []);

   useEffect(() => {
      if (!seasonId) {
         setActual(null);
         setForecast(null);
         setError(null);
         setLoading(false);
         return;
      }

      const controller = new AbortController();

      async function loadStats() {
         setLoading(true);
         setError(null);

         try {
            const query = `season_id=${encodeURIComponent(seasonId)}`;
            const [actualRes, forecastRes] = await Promise.all([
               fetch(`${API_BASE}/api/stats/actual?${query}`, { signal: controller.signal }),
               fetch(`${API_BASE}/api/stats/forecast?${query}`, { signal: controller.signal }),
            ]);

            const [actualJson, forecastJson] = await Promise.all([
               actualRes.json(),
               forecastRes.json(),
            ]);

            if (!actualRes.ok) {
               throw new Error(actualJson?.message || "Failed to load actual statistics.");
            }
            if (!forecastRes.ok) {
               throw new Error(forecastJson?.message || "Failed to load forecast statistics.");
            }

            setActual(actualJson?.data ?? null);
            setForecast(forecastJson?.data ?? null);
         } catch (err) {
            if (err.name !== "AbortError") {
               setActual(null);
               setForecast(null);
               setError(err.message || "Could not load statistics.");
            }
         } finally {
            if (!controller.signal.aborted) {
               setLoading(false);
            }
         }
      }

      loadStats();
      return () => controller.abort();
   }, [seasonId, reloadKey]);

   return { actual, forecast, loading, error, refetch };
}
