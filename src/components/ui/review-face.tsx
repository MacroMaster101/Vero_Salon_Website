'use client';
import { useEffect, useRef, useState } from 'react';
import { DrawnFace } from '@/components/ui/drawn-face';
import { dicebearUrl } from '@/lib/avatar';
import { FORM_FACE } from '@/lib/review-face';

/** A reviewer's round picture: their profile picture, else a drawn person. Decorative: the name is beside it. */
export function ReviewFace({ photo, face, size = 36 }: { photo: string; face: string; size?: number }) {
  const [failed, setFailed] = useState('');
  const ref = useRef<HTMLImageElement>(null);
  const drawn = FORM_FACE.test(face);
  const src = photo || (drawn ? '' : dicebearUrl(face)); // a face picked on the profile page
  // a server-rendered picture can fail before React listens for it
  useEffect(() => {
    const img = ref.current;
    if (src && img?.complete && img.naturalWidth === 0 && img.getAttribute('src') === src) setFailed(src);
  }, [src]);
  return (
    <span className="rface" style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }} aria-hidden="true">
      {src && failed !== src
        // eslint-disable-next-line @next/next/no-img-element -- small DiceBear, Google or profile pictures, nothing to resize
        ? <img ref={ref} src={src} alt="" width={size} height={size} loading="lazy" draggable={false} referrerPolicy="no-referrer" onError={() => setFailed(src)} />
        : <DrawnFace seed={drawn ? face : `n-${face}`} />}
    </span>
  );
}
