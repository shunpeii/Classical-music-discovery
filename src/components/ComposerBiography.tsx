import { profiles, relationships } from '../discovery';
import type { Composer, Work } from '../types';
import { WorkList } from './WorkList';
import { navigate as go } from '../hooks/useHashRoute';
export function ComposerBiography({
  composer,
  composers,
  chronological,
}: {
  composer: Composer;
  composers: Composer[];
  chronological: Work[];
}) {
  const id = composer.id;
  return (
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
              <WorkList items={[w]} />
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
  );
}
