import { useState, useEffect, useCallback } from 'react';

/**
 * Auto-fetching hook — fires on mount and whenever deps change.
 * Usage:
 *   const { data, loading, error, refetch } = useFetch(someAPI.getAll, [dep]);
 */
const useFetch = (apiFunction, deps = [], options = {}) => {
  const { transform, initialData = null, skip = false } = options;

  const [data,    setData]    = useState(initialData);
  const [loading, setLoading] = useState(!skip);
  const [error,   setError]   = useState(null);

  const fetch = useCallback(async (...args) => {
    if (skip) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFunction(...args);
      const result = res.data?.data ?? res.data;
      setData(transform ? transform(result) : result);
      return result;
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [apiFunction, skip, transform]);

  useEffect(() => {
    fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, refetch: fetch };
};

export default useFetch;
