import type { LandingImage } from '../data/landing-content';

export function LandingMedia({
  image,
  eager = false,
  source,
  width,
  height,
}: {
  image: LandingImage;
  eager?: boolean;
  source?: { media: string; src: string };
  width?: number;
  height?: number;
}) {
  const photo = (
    <img
      src={image.src}
      alt={image.alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  );

  return (
    <div className="landing-media">
      {source ? (
        <picture>
          <source media={source.media} srcSet={source.src} />
          {photo}
        </picture>
      ) : photo}
    </div>
  );
}
