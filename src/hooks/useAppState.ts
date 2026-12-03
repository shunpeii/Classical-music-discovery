import { useState } from 'react';
import { useCatalogData } from './useCatalogData';
import { useHashRoute, navigate } from './useHashRoute';
import { EMPTY_FILTERS } from '../search';
import type { SearchFilters } from '../search';
export function useAppState() {
  const { state, retry } = useCatalogData();
  const route = useHashRoute(state.status === 'ready');
  const [era, setEra] = useState('classical');
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  function updateFilter(field: keyof SearchFilters, value: string) {
    setFilters((previous) => ({ ...previous, [field]: value }));
  }
  return {
    state,
    retry,
    route,
    era,
    setEra,
    filters,
    updateFilter,
    clearFilters: () => setFilters(EMPTY_FILTERS),
    go: navigate,
  };
}
