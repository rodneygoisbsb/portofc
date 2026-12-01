import { LandingMedia } from './LandingMedia';
import type { LandingImage } from './landingContent';

export function LandingTeam({ image }: { image: LandingImage }) {
  return (
    <section id="equipe" className="landing-section landing-team" aria-labelledby="landing-team-title">
      <LandingMedia image={image} backdrop />
      <div className="landing-shell landing-team-inner">
        <h2 id="landing-team-title" className="landing-title landing-brush">Orgulho em <em>pertencer.</em></h2>
      </div>
    </section>
  );
}
