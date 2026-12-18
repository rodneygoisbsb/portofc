import { useCallback, useEffect, useState } from 'react';
import { previewContent } from './data/landing-content';
import { useLandingSmoothScroll } from './hooks/useLandingSmoothScroll';
import { warmupBackendOnLandingOpen } from './interest/backend-warmup';
import { LandingInterestModal } from './interest/LandingInterestModal';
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
import './interest/landing-interest-modal.css';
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
  const [isInterestOpen, setIsInterestOpen] = useState(false);

  useLandingSmoothScroll();

  useEffect(() => {
    warmupBackendOnLandingOpen();
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Porto FC | Futebol e futsal feminino';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const openInterestModal = useCallback(() => {
    setIsInterestOpen(true);
  }, []);

  const closeInterestModal = useCallback(() => {
    setIsInterestOpen(false);
  }, []);

  return (
    <div className="porto-landing">
      <a className="landing-skip" href="#landing-main">
        Pular para o conteúdo
      </a>

      <LandingHeader onInterest={openInterestModal} />

      <main id="landing-main" tabIndex={-1}>
        {/* 01 · Hero cinematográfico */}
        <LandingHero
          onInterest={openInterestModal}
          whatsappUrl={previewContent.contacts.whatsapp}
        />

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
          onInterest={openInterestModal}
        />
      </main>

      {/* 09 · Rodapé */}
      <LandingFooter
        contacts={previewContent.contacts}
        onInterest={openInterestModal}
        onNavigate={onNavigate}
        homePath={homePath}
      />

      <LandingInterestModal
        isOpen={isInterestOpen}
        onClose={closeInterestModal}
      />
    </div>
  );
}

export default LandingPage;
