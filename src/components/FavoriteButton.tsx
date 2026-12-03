import { useFavorites } from './FavoritesProvider';
import { Icon } from './Icon';
export function FavoriteButton({ id, className = 'favorite' }: { id: string; className?: string }) {
  const { saved, toggle } = useFavorites();
  const active = saved.includes(id);
  return (
    <button
      type="button"
      className={className}
      aria-label="お気に入り"
      aria-pressed={active}
      onClick={() => toggle(id)}
    >
      <Icon name="heart" filled={active} />
    </button>
  );
}
