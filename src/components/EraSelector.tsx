import type { Era } from '../types';
export function EraSelector({
  eras,
  value,
  onChange,
}: {
  eras: Era[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="eras">
      {eras.map((era) => (
        <button
          key={era.id}
          className={value === era.id ? 'active' : ''}
          aria-pressed={value === era.id}
          onClick={() => onChange(era.id)}
        >
          {era.name}
          <small>{era.years}</small>
        </button>
      ))}
    </div>
  );
}
