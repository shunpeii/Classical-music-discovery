import { useState } from 'react';
import { editorialImage } from '../editorial';
export function EditorialImage({ id }: { id: string }) {
  const { src, position } = editorialImage(id);
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      style={{ objectPosition: position, visibility: failedSrc === src ? 'hidden' : undefined }}
      onError={() => setFailedSrc(src)}
    />
  );
}
