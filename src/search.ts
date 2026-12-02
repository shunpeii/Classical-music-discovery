import type { Composer, Concert, Work } from './types';
export type SearchFilters = { query: string; area: string; mood: string; date: string };
export const EMPTY_FILTERS: SearchFilters = { query: '', area: '', mood: '', date: '' };
export function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLowerCase();
}
export function buildConcertSearchIndex(concerts: Concert[], works: Work[], composers: Composer[]) {
  const composerNames = new Map(composers.map((composer) => [composer.id, composer.name]));
  return new Map(
    concerts.map((concert) => [
      concert.id,
      normalizeSearch(
        [
          concert.title,
          concert.venue,
          ...(concert.program ?? []),
          // Preserve catalog order and ignore missing IDs, as in the original search.
          ...composers
            .filter((composer) => concert.composerIds?.includes(composer.id))
            .map((composer) => composer.name),
          ...works
            .filter((work) => concert.workIds.includes(work.id))
            .flatMap((work) => [work.title, composerNames.get(work.composerId) ?? '']),
        ].join(' '),
      ),
    ]),
  );
}
export function filterConcerts(
  concerts: Concert[],
  index: Map<string, string>,
  filters: SearchFilters,
) {
  const query = normalizeSearch(filters.query.trim());
  return concerts.filter(
    (concert) =>
      (!filters.area || concert.area === filters.area) &&
      (!filters.mood || concert.mood === filters.mood) &&
      (!filters.date || concert.date >= filters.date) &&
      (index.get(concert.id) ?? '').includes(query),
  );
}
