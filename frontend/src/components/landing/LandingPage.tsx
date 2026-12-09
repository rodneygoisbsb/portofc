import { useEffect, useRef } from 'react';
import { LandingBenefits } from './LandingBenefits';
import { LandingCategories } from './LandingCategories';
import { LandingClosing } from './LandingClosing';
import { LandingCtaDemo } from './LandingCtaDemo';
import { LandingFooter } from './LandingFooter';
import { LandingHeader } from './LandingHeader';
import { LandingHero } from './LandingHero';
import { LandingMoments } from './LandingMoments';
import { LandingProject } from './LandingProject';
import { LandingSteps } from './LandingSteps';
import { LandingTeam } from './LandingTeam';
import { previewContent } from './landingContent';
import './landing.css';
import './landing-intro.css';
import './landing-project.css';
import './landing-benefits.css';
import './landing-categories.css';
import './landing-team.css';
import './landing-moments.css';
import './landing-steps.css';
import './landing-closing.css';
import './landing-footer.css';

export function LandingPage() {
  const content = previewContent;
  const showCtaDemo = new URLSearchParams(window.location.search).get('demo') === 'cta';
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Porto FC | Futebol e futsal feminino';
    return () => { document.title = previousTitle; };
  }, []);

  function openInterestNotice() {
    dialogRef.current?.showModal();
  }

  return (
    <div className="porto-landing">
      {showCtaDemo ? (
        <LandingCtaDemo onInterest={openInterestNotice} />
      ) : (
        <>
          <a className="landing-skip" href="#landing-main">Pular para o conteúdo</a>
          <LandingHeader onInterest={openInterestNotice} />
          <main id="landing-main" tabIndex={-1}>
            <LandingHero image={content.heroImage} onInterest={openInterestNotice} />
            <LandingProject description={content.projectDescription} image={content.projectImage} />
            <LandingBenefits benefits={content.benefits} />
            <LandingCategories categories={content.categories} />
            <LandingTeam image={content.teamImage} />
            <LandingMoments />
            <LandingSteps />
            <LandingClosing contacts={content.contacts} onInterest={openInterestNotice} />
          </main>
          <LandingFooter contacts={content.contacts} />
        </>
      )}
      <dialog ref={dialogRef} className="landing-dialog" aria-labelledby="landing-dialog-title" aria-describedby="landing-dialog-description">
        <h2 id="landing-dialog-title" className="landing-title">Lista de interesse</h2>
        <p id="landing-dialog-description">Protótipo: cadastro de interesse ainda não disponível.</p>
        <button type="button" onClick={() => dialogRef.current?.close()}>Fechar</button>
      </dialog>
    </div>
  );
}
