import type { LandingImage } from './landingContent';

export function LandingMedia({ image, eager = false }: { image: LandingImage; eager?: boolean }) {
  return (
    <div className="landing-media">
      <img
        src={image.src}
        alt={image.alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
    </div>
  );
}
