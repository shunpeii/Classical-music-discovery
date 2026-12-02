import { editorialStyle } from '../editorial';
import type { ReactNode } from 'react';
import type { Composer, Work, Concert } from '../types';
type Props = {
  go: (r: string) => void;
  query: string;
  setQuery: (s: string) => void;
  area: string;
  setArea: (s: string) => void;
  mood: string;
  setMood: (s: string) => void;
  date: string;
  setDate: (s: string) => void;
  concerts: Concert[];
  cards: (items: Concert[]) => ReactNode;
  works: Work[];
  composers: Composer[];
};
export function ConcertsPage({
  go,
  query,
  setQuery,
  area,
  setArea,
  mood,
  setMood,
  date,
  setDate,
  concerts,
  cards,
  works,
  composers,
}: Props) {
  const q = query.trim().normalize('NFKC').toLowerCase();
  const matches = (s: string) => s.normalize('NFKC').toLowerCase().includes(q);
  const filtered = concerts.filter(
    (c) =>
      (!area || c.area === area) &&
      (!mood || c.mood === mood) &&
      (!date || c.date >= date) &&
      matches(
        [
          c.title,
          c.venue,
          ...(c.program || []),
          ...composers.filter((x) => c.composerIds?.includes(x.id)).map((x) => x.name),
          ...works
            .filter((w) => c.workIds.includes(w.id))
            .flatMap((w) => [w.title, composers.find((x) => x.id === w.composerId)?.name || '']),
        ].join(' '),
      ),
  );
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
        <input
          aria-label="キーワード"
          placeholder="公演・作曲家・楽曲"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="エリア" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">全エリア</option>
          {[...new Set(concerts.map((c) => c.area))].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select aria-label="気分" value={mood} onChange={(e) => setMood(e.target.value)}>
          <option value="">すべての気分</option>
          {[...new Set(concerts.map((c) => c.mood).filter(Boolean))].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <input
          aria-label="開催日以降"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button
          onClick={() => {
            setQuery('');
            setArea('');
            setMood('');
            setDate('');
          }}
        >
          クリア
        </button>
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
      {cards(filtered)}
    </>
  );
}
