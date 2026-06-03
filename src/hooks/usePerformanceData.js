import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://api-backend-0jw0.onrender.com';

const emptyPerformanceMetrics = {
  current: null,
  average: null,
  min: null,
  max: null,
  lastFive: [],
};

export function usePerformanceData(url, refreshKey) {
  const [data, setData] = useState(emptyPerformanceMetrics);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setData(emptyPerformanceMetrics);
      setLoading(false);
      setError(null);
      return undefined;
    }

    const abortController = new AbortController();

    async function loadPerformanceMetrics() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE}/api/performance?url=${encodeURIComponent(url)}`, {
          signal: abortController.signal,
        });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || 'Failed to load performance metrics');
        }

        setData({
          current: typeof payload.current === 'number' ? payload.current : null,
          average: typeof payload.average === 'number' ? payload.average : null,
          min: typeof payload.min === 'number' ? payload.min : null,
          max: typeof payload.max === 'number' ? payload.max : null,
          lastFive: Array.isArray(payload.lastFive) ? payload.lastFive : [],
        });
      } catch (requestError) {
        if (requestError.name === 'AbortError') {
          return;
        }

        setData(emptyPerformanceMetrics);
        setError(requestError.message || 'Failed to load performance metrics');
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPerformanceMetrics();

    return () => {
      abortController.abort();
    };
  }, [url, refreshKey]);

  return { data, loading, error };
}
