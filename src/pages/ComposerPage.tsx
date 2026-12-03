import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { ComposerBiography } from '../components/ComposerBiography';
import { WorkList } from '../components/WorkList';
import { ConcertList } from '../components/ConcertList';
import { genre } from '../discovery';
import { useState } from 'react';
import { Portrait } from '../components/Portrait';
import type { Composer, Work, Concert } from '../types';
type Props = {
  composer: Composer;
  composers: Composer[];
  setEra: (s: string) => void;
  go: (r: string) => void;
  works: Work[];
  concerts: Concert[];
};
export function ComposerPage({ composer, composers, setEra, go, works, concerts }: Props) {
  const id = composer.id;
  const [tab, setTab] = useState<'about' | 'works' | 'timeline' | 'concerts'>('works');
  const [category, setCategory] = useState('');
  const own = works.filter((w) => w.composerId === id);
  const ownIds = new Set(own.map((work) => work.id));
  const upcoming = concerts.filter(
    (c) => c.composerIds?.includes(id) || c.workIds.some((workId) => ownIds.has(workId)),
  );
  const chronological = [...own].sort(
    (a, b) => (a.compositionYear ?? Infinity) - (b.compositionYear ?? Infinity),
  );
  return (
    <>
      <section className="composer-hero">
        <button
          className="back"
          aria-label="ホームに戻る"
          onClick={() => {
            setEra(composer.eraId);
            go('home');
          }}
        >
          <Icon name="back" />
        </button>
        <Portrait key={composer.id} composer={composer} detail />
        <div>
          <h1>{composer.name}</h1>
          <p>
            ({composer.birth}
            {composer.birthApproximate ? '頃' : ''}–{composer.death})
          </p>
          <button className="hero-action" onClick={() => setTab('concerts')}>
            {upcoming.length}件の公演 ›
          </button>
        </div>
      </section>
      <div className="detail-body">
        <div className="tabs">
          <button
            aria-pressed={tab === 'about'}
            className={tab === 'about' ? 'active' : ''}
            onClick={() => setTab('about')}
          >
            人物像
          </button>
          <button
            aria-pressed={tab === 'works'}
            className={tab === 'works' ? 'active' : ''}
            onClick={() => setTab('works')}
          >
            代表的な曲
          </button>
          <button
            aria-pressed={tab === 'timeline'}
            className={tab === 'timeline' ? 'active' : ''}
            onClick={() => setTab('timeline')}
          >
            作曲年順
          </button>
          <button
            aria-pressed={tab === 'concerts'}
            className={tab === 'concerts' ? 'active' : ''}
            onClick={() => setTab('concerts')}
          >
            公演 ({upcoming.length})
          </button>
        </div>
        {tab === 'about' ? (
          <ComposerBiography
            composer={composer}
            composers={composers}
            chronological={chronological}
          />
        ) : tab === 'works' ? (
          <>
            <div className="filters">
              <Field label="楽曲ジャンル">
                <select
                  aria-label="楽曲ジャンル"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">すべてのジャンル</option>
                  {[...new Set(own.map((w) => genre(w.title)))].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </Field>
            </div>
            <WorkList
              items={own.filter((w) =>
                category ? genre(w.title) === category : w.featured !== false,
              )}
            />
          </>
        ) : tab === 'timeline' ? (
          <div className="work-timeline">
            <p>登録済み作品を完成年の古い順に表示（年齢は概算）</p>
            {chronological.map((w) => (
              <div className="timeline-work" key={w.id}>
                <div className="year-label">
                  <strong>
                    {w.compositionPeriod ??
                      (w.compositionYear ? `${w.compositionYear}年` : '作曲年不詳')}
                  </strong>
                  {w.compositionYear && <small>約{w.compositionYear - composer.birth}歳</small>}
                </div>
                <WorkList items={[w]} />
              </div>
            ))}
          </div>
        ) : (
          <ConcertList items={upcoming} />
        )}
      </div>
    </>
  );
}
