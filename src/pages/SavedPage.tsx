import type { ReactNode } from 'react';
import type { Concert } from '../types';
type Props = {
  go: (r: string) => void;
  cards: (items: Concert[]) => ReactNode;
  concerts: Concert[];
  saved: string[];
};
export function SavedPage({ go, cards, concerts, saved }: Props) {
  const items = concerts.filter((c) => saved.includes(c.id));
  return (
    <>
      <div className="page-intro">
        <small>YOUR COLLECTION</small>
        <h1>お気に入り ({items.length})</h1>
      </div>
      {items.length ? (
        cards(items)
      ) : (
        <div className="empty-state">
          <h2>気になる公演を保存しよう</h2>
          <p>公演のハートを押すと、ここからいつでも確認できます。</p>
          <button onClick={() => go('concerts')}>公演を探す ›</button>
        </div>
      )}
    </>
  );
}
