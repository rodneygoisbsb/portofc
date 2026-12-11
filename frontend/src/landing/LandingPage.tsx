import { useEffect, useRef } from 'react';
import { previewContent } from './data/landing-content';
import { useLandingSmoothScroll } from './hooks/useLandingSmoothScroll';
import { LandingBenefits } from './sections/LandingBenefits';
import { LandingCategories } from './sections/LandingCategories';
import { LandingClosing } from './sections/LandingClosing';
import { LandingFooter } from './sections/LandingFooter';
import { LandingHeader } from './sections/LandingHeader';
import { LandingHero } from './sections/LandingHero';
import { LandingMoments } from './sections/LandingMoments';
import { LandingProject } from './sections/LandingProject';
import { LandingSteps } from './sections/LandingSteps';
import { LandingTeam } from './sections/LandingTeam';
import './styles/landing.css';
import './sections/landing-header.css';
import './sections/landing-hero.css';
import './sections/landing-project.css';
import './sections/landing-benefits.css';
import './sections/landing-categories.css';
import './sections/landing-team.css';
import './sections/landing-moments.css';
import './sections/landing-steps.css';
import './sections/landing-closing.css';
import './sections/landing-footer.css';

export function LandingPage({
  onNavigate,
  homePath = '/',
}: {
  onNavigate?: (path: string, hash?: string) => void;
  homePath?: string;
} = {}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLandingSmoothScroll();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Porto FC | Futebol e futsal feminino';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  function openInterestNotice() {
    dialogRef.current?.showModal();
  }

  return (
    <div className="porto-landing">
      <a className="landing-skip" href="#landing-main">
        Pular para o conteúdo
      </a>

      <LandingHeader onInterest={openInterestNotice} />

      <main id="landing-main" tabIndex={-1}>
        {/* 01 · Hero cinematográfico */}
        <LandingHero onInterest={openInterestNotice} />

        {/* 02 · O Projeto */}
        <LandingProject
          description={previewContent.projectDescription}
          image={previewContent.projectImage}
        />

        {/* 03 · Benefícios */}
        <LandingBenefits benefits={previewContent.benefits} />

        {/* 04 · Categorias */}
        <LandingCategories categories={previewContent.categories} />

        {/* 05 · Orgulho em pertencer */}
        <LandingTeam image={previewContent.teamImage} />

        {/* 06 · Momentos reais */}
        <LandingMoments />

        {/* 07 · Como funciona */}
        <LandingSteps steps={previewContent.steps} />

        {/* 08 · Convite final */}
        <LandingClosing
          closing={previewContent.closing}
          onInterest={openInterestNotice}
        />
      </main>

      {/* 09 · Rodapé */}
      <LandingFooter
        contacts={previewContent.contacts}
        onInterest={openInterestNotice}
        onNavigate={onNavigate}
        homePath={homePath}
      />

      <dialog
        ref={dialogRef}
        className="landing-dialog"
        aria-labelledby="landing-dialog-title"
        aria-describedby="landing-dialog-description"
      >
        <h2 id="landing-dialog-title" className="landing-title">
          Lista de interesse
        </h2>
        <p id="landing-dialog-description">
          As inscrições da próxima turma serão abertas em breve. Em breve disponibilizaremos o cadastro oficial por aqui.
        </p>
        <button type="button" onClick={() => dialogRef.current?.close()}>
          Fechar
        </button>
      </dialog>
    </div>
  );
}

export default LandingPage;
