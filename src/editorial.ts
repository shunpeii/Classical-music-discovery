import { assetUrl } from './assets';
import type { CSSProperties } from 'react';

const positions: Record<string, string> = {
  home: '65% 50%',
  history: '50% 55%',
  work: '65% 55%',
  concert: '75% 45%',
  medieval: '70% 50%',
  renaissance: '70% 55%',
  baroque: '75% 55%',
  classical: '45% 55%',
  romantic: '70% 45%',
  modern: '50% 50%',
};

export function editorialImage(id: string) {
  const key = Object.hasOwn(positions, id) ? id : 'history';
  return {
    src: assetUrl(`images/editorial/${key}.webp`),
    position: positions[key],
  };
}

export function editorialStyle(id: string): CSSProperties {
  const image = editorialImage(id);
  return {
    '--editorial-image': `url("${image.src}")`,
    '--editorial-position': image.position,
  } as CSSProperties;
}
