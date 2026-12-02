import type { Work, Composer, Concert } from './types';
export function spotifyUrl(work: Work, composer?: Composer) {
  return (
    'https://open.spotify.com/search/' +
    encodeURIComponent((composer?.name || '') + ' ' + work.title)
  );
}
export function concertPrice(concert: Concert) {
  return concert.price === null ? '料金未定' : '¥' + concert.price.toLocaleString() + '〜';
}
export function sortConcerts(concerts: Concert[]) {
  return [...concerts].sort((a, b) => a.date.localeCompare(b.date));
}
export function composerConcertCounts(concerts: Concert[], works: Work[]) {
  const counts = new Map<string, number>();
  const owners = new Map(works.map((work) => [work.id, work.composerId]));
  for (const concert of concerts) {
    const ids = new Set([
      ...(concert.composerIds ?? []),
      ...concert.workIds.map((id) => owners.get(id)),
    ]);
    for (const id of ids) if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}
