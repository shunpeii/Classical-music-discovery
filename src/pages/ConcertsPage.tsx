import { Field } from '../components/Field';
import { useMemo, useRef } from 'react';
import { buildConcertSearchIndex, filterConcerts, normalizeSearch } from '../search';
import type { SearchFilters } from '../search';
import { DatedConcertList } from '../components/DatedConcertList';
import { editorialStyle } from '../editorial';
import type { Composer, Work, Concert } from '../types';
type Props = {
  today: string;
  go: (r: string) => void;
  filters: SearchFilters;
  updateFilter: (field: keyof SearchFilters, value: string) => void;
  clearFilters: () => void;
  concerts: Concert[];
  works: Work[];
  composers: Composer[];
};
export function ConcertsPage({
  today,
  go,
  filters,
  updateFilter,
  clearFilters,
  concerts,
  works,
  composers,
}: Props) {
  const { query, area, mood, date } = filters;
  const keywordInput = useRef<HTMLInputElement>(null);
  function resetSearch() {
    clearFilters();
    keywordInput.current?.focus();
  }
  const q = normalizeSearch(query.trim());
  const matches = (value: string) => normalizeSearch(value).includes(q);
  const searchIndex = useMemo(
    () => buildConcertSearchIndex(concerts, works, composers),
    [concerts, works, composers],
  );
  const filtered = filterConcerts(concerts, searchIndex, filters);
  const matchingComposers = q ? composers.filter((c) => matches(c.name)) : [];
  const matchingWorks = q ? works.filter((w) => matches(w.title)) : [];
  const activeFilters = [
    { field: 'query' as const, label: 'キーワード', value: query },
    { field: 'area' as const, label: 'エリア', value: area },
    { field: 'mood' as const, label: '気分', value: mood },
    { field: 'date' as const, label: '開催日以降', value: date },
  ].filter(({ value }) => value !== '');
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
      <section className="search-panel" aria-labelledby="search-panel-title">
        <div className="line">
          <h2 id="search-panel-title">聴きたい公演を見つける</h2>
          <button className="link" onClick={resetSearch} disabled={!activeFilters.length}>
            条件をすべてクリア
          </button>
        </div>
        <p id="search-hint">条件を変えると、公演の検索結果が自動で更新されます。</p>
        <div className="filters" role="search" aria-label="公演の絞り込み">
          <Field label="キーワード">
            <input
              ref={keywordInput}
              type="search"
              aria-describedby="search-hint"
              aria-label="キーワード"
              placeholder="公演・作曲家・楽曲・会場"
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
        </div>
        {activeFilters.length > 0 && (
          <ul className="filter-chips" aria-label="適用中の検索条件">
            {activeFilters.map(({ field, label, value }) => (
              <li key={field}>
                <button
                  aria-label={`${label}「${value}」の条件を解除`}
                  onClick={() => {
                    updateFilter(field, '');
                    document
                      .querySelector<HTMLInputElement | HTMLSelectElement>(
                        `.filters [aria-label="${label}"]`,
                      )
                      ?.focus();
                  }}
                >
                  {label}: {value} <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="concert-results-title">
        <div className="line results-heading">
          <h2 id="concert-results-title">公演の検索結果</h2>
          <p role="status" aria-atomic="true">
            公演 <strong>{filtered.length}</strong>件 · 開催日順
          </p>
        </div>
        {filtered.length ? (
          <DatedConcertList items={filtered} today={today} />
        ) : (
          <div className="empty-state">
            <h3>
              {activeFilters.length
                ? '条件に合う公演が見つかりませんでした'
                : '現在、掲載中の公演はありません'}
            </h3>
            <p>
              {activeFilters.length
                ? 'キーワードを短くするか、エリア・気分・日付の条件を減らしてお試しください。'
                : '音楽史や作曲家から、次に聴きたい音楽を探してみませんか。'}
            </p>
            {activeFilters.length > 0 && (
              <button onClick={resetSearch}>条件をクリアして探し直す</button>
            )}
            <button onClick={() => go('history')}>音楽史から探す</button>
          </div>
        )}
      </section>
      {q && (matchingComposers.length > 0 || matchingWorks.length > 0) && (
        <section className="search-results">
          <h2>キーワードに関連する音楽</h2>
          <p>作曲家・楽曲はキーワードのみで検索しています。各一覧は最大12件表示です。</p>
          {matchingComposers.length > 0 && <h3>作曲家 · {matchingComposers.length}件</h3>}
          {matchingComposers.slice(0, 12).map((c) => (
            <button key={c.id} onClick={() => go('composer/' + c.id)}>
              {c.name} ›
            </button>
          ))}
          {matchingWorks.length > 0 && <h3>楽曲 · {matchingWorks.length}件</h3>}
          {matchingWorks.slice(0, 12).map((w) => (
            <button key={w.id} onClick={() => go('work/' + w.id)}>
              {w.title} ›
            </button>
          ))}
        </section>
      )}
    </>
  );
}
