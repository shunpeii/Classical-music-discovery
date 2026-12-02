import { editorialStyle } from '../editorial';
import { genre } from '../discovery';
import type { ReactNode } from 'react';
import type { Work, Concert, Composer } from '../types';
type Props = {
  work: Work;
  composer?: Composer;
  go: (r: string) => void;
  spotify: (w: Work) => string;
  cards: (items: Concert[]) => ReactNode;
  concerts: Concert[];
  id: string;
};
export function WorkPage({ work, composer, go, spotify, cards, concerts, id }: Props) {
  return (
    <>
      <section className="work-hero editorial-hero" style={editorialStyle('work')}>
        <button className="back" onClick={() => go('composer/' + work.composerId)}>
          ←
        </button>
        <span className="music-mark">♫</span>
        <h1>{work.title}</h1>
        <button className="hero-action" onClick={() => go('composer/' + work.composerId)}>
          {composer?.name || '作曲家'} ›
        </button>
        {(work.compositionPeriod || work.compositionYear) && (
          <p className="tag">{work.compositionPeriod || work.compositionYear + '年'}</p>
        )}
      </section>
      <div className="detail-body">
        <small className="tag">{genre(work.title)}</small>
        {composer && work.compositionYear && (
          <p>作曲時の年齢：約{work.compositionYear - composer.birth}歳</p>
        )}
        {work.article ? (
          <article className="work-article">
            <h2>作品を知る</h2>
            <h3>作曲背景</h3>
            <p>{work.article.background}</p>
            {work.article.titleOrigin && (
              <>
                <h3>曲名の由来</h3>
                <p>{work.article.titleOrigin}</p>
              </>
            )}
            {work.article.movements?.length ? (
              <>
                <h3>楽章・構成</h3>
                <ol>
                  {work.article.movements.map((m) => (
                    <li key={m.title}>
                      <strong>{m.title}</strong>
                      <p>{m.description}</p>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            <h3>聴きどころ</h3>
            <p>{work.article.listening}</p>
            {work.article.episode && (
              <>
                <h3>エピソード</h3>
                <p>{work.article.episode}</p>
              </>
            )}
            {work.article.sources?.length ? (
              <>
                <h3>参考資料</h3>
                <ul>
                  {work.article.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.title} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <small>出典確認・参考資料の追加は準備中です。</small>
            )}
          </article>
        ) : (
          <>
            <h2>聴きどころ</h2>
            <p>{work.guide || '解説は準備中です。'}</p>
            <small>詳細解説は準備中です。</small>
          </>
        )}
        <a className="listen-button" href={spotify(work)} target="_blank" rel="noreferrer">
          ▶ Spotifyでこの曲を聴く
        </a>
        <h2>この曲が聴けるコンサート</h2>
        <p>{concerts.filter((c) => c.workIds.includes(id)).length}件の公演</p>
        {cards(concerts.filter((c) => c.workIds.includes(id)))}
      </div>
    </>
  );
}
