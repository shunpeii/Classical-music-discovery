export const FAVORITES_KEY = 'opus-saved';
export function parseFavorites(value: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]');
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((id): id is string => typeof id === 'string'))]
      : [];
  } catch {
    return [];
  }
}
export function toggleFavorite(saved: string[], id: string): string[] {
  return saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id];
}
