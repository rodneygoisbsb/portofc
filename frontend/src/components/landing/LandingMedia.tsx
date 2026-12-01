import type { LandingImage } from './landingContent';

export function LandingMedia({ image, eager = false }: { image?: LandingImage; eager?: boolean }) {
  return (
    <div className="landing-media">
      {image ? (
        <img src={image.src} alt={image.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      ) : (
        <div className="landing-court" aria-hidden="true"><span /></div>
      )}
    </div>
  );
}
