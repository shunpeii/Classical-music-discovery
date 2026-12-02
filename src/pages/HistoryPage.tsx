import { editorialStyle } from '../editorial';
import { Portrait } from '../components/Portrait';
import type { Era, Composer, Work } from '../types';
type Props = {
  eras: Era[];
  era: string;
  setEra: (s: string) => void;
  selected: Era;
  composers: Composer[];
  works?: Work[];
  go: (r: string) => void;
};
export function HistoryPage({ eras, era, setEra, selected, composers, works = [], go }: Props) {
  const picks: Record<string, string[]> = {
    medieval: ['machaut-1'],
    renaissance: ['dufay-1'],
    baroque: ['bach-1', 'vivaldi-1'],
    classical: ['mozart-1', 'beethoven-2'],
    romantic: ['chopin-1', 'berlioz-1'],
    modern: ['stravinsky-1', 'holst-1'],
  };
  const examples = (picks[selected.id] || []).flatMap((id) => works.filter((w) => w.id === id));
  return (
    <>
      <div className="page-intro editorial-hero" style={editorialStyle('history')}>
        <small>EXPLORE THE WORLD OF MUSIC</small>
        <h1>音楽の歴史を、旅する。</h1>
      </div>
      <div className="eras">
        {eras.map((e) => (
          <button className={era === e.id ? 'active' : ''} key={e.id} onClick={() => setEra(e.id)}>
            {e.name}
            <small>{e.years}</small>
          </button>
        ))}
      </div>
      <section className="eraHero editorial-hero" style={editorialStyle(selected.id)}>
        <small>{selected.years}</small>
        <h2>{selected.name}</h2>
        <p>{selected.description}</p>
      </section>
      <section className="context">
        <h2>歴史的背景</h2>
        <h3>{selected.headline || selected.contextTitle}</h3>
        <p>{selected.story || selected.context}</p>
        <div className="timeline">
          {selected.timeline?.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <h2>音楽の特徴</h2>
        <p>{selected.sound}</p>
        <aside className="listen-note">{selected.listen}</aside>
        {selected.sources?.length && (
          <p className="history-sources">
            参考資料：
            {selected.sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
            ))}
          </p>
        )}
      </section>
      {examples.length > 0 && (
        <section className="history-examples">
          <h2>この時代を聴く</h2>
          <p>代表作品の解説から、音楽の特徴を体験しよう。</p>
          {examples.map((w) => (
            <button className="work-row" key={w.id} onClick={() => go('work/' + w.id)}>
              <span className="work-thumb">♫</span>
              <strong>
                {composers.find((c) => c.id === w.composerId)?.name} · {w.title}
              </strong>
              <span>›</span>
            </button>
          ))}
        </section>
      )}
      <h2>この時代の音楽家</h2>
      <div className="people">
        {composers
          .filter((c) => c.eraId === era)
          .map((c) => (
            <button key={c.id} onClick={() => go('composer/' + c.id)}>
              <Portrait composer={c} />
              <strong>{c.name}</strong>
              <small>
                {c.birth}
                {c.birthApproximate ? '頃' : ''}–{c.death}
              </small>
            </button>
          ))}
      </div>
    </>
  );
}
