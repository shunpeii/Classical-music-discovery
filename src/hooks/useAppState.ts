import { useEffect, useState } from 'react';
import { japanDate } from '../catalog';
import { useCatalogData } from './useCatalogData';
import { useHashRoute, navigate } from './useHashRoute';
import { EMPTY_FILTERS } from '../search';
import type { SearchFilters } from '../search';
export type ComposerView = { tab: 'about' | 'works' | 'timeline' | 'concerts'; category: string };
export function useAppState() {
  const { state, retry } = useCatalogData();
  const route = useHashRoute(state.status === 'ready');
  const [era, setEra] = useState('classical');
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [today, setToday] = useState(japanDate);
  const [composerViews, setComposerViews] = useState<Record<string, ComposerView>>({});
  useEffect(() => {
    const refresh = () => setToday(japanDate());
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  function updateFilter(field: keyof SearchFilters, value: string) {
    setFilters((previous) => ({ ...previous, [field]: value }));
  }
  return {
    state,
    retry,
    route,
    today,
    composerViews,
    setComposerView: (id: string, view: ComposerView) =>
      setComposerViews((previous) => ({ ...previous, [id]: view })),
    era,
    setEra,
    filters,
    updateFilter,
    clearFilters: () => setFilters(EMPTY_FILTERS),
    go: navigate,
  };
}
