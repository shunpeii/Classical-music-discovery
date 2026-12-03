import type { WorkArticle as Article } from '../types';
export function WorkArticle({ article }: { article: Article }) {
  return (
    <article className="work-article">
      <h2>作品を知る</h2>
      <h3>作曲背景</h3>
      <p>{article.background}</p>
      {article.titleOrigin && (
        <>
          <h3>曲名の由来</h3>
          <p>{article.titleOrigin}</p>
        </>
      )}
      {article.movements?.length ? (
        <>
          <h3>楽章・構成</h3>
          <ol>
            {article.movements.map((m) => (
              <li key={m.title}>
                <strong>{m.title}</strong>
                <p>{m.description}</p>
              </li>
            ))}
          </ol>
        </>
      ) : null}
      <h3>聴きどころ</h3>
      <p>{article.listening}</p>
      {article.episode && (
        <>
          <h3>エピソード</h3>
          <p>{article.episode}</p>
        </>
      )}
      {article.sources?.length ? (
        <>
          <h3>参考資料</h3>
          <ul>
            {article.sources.map((s) => (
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
  );
}
