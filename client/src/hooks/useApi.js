import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

/**
 * Generic async API hook.
 * Usage:
 *   const { execute, data, loading, error } = useApi(someAPI.call);
 *   await execute(args);
 */
const useApi = (apiFunction, { showSuccess = false, successMsg = 'Done!', showError = true } = {}) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFunction(...args);
      setData(res.data);
      if (showSuccess) toast.success(res.data?.message || successMsg);
      return res.data;
    } catch (err) {
      const message = err.message || 'An error occurred';
      setError(message);
      if (showError) toast.error(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, showSuccess, successMsg, showError]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { execute, data, loading, error, reset };
};

export default useApi;
