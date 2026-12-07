import { goBack } from '../navigation';
import { Icon } from './Icon';

export function BackButton({ fallback }: { fallback: string }) {
  return (
    <button className="back" aria-label="前の画面に戻る" onClick={() => goBack(fallback)}>
      <Icon name="back" />
    </button>
  );
}
