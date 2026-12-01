import { LandingMedia } from './LandingMedia';
import type { LandingImage } from './landingContent';

export function LandingTeam({ image }: { image: LandingImage }) {
  return (
    <section id="equipe" className="landing-section landing-team" aria-labelledby="landing-team-title">
      <LandingMedia image={image} />
      <div className="landing-shell landing-team-inner">
        <h2 id="landing-team-title" className="landing-title">Orgulho em<br /><em>pertencer<span className="landing-team-period">.</span></em></h2>
      </div>
    </section>
  );
}
