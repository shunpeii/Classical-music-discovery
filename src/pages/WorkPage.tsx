import { Icon } from '../components/Icon';
import { WorkArticle } from '../components/WorkArticle';
import { spotifyUrl } from '../catalog';
import { ConcertList } from '../components/ConcertList';
import { editorialStyle } from '../editorial';
import { genre } from '../discovery';
import type { Work, Concert, Composer } from '../types';
type Props = {
  work: Work;
  composer?: Composer;
  go: (r: string) => void;
  concerts: Concert[];
};
export function WorkPage({ work, composer, go, concerts }: Props) {
  const relatedConcerts = concerts.filter((concert) => concert.workIds.includes(work.id));
  return (
    <>
      <section className="work-hero editorial-hero" style={editorialStyle('work')}>
        <button
          className="back"
          aria-label="作曲家に戻る"
          onClick={() => go('composer/' + work.composerId)}
        >
          <Icon name="back" />
        </button>
        <span className="music-mark">
          <Icon name="music" />
        </span>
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
          <WorkArticle article={work.article} />
        ) : (
          <>
            <h2>聴きどころ</h2>
            <p>{work.guide || '解説は準備中です。'}</p>
            <small>詳細解説は準備中です。</small>
          </>
        )}
        <a
          className="listen-button"
          href={spotifyUrl(work, composer)}
          target="_blank"
          rel="noreferrer"
        >
          ▶ Spotifyでこの曲を聴く
        </a>
        <h2>この曲が聴けるコンサート</h2>
        <p>{relatedConcerts.length}件の公演</p>
        <ConcertList items={relatedConcerts} />
      </div>
    </>
  );
}
