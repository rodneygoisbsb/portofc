import { LandingMedia } from './LandingMedia';
import type { LandingImage } from './landingContent';

export function LandingProject({ description, image }: { description: string; image?: LandingImage }) {
  return (
    <section id="projeto" className="landing-section landing-light landing-project" aria-labelledby="landing-project-title">
      <LandingMedia image={image} />
      <div className="landing-shell landing-project-inner">
        <p className="landing-kicker">O projeto</p>
        <h2 id="landing-project-title" className="landing-title landing-brush">
          Porto FC <span>Projeto social esportivo</span>
        </h2>
        <p className="landing-description">{description}</p>
      </div>
    </section>
  );
}
