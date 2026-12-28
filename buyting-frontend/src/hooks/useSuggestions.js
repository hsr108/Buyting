import { useEffect, useState } from 'react';
import api from '../services/api';
import attempt from '../utils/attempt';

// Waits 300 ms after the last key press before it asks the API.
export default function useSuggestions(text) {
  const [suggestions, setSuggestions] = useState([]);
  const query = text.trim();

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const result = await attempt(() => api.get('/public/search/suggestions', { params: { q: query } }));
      if (isCurrent) setSuggestions(result.success ? result.data.slice(0, 5) : []);
    }, 300);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query]);

  return suggestions;
}
