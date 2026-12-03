/// <reference types="vite/client" />
import { assetUrl } from './assets';
import type { Data, Era, Composer, Work, Concert } from './types';
export async function load<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(assetUrl('data/' + path), { cache: 'no-cache', signal });
  if (!response.ok) throw new Error('Failed to load ' + path + ': ' + response.status);
  return response.json();
}
export async function loadCatalog(signal: AbortSignal): Promise<Data> {
  const [eras, composers, works, snapshot] = await Promise.all([
    load<Era[]>('master/eras.json', signal),
    load<Composer[]>('master/composers.json', signal),
    load<Work[]>('master/works.json', signal),
    load<{ file: string; sample: boolean }>('concerts/latest.json', signal).then(
      async (latest) => ({
        concerts: await load<Concert[]>('concerts/' + latest.file, signal),
        sample: latest.sample,
      }),
    ),
  ]);
  if (!eras.length) throw new Error('The catalog must contain at least one era');
  return { eras, composers, works, ...snapshot };
}
