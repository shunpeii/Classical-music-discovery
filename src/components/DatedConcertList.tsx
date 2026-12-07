import type { Concert } from '../types';
import { upcomingConcerts } from '../catalog';
import { ConcertList } from './ConcertList';

/** Keep past entries accessible without mixing them into upcoming concerts. */
export function DatedConcertList({ items, today }: { items: Concert[]; today: string }) {
  const upcoming = upcomingConcerts(items, today);
  const past = items.filter((concert) => concert.date < today);
  return (
    <>
      <h3>今日以降の公演 · {upcoming.length}件</h3>
      <ConcertList items={upcoming} />
      {past.length > 0 && (
        <section className="past-concerts" aria-label="過去の日付の公演">
          <h3>過去の日付の公演 · {past.length}件</h3>
          <p>日本時間の今日より前の公演です。開催状況は公式サイトをご確認ください。</p>
          <ConcertList items={past} />
        </section>
      )}
    </>
  );
}
