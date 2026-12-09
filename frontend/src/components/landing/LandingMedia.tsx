import type { LandingImage } from './landingContent';

export function LandingMedia({ image, eager = false, source }: {
  image: LandingImage;
  eager?: boolean;
  source?: { media: string; src: string };
}) {
  const photo = (
    <img
      src={image.src}
      alt={image.alt}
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
