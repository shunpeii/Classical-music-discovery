import type { Concert } from '../types';
import { concertPrice, sortConcerts } from '../catalog';
import { FavoriteButton } from './FavoriteButton';
import { navigate } from '../hooks/useHashRoute';
export function ConcertList({ items }: { items: Concert[] }) {
  if (!items.length) return <p>該当する公演はありません。</p>;
  return (
    <div className="concert-list">
      {sortConcerts(items).map((concert) => (
        <article key={concert.id}>
          <button className="date-tile" onClick={() => navigate('concert/' + concert.id)}>
            {Number(concert.date.slice(5, 7))}/{Number(concert.date.slice(8, 10))}
          </button>
          <div className="concert-info">
            <button className="link heading" onClick={() => navigate('concert/' + concert.id)}>
              {concert.title}
            </button>
            <p>
              ⌖ {concert.venue}
              {concert.time ? ' · ' + concert.time : ''}
            </p>
            <strong>{concertPrice(concert)}</strong>
          </div>
          <FavoriteButton id={concert.id} />
        </article>
      ))}
    </div>
  );
}
