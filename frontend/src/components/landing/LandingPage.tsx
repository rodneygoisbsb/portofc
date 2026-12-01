import { LandingBenefits } from './LandingBenefits';
import { LandingCategories } from './LandingCategories';
import { LandingClosing } from './LandingClosing';
import { LandingHeader } from './LandingHeader';
import { LandingHero } from './LandingHero';
import { LandingPractical } from './LandingPractical';
import { LandingProject } from './LandingProject';
import { LandingSteps } from './LandingSteps';
import { LandingTeam } from './LandingTeam';
import { previewContent } from './landingContent';
import './landing.css';

export function LandingPage() {
  const content = previewContent;

  return (
    <div className="porto-landing">
      <a className="landing-skip" href="#landing-main">Pular para o conteúdo</a>
      <LandingHeader />
      <main id="landing-main" tabIndex={-1}>
        <LandingHero image={content.heroImage} />
        <LandingProject description={content.projectDescription} image={content.projectImage} />
        <LandingBenefits benefits={content.benefits} />
        <LandingCategories categories={content.categories} />
        <LandingSteps />
        <LandingTeam image={content.teamImage} />
        <LandingPractical schedule={content.schedule} faq={content.faq} />
        <LandingClosing />
      </main>
    </div>
  );
}
