import { useMemo } from 'react';
import { composerConcertCounts, sortConcerts } from '../catalog';
import { EditorialImage } from '../components/EditorialImage';
import { EraSelector } from '../components/EraSelector';
import { editorialStyle } from '../editorial';
import type { Era, Composer, Concert, Work } from '../types';
import { Portrait } from '../components/Portrait';
type Props = {
  eras: Era[];
  composers: Composer[];
  concerts: Concert[];
  works: Work[];
  era: string;
  setEra: (s: string) => void;
  go: (r: string) => void;
  query: string;
  setQuery: (s: string) => void;
};
export function HomePage({
  eras,
  composers,
  concerts,
  works,
  era,
  setEra,
  go,
  query,
  setQuery,
}: Props) {
  const counts = useMemo(() => composerConcertCounts(concerts, works), [concerts, works]);
  return (
    <>
      <section className="welcome editorial-hero" style={editorialStyle('home')}>
        <h1>
          クラシック音楽の
          <br />
          世界へ、はじめの一歩
        </h1>
        <p>
          作曲家、楽曲、音楽史、公演情報。
          <br />
          知ることから、聴く楽しみへ。
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go('concerts');
          }}
        >
          <label className="search-label" htmlFor="home-search">
            公演検索
          </label>
          <div className="search-control">
            <input
              id="home-search"
              aria-label="公演検索"
              placeholder="作曲家・曲・会場で探す"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit">検索</button>
          </div>
        </form>
      </section>
      <div className="home-shortcuts">
        <button onClick={() => go('concerts')}>
          公演を探す <span>›</span>
        </button>
        <button onClick={() => go('history')}>
          音楽史を知る <span>›</span>
        </button>
      </div>
      <section className="history-preview">
        <div className="line">
          <h2>音楽史を旅する</h2>
          <button className="link history-link" onClick={() => go('history')}>
            詳しく見る ›
          </button>
        </div>
        <div className="era-gallery">
          {eras.map((e) => (
            <button
              key={e.id}
              onClick={() => {
                setEra(e.id);
                go('history');
              }}
            >
              <EditorialImage id={e.id} />
              <strong>{e.name}</strong>
              <small>{e.years}</small>
            </button>
          ))}
        </div>
      </section>
      <section className="browse">
        <h2>時代から探す</h2>
        <EraSelector eras={eras} value={era} onChange={setEra} />
        <h2>この時代の有名な作曲家</h2>
        <div className="composer-grid">
          {composers
            .filter((c) => c.eraId === era)
            .map((c, i) => (
              <button key={c.id} onClick={() => go('composer/' + c.id)}>
                <Portrait composer={c} priority={i < 6} />
                <strong>{c.name}</strong>
                <small className="composer-count">{counts.get(c.id) || 0}件の公演</small>
              </button>
            ))}
        </div>
        <button className="link history-link" onClick={() => go('history')}>
          この時代の歴史を知る ›
        </button>
      </section>
      <section className="home-upcoming">
        <div className="line">
          <h2>まもなく開催</h2>
          <button className="link history-link" onClick={() => go('concerts')}>
            すべて見る ›
          </button>
        </div>
        {!concerts.length && <p>現在、今日以降の公演情報はありません。</p>}
        {sortConcerts(concerts)
          .slice(0, 4)
          .map((c) => (
            <button className="upcoming-row" key={c.id} onClick={() => go('concert/' + c.id)}>
              <span className="date-tile">{c.date.slice(5).replace('-', '/')}</span>
              <span>
                <strong>{c.title}</strong>
                <small>{c.venue}</small>
              </span>
              <span>›</span>
            </button>
          ))}
      </section>
    </>
  );
}
