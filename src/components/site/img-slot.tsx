'use client';

import { useState } from 'react';
import Image from 'next/image';

export function getFallbackImage(src: string | null | undefined, alt: string): string | null {
  if (src && src.trim() !== '') {
    return src;
  }

  const name = alt.toLowerCase();

  // 1. Stylist Avatars
  if (name.includes('ruwan')) return '/images/stylists/ruwan-v2.webp';
  if (name.includes('sanduni')) return '/images/stylists/sanduni-v2.webp';
  if (name.includes('tharindu')) return '/images/stylists/tharindu-v2.webp';
  if (name.includes('nadeesha')) return '/images/stylists/nadeesha-v2.webp';

  // 2. Lookbook / Gallery
  if (name.includes('ladies colour') || name.includes('balayage')) return '/images/pages/look-colour.webp';
  if (name.includes('gents fade') || name.includes('gents cut')) return '/images/pages/look-fade.webp';
  if (name.includes('bridal')) return '/images/pages/look-bridal.webp';
  if (name.includes('treatment') || name.includes('spa') || name.includes('hair treatment')) return '/images/pages/look-treatment.webp';
  if (name.includes('beard') || name.includes('gents style')) return '/images/pages/look-beard.webp';
  if (name.includes('facial') || name.includes('glow') || name.includes('clean-up')) return '/images/pages/look-glow.webp';

  // 3. How It Works Steps
  if (name.includes('booking') || name.includes('book your slot')) return '/images/visit/book-w.webp';
  if (name.includes('consultation')) return '/images/how/consultation.webp';
  if (name.includes('wash') || name.includes('prep')) return '/images/visit/relax-w.webp';
  if (name.includes('cut') || name.includes('colour') || name.includes('magic')) return '/images/visit/free-w.webp';
  if (name.includes('reveal') || name.includes('style & finish') || name.includes('glow out')) return '/images/visit/finish-w.webp';

  // 4. Other site elements
  if (name.includes('interior') || name.includes('salon')) return '/images/visit/interior.webp';
  if (name.includes('map') || name.includes('find us')) return '/images/visit/interior.webp';

  return null;
}

export function ImgSlot({ src, alt, className, priority = false, eager = false, unoptimized = false, sizes = '(max-width: 980px) 100vw, 33vw' }: { src?: string | null; alt: string; className?: string; priority?: boolean; /** just under the first screen: fetched at once, but not ahead of the hero */ eager?: boolean; unoptimized?: boolean; sizes?: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const imageSrc = getFallbackImage(src, alt);

  if (!imageSrc) {
    return (
      <div className={`img-slot img-slot--empty ${className ?? ''}`} role="img" aria-label={alt}>
        <span>{alt}</span>
      </div>
    );
  }

  // Priority images are the LCP candidate — they must paint immediately, so we
  // skip the opacity-0 fade-in + skeleton (those hide the image until client JS
  // runs, which defeats eager loading and trips Next's LCP warning).
  const reveal = priority || isLoaded;

  return (
    <div className={`img-slot ${className ?? ''}`} style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {/* Skeleton / Blur Loading Placeholder (lazy images only) — themed via globals.css */}
      {!reveal && <div className="img-slot__shimmer" />}

      <Image
        src={imageSrc}
        alt={alt}
        fill
        // Eager + high priority for the LCP (hero) image; lazy otherwise. We set
        // loading/fetchPriority explicitly because `priority` alone wasn't always
        // emitting the eager hint through this client wrapper.
        priority={priority}
        unoptimized={unoptimized}
        loading={priority || eager ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        sizes={sizes}
        quality={priority ? 95 : 85}
        onLoad={() => setIsLoaded(true)}
        style={{
          objectFit: 'cover',
          opacity: reveal ? 1 : 0,
          transform: reveal ? 'scale(1)' : 'scale(1.03)',
          transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </div>
  );
}
