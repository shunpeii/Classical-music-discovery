import { editorialStyle } from '../editorial';
import type { ReactNode } from 'react';
import type { Work, Concert } from '../types';
type Props = {
  concert: Concert;
  spotify: (w: Work) => string;
  go: (r: string) => void;
  price: (c: Concert) => string;
  toggle: (id: string) => void;
  id: string;
  saved: string[];
  workRows: (items: Work[]) => ReactNode;
  works: Work[];
};
export function ConcertPage({
  concert,
  spotify,
  go,
  price,
  toggle,
  id,
  saved,
  workRows,
  works,
}: Props) {
  return (
    <>
      <section className="concert-hero editorial-hero" style={editorialStyle('concert')}>
        <button className="back" onClick={() => go('concerts')}>
          ←
        </button>
        <button className="save-top" aria-label="お気に入り" onClick={() => toggle(id)}>
          {saved.includes(id) ? '♥' : '♡'}
        </button>
        <span>LIVE CLASSICAL</span>
        <h1>{concert.title}</h1>
        <div className="metadata">
          <p>
            ▣　{concert.date} {concert.time}
          </p>
          <p>⌖　{concert.venue}</p>
          <p>◇　{price(concert)}</p>
        </div>
        <p className="image-caption">共通イメージ画像（実際の公演写真ではありません）</p>
      </section>
      <div className="detail-body">
        <small className="tag">コンサート</small>
        <h2>プログラム</h2>
        {concert.program?.length ? (
          <ul className="program-list">
            {concert.program.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        ) : (
          <p>演奏曲目は公式情報をご確認ください。</p>
        )}
        <h2>公演前に予習する</h2>
        {works
          .filter((w) => concert.workIds.includes(w.id))
          .map((w) => (
            <article className="prep-card" key={w.id}>
              <button className="link heading" onClick={() => go('work/' + w.id)}>
                {w.title} ›
              </button>
              {w.guide && <p>{w.guide}</p>}
              <a href={spotify(w)} target="_blank" rel="noreferrer">
                ▶ Spotifyで聴く
              </a>
            </article>
          ))}
        <h2>関連する楽曲</h2>
        {workRows(works.filter((w) => concert.workIds.includes(w.id)))}
        {(concert.ticketUrl || concert.sourceUrl) && (
          <a
            className="ticket-button"
            href={concert.ticketUrl || concert.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            公式公演情報・チケット ↗
          </a>
        )}
      </div>
    </>
  );
}
