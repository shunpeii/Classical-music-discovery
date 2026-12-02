import { genre, profiles, relationships } from '../discovery';
import { useState } from 'react';
import { Portrait } from '../components/Portrait';
import type { ReactNode } from 'react';
import type { Composer, Work, Concert } from '../types';
type Props = {
  composer: Composer;
  composers: Composer[];
  setEra: (s: string) => void;
  go: (r: string) => void;
  workRows: (items: Work[]) => ReactNode;
  works: Work[];
  id: string;
  cards: (items: Concert[]) => ReactNode;
  concerts: Concert[];
};
export function ComposerPage({
  composer,
  composers,
  setEra,
  go,
  workRows,
  works,
  id,
  cards,
  concerts,
}: Props) {
  const [tab, setTab] = useState('works');
  const [category, setCategory] = useState('');
  const own = works.filter((w) => w.composerId === id);
  const upcoming = concerts.filter(
    (c) => c.composerIds?.includes(id) || c.workIds.some((w) => own.some((x) => x.id === w)),
  );
  const chronological = [...own].sort(
    (a, b) => (a.compositionYear ?? Infinity) - (b.compositionYear ?? Infinity),
  );
  return (
    <>
      <section className="composer-hero">
        <button
          className="back"
          onClick={() => {
            setEra(composer.eraId);
            go('home');
          }}
        >
          ←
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
          <button className={tab === 'about' ? 'active' : ''} onClick={() => setTab('about')}>
            人物像
          </button>
          <button className={tab === 'works' ? 'active' : ''} onClick={() => setTab('works')}>
            代表的な曲
          </button>
          <button className={tab === 'timeline' ? 'active' : ''} onClick={() => setTab('timeline')}>
            作曲年順
          </button>
          <button className={tab === 'concerts' ? 'active' : ''} onClick={() => setTab('concerts')}>
            公演 ({upcoming.length})
          </button>
        </div>
        {tab === 'about' ? (
          <section>
            <h2>作曲家について</h2>
            <p>{profiles[id] || '人物紹介は準備中です。'}</p>
            <h2>生涯と作品の年表</h2>
            <div className="timeline">
              <p>
                <strong>
                  {composer.birth}年{composer.birthApproximate ? '頃' : ''}
                </strong>{' '}
                誕生
              </p>
              {chronological
                .filter(
                  (w) =>
                    w.compositionYear &&
                    w.compositionYear >= composer.birth &&
                    w.compositionYear <= composer.death &&
                    w.featured !== false,
                )
                .map((w) => (
                  <div key={w.id}>
                    <small>
                      {w.compositionYear}年 · 約{w.compositionYear! - composer.birth}歳
                    </small>
                    {workRows([w])}
                  </div>
                ))}
              <p>
                <strong>{composer.death}年</strong> 死去
              </p>
            </div>
            <small>登録済みの代表作と生没年に基づく年表です。</small>
            <h2>関連作曲家</h2>
            {(relationships[id] || []).map((rel) => {
              const person = composers.find((c) => c.id === rel.id);
              return person ? (
                <button className="work-row" key={rel.id} onClick={() => go('composer/' + rel.id)}>
                  <strong>{person.name}</strong>
                  <small>{rel.label}</small>
                  <span>›</span>
                </button>
              ) : null;
            })}
            <h2>同じ時代の作曲家</h2>
            {composers
              .filter((c) => c.eraId === composer.eraId && c.id !== id)
              .slice(0, 6)
              .map((c) => (
                <button className="work-row" key={c.id} onClick={() => go('composer/' + c.id)}>
                  <strong>{c.name}</strong>
                  <span>›</span>
                </button>
              ))}
          </section>
        ) : tab === 'works' ? (
          <>
            <div className="filters">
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
            </div>
            {workRows(
              own.filter((w) => (category ? genre(w.title) === category : w.featured !== false)),
            )}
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
                {workRows([w])}
              </div>
            ))}
          </div>
        ) : (
          cards(upcoming)
        )}
      </div>
    </>
  );
}
