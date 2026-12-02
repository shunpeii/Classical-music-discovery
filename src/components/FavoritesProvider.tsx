import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { FAVORITES_KEY, parseFavorites, toggleFavorite } from '../favorites';
type Favorites = { saved: string[]; toggle: (id: string) => void };
const FavoritesContext = createContext<Favorites | null>(null);
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      return parseFavorites(localStorage.getItem(FAVORITES_KEY));
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(saved));
    } catch {
      // Saving remains available for this session when browser storage is unavailable.
    }
  }, [saved]);
  const toggle = useCallback((id: string) => setSaved((value) => toggleFavorite(value, id)), []);
  const value = useMemo(() => ({ saved, toggle }), [saved, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error('useFavorites requires FavoritesProvider');
  return value;
}
