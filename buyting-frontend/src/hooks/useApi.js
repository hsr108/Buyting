import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import attempt from '../utils/attempt';

// Loads one GET address. Old answers are ignored when the address changes.
export default function useApi(url, params) {
  const key = JSON.stringify([url, params]);
  const [result, setResult] = useState({ key: null, data: null, error: '' });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    let isCurrent = true;
    const [address, query] = JSON.parse(key);
    attempt(() => api.get(address, { params: query }), 'Could not load this. Please try again.').then((response) => {
      if (isCurrent) setResult({ key, data: response.data ?? null, error: response.error || '' });
    });
    return () => {
      isCurrent = false;
    };
  }, [key, version]);

  return { data: result.data, error: result.error, loading: result.key !== key, reload };
}
