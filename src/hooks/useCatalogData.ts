import { useEffect, useState } from 'react';
import { loadCatalog } from '../data';
import type { Data } from '../types';

type CatalogState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: Data };
export function useCatalogData() {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    loadCatalog(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: 'ready', data });
      },
      () => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      },
    );
    return () => controller.abort();
  }, [attempt]);
  function retry() {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }
  return { state, retry };
}
