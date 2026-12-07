import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildConcertSearchIndex, filterConcerts, EMPTY_FILTERS } from '../src/search.ts';
import {
  composerConcertCounts,
  sortConcerts,
  spotifyUrl,
  concertPrice,
  japanDate,
  upcomingConcerts,
} from '../src/catalog.ts';
import { parseFavorites, toggleFavorite } from '../src/favorites.ts';
const read = (path) =>
  JSON.parse(readFileSync(new URL('../public/data/' + path, import.meta.url), 'utf8'));
const composers = read('master/composers.json');
const works = read('master/works.json');
const concerts = read('concerts/' + read('concerts/latest.json').file);
const index = buildConcertSearchIndex(concerts, works, composers);
function previousSearch({ query, area, mood, date }) {
  const q = query.trim().normalize('NFKC').toLowerCase();
  return concerts.filter(
    (c) =>
      (!area || c.area === area) &&
      (!mood || c.mood === mood) &&
      (!date || c.date >= date) &&
      [
        c.title,
        c.venue,
        ...(c.program || []),
        ...composers.filter((x) => c.composerIds?.includes(x.id)).map((x) => x.name),
        ...works
          .filter((w) => c.workIds.includes(w.id))
          .flatMap((w) => [w.title, composers.find((x) => x.id === w.composerId)?.name || '']),
      ]
        .join(' ')
        .normalize('NFKC')
        .toLowerCase()
        .includes(q),
  );
}
test('indexed search preserves catalog search results and combined filters', () => {
  const queries = [
    '',
    ' ベートーヴェン ',
    'ﾍﾞｰﾄｰｳﾞｪﾝ',
    'ＢＡＣＨ',
    '交響曲',
    'unmatched-query',
    concerts[0].venue,
    concerts[0].title,
  ];
  for (const query of queries)
    for (const filters of [
      { ...EMPTY_FILTERS, query },
      { query, area: concerts[0].area, mood: concerts[0].mood, date: concerts[0].date },
    ]) {
      assert.deepEqual(
        filterConcerts(concerts, index, filters).map((c) => c.id),
        previousSearch(filters).map((c) => c.id),
      );
    }
});
test('search includes program-only and composer-only concerts with missing references', () => {
  const items = [
    {
      id: 'test',
      title: 'Evening',
      venue: 'Hall',
      date: '2026-12-03',
      area: 'Tokyo',
      mood: 'calm',
      price: null,
      workIds: ['missing'],
      composerIds: [composers[0].id, 'missing'],
      program: ['Unique Program'],
    },
  ];
  const lookup = buildConcertSearchIndex(items, works, composers);
  for (const query of ['unique program', composers[0].name])
    assert.equal(filterConcerts(items, lookup, { ...EMPTY_FILTERS, query }).length, 1);
  assert.equal(filterConcerts(items, lookup, { ...EMPTY_FILTERS, date: '2026-12-04' }).length, 0);
});
test('favorites recover from malformed storage and toggle without mutation', () => {
  for (const value of [null, 'invalid', '{}', 'null', '42'])
    assert.deepEqual(parseFavorites(value), []);
  assert.deepEqual(parseFavorites('[1,null,"a","a",{},"b"]'), ['a', 'b']);
  const original = Object.freeze(['a']);
  assert.deepEqual(toggleFavorite(original, 'b'), ['a', 'b']);
  assert.deepEqual(toggleFavorite(original, 'a'), []);
  assert.deepEqual(original, ['a']);
});
test('composer counts deduplicate explicit and work-based associations per concert', () => {
  const items = [
    { composerIds: ['a', 'a'], workIds: ['w1', 'w2', 'missing'] },
    { composerIds: [], workIds: ['w1'] },
  ];
  assert.deepEqual(
    [
      ...composerConcertCounts(items, [
        { id: 'w1', composerId: 'a' },
        { id: 'w2', composerId: 'a' },
      ]),
    ],
    [['a', 2]],
  );
});
test('sorting preserves input and presentation helpers retain existing behavior', () => {
  const input = Object.freeze([
    { id: 'late', date: '2026-12-04' },
    { id: 'early', date: '2026-12-03' },
  ]);
  assert.deepEqual(
    sortConcerts(input).map((c) => c.id),
    ['early', 'late'],
  );
  assert.equal(input[0].id, 'late');
  assert.equal(concertPrice({ price: null }), '料金は公式サイトで確認');
  assert.equal(concertPrice({ price: 0 }), '¥0〜');
  const work = { title: 'A / B', composerId: 'composer' };
  assert.equal(
    decodeURIComponent(spotifyUrl(work, { name: 'Composer' }).split('/search/')[1]),
    'Composer A / B',
  );
});

test('search preserves master order and ignores duplicate or unknown references', () => {
  const people = [
    { id: 'a', name: 'Alpha' },
    { id: 'b', name: 'Beta' },
  ];
  const pieces = [
    { id: 'a', composerId: 'a', title: 'First' },
    { id: 'b', composerId: 'b', title: 'Second' },
  ];
  const items = [
    {
      id: 'test',
      title: 'Title',
      venue: 'Venue',
      date: '2026-12-03',
      area: '',
      mood: '',
      composerIds: ['b', 'missing', 'a', 'a'],
      workIds: ['b', 'missing', 'a', 'a'],
    },
  ];
  const lookup = buildConcertSearchIndex(items, pieces, people);
  assert.equal(lookup.get('test'), 'title venue alpha beta first alpha second beta');
  assert.equal(
    filterConcerts(items, lookup, { ...EMPTY_FILTERS, query: 'Alpha Beta First' }).length,
    1,
  );
});

test('upcoming concerts use the Japanese calendar day including today', () => {
  assert.equal(japanDate(new Date('2026-12-06T14:59:59Z')), '2026-12-06');
  assert.equal(japanDate(new Date('2026-12-06T15:00:00Z')), '2026-12-07');
  assert.equal(japanDate(new Date('2026-12-31T15:00:00Z')), '2027-01-01');
  const items = Object.freeze([
    { id: 'past', date: '2026-12-06' },
    { id: 'today', date: '2026-12-07' },
    { id: 'future', date: '2026-12-08' },
  ]);
  assert.deepEqual(
    upcomingConcerts(items, '2026-12-07').map((c) => c.id),
    ['today', 'future'],
  );
  assert.equal(items.length, 3);
});
