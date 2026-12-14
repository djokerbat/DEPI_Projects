import { useEffect, useState } from 'react';
import { FALLBACK_TOPICS, fetchHealthTopics } from '../services/healthService';

export default function useHealthTopics() {
  const [result, setResult] = useState({ topics: [], loading: true, isFallback: false });

  useEffect(() => {
    const controller = new AbortController();
    fetchHealthTopics(controller.signal)
      .then((topics) => setResult({ topics, loading: false, isFallback: false }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ topics: FALLBACK_TOPICS, loading: false, isFallback: true });
      });
    return () => controller.abort();
  }, []);

  return result;
}
