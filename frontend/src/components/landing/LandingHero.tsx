import { LandingMedia } from './LandingMedia';
import type { LandingImage } from './landingContent';

export function LandingHero({ image }: { image?: LandingImage }) {
  return (
    <section id="hero" className="landing-section landing-hero" aria-labelledby="landing-hero-title">
      <LandingMedia image={image} eager />
      <div className="landing-shell landing-hero-inner">
        <h1 id="landing-hero-title" className="landing-title landing-brush">
          Seu lugar<br />também é<br /><em>na quadra.</em>
        </h1>
        <p className="landing-kicker">Futebol e futsal feminino</p>
      </div>
    </section>
  );
}
