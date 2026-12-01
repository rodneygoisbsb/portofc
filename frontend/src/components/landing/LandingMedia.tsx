import type { LandingImage } from './landingContent';

type MediaProps = {
  image: LandingImage;
  eager?: boolean;
  backdrop?: boolean;
};

export function LandingMedia({ image, eager = false, backdrop = false }: MediaProps) {
  return (
    <div className="landing-media">
      <img
        src={image.src}
        alt={image.alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
      {backdrop && (
        <img className="landing-media-backdrop" src={image.src} alt="" loading="lazy" decoding="async" />
      )}
    </div>
  );
}
