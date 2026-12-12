'use client';

import { bannerThumb } from '@/lib/banner-url';

export default function CourseArtwork({ src, className }: { src: string; className?: string }) {
  const thumbnail = bannerThumb(src);
  return (
    // Course banners may be relative paths or configured storage URLs.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={thumbnail}
      className={className}
      alt=""
      loading="lazy"
      decoding="async"
      onError={event => {
        const image = event.currentTarget;
        const fallback = '/store-art/store-course.webp';
        const original = new URL(src, document.baseURI).href;
        if (image.src === new URL(fallback, document.baseURI).href) return;
        image.src = image.src === original ? fallback : original;
      }}
    />
  );
}
