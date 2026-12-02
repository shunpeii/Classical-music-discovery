import type { Work } from '../types';
import { navigate } from '../hooks/useHashRoute';
export function WorkList({ items }: { items: Work[] }) {
  return (
    <>
      {items.map((work) => (
        <button className="work-row" key={work.id} onClick={() => navigate('work/' + work.id)}>
          <span className="work-thumb">♫</span>
          <strong>{work.title}</strong>
          <span>›</span>
        </button>
      ))}
    </>
  );
}
