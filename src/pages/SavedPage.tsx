import { useFavorites } from '../components/FavoritesProvider';
import { DatedConcertList } from '../components/DatedConcertList';
import type { Concert } from '../types';
type Props = {
  today: string;
  go: (r: string) => void;
  concerts: Concert[];
};
export function SavedPage({ go, concerts, today }: Props) {
  const { saved } = useFavorites();
  const items = concerts.filter((c) => saved.includes(c.id));
  return (
    <>
      <div className="page-intro">
        <small>YOUR COLLECTION</small>
        <h1>お気に入り ({items.length})</h1>
      </div>
      {items.length ? (
        <DatedConcertList items={items} today={today} />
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
