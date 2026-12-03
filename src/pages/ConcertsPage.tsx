import { Field } from '../components/Field';
import { useMemo } from 'react';
import { buildConcertSearchIndex, filterConcerts, normalizeSearch } from '../search';
import type { SearchFilters } from '../search';
import { ConcertList } from '../components/ConcertList';
import { editorialStyle } from '../editorial';
import type { Composer, Work, Concert } from '../types';
type Props = {
  go: (r: string) => void;
  filters: SearchFilters;
  updateFilter: (field: keyof SearchFilters, value: string) => void;
  clearFilters: () => void;
  concerts: Concert[];
  works: Work[];
  composers: Composer[];
};
export function ConcertsPage({
  go,
  filters,
  updateFilter,
  clearFilters,
  concerts,
  works,
  composers,
}: Props) {
  const { query, area, mood, date } = filters;
  const q = normalizeSearch(query.trim());
  const matches = (value: string) => normalizeSearch(value).includes(q);
  const searchIndex = useMemo(
    () => buildConcertSearchIndex(concerts, works, composers),
    [concerts, works, composers],
  );
  const filtered = filterConcerts(concerts, searchIndex, filters);
  return (
    <>
      <section
        className="page-intro editorial-hero concert-intro"
        style={editorialStyle('concert')}
      >
        <small>FIND YOUR NEXT CONCERT</small>
        <h1>音楽・公演を探す</h1>
        <p className="image-caption">共通イメージ画像（実際の公演写真ではありません）</p>
      </section>
      <div className="filters">
        <Field label="キーワード">
          <input
            aria-label="キーワード"
            placeholder="公演・作曲家・楽曲"
            value={query}
            onChange={(e) => updateFilter('query', e.target.value)}
          />
        </Field>
        <Field label="エリア">
          <select
            aria-label="エリア"
            value={area}
            onChange={(e) => updateFilter('area', e.target.value)}
          >
            <option value="">全エリア</option>
            {[...new Set(concerts.map((c) => c.area))].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </Field>
        <Field label="気分">
          <select
            aria-label="気分"
            value={mood}
            onChange={(e) => updateFilter('mood', e.target.value)}
          >
            <option value="">すべての気分</option>
            {[...new Set(concerts.map((c) => c.mood).filter(Boolean))].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="開催日以降">
          <input
            aria-label="開催日以降"
            type="date"
            value={date}
            onChange={(e) => updateFilter('date', e.target.value)}
          />
        </Field>
        <button onClick={clearFilters}>クリア</button>
      </div>
      {q && (
        <section className="search-results">
          <h2>作曲家</h2>
          {composers
            .filter((c) => matches(c.name))
            .slice(0, 12)
            .map((c) => (
              <button key={c.id} onClick={() => go('composer/' + c.id)}>
                {c.name} ›
              </button>
            ))}
          <h2>楽曲</h2>
          {works
            .filter((w) => matches(w.title))
            .slice(0, 12)
            .map((w) => (
              <button key={w.id} onClick={() => go('work/' + w.id)}>
                {w.title} ›
              </button>
            ))}
        </section>
      )}
      <h2>公演 {filtered.length}件</h2>
      <ConcertList items={filtered} />
    </>
  );
}
