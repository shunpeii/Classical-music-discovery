import { Icon } from '../components/Icon';
import { spotifyUrl, concertPrice } from '../catalog';
import { FavoriteButton } from '../components/FavoriteButton';
import { WorkList } from '../components/WorkList';
import { editorialStyle } from '../editorial';
import type { Work, Concert, Composer } from '../types';
type Props = {
  concert: Concert;
  composers: Composer[];
  go: (r: string) => void;
  works: Work[];
};
export function ConcertPage({ concert, composers, go, works }: Props) {
  const relatedWorks = works.filter((work) => concert.workIds.includes(work.id));
  return (
    <>
      <section className="concert-hero editorial-hero" style={editorialStyle('concert')}>
        <button className="back" aria-label="公演検索に戻る" onClick={() => go('concerts')}>
          <Icon name="back" />
        </button>
        <FavoriteButton id={concert.id} className="save-top" />
        <span>LIVE CLASSICAL</span>
        <h1>{concert.title}</h1>
        <div className="metadata">
          <p>
            ▣　{concert.date} {concert.time}
          </p>
          <p>⌖　{concert.venue}</p>
          <p>◇　{concertPrice(concert)}</p>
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
        {relatedWorks.map((w) => (
          <article className="prep-card" key={w.id}>
            <button className="link heading" onClick={() => go('work/' + w.id)}>
              {w.title} ›
            </button>
            {w.guide && <p>{w.guide}</p>}
            <a
              href={spotifyUrl(
                w,
                composers.find((composer) => composer.id === w.composerId),
              )}
              target="_blank"
              rel="noreferrer"
            >
              ▶ Spotifyで聴く
            </a>
          </article>
        ))}
        <h2>関連する楽曲</h2>
        <WorkList items={relatedWorks} />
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
