import athletesAccent from '../../assets/landing/project/athletes-accent.svg';
import diagonalBars from '../../assets/landing/project/diagonal-bars.svg';
import dottedArcsMobile from '../../assets/landing/project/dotted-arcs-mobile.svg';
import dottedArcs from '../../assets/landing/project/dotted-arcs.svg';
import halftoneTopRight from '../../assets/landing/project/halftone-top-right.svg';
import mobileBottomTransition from '../../assets/landing/project/mobile-bottom-transition.svg';
import trianglesDotted from '../../assets/landing/project/triangles-dotted.svg';
import paperLight from '../../assets/landing/textures/paper-light.webp';
import { LandingMedia } from './LandingMedia';
import type { LandingImage } from './landingContent';

const emphasizedWords = new Set(['oportunidades', 'talentos', 'força']);

function renderDescription(text: string) {
  return text.split(/\b(oportunidades|talentos|força)\b/).map((part, index) => (
    emphasizedWords.has(part)
      ? <strong key={index} className="font-bold">{part}</strong>
      : part
  ));
}

export function LandingProject({ description, image }: { description: string; image: LandingImage }) {
  return (
    <section
      id="projeto"
      className="landing-project relative isolate overflow-clip bg-(--ice) text-(--ink)"
      aria-labelledby="landing-project-title"
    >
      {/* Textura compartilhada de papel granulado fino (desktop, tablet e mobile) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={paperLight}
          alt=""
          className="h-full w-full object-cover object-top"
          loading="lazy"
          decoding="async"
        />
      </div>

      {/* Retícula superior direita */}
      <img
        src={halftoneTopRight}
        alt=""
        aria-hidden="true"
        className="landing-project-halftone pointer-events-none absolute top-0 right-[4px] h-auto w-[98.64px] min-[768px]:right-0"
      />

      {/* Grafismos desktop/tablet */}
      <img
        src={diagonalBars}
        alt=""
        aria-hidden="true"
        className="landing-project-bars pointer-events-none hidden min-[768px]:block"
      />
      <img
        src={dottedArcs}
        alt=""
        aria-hidden="true"
        className="landing-project-arcs pointer-events-none hidden min-[768px]:block"
      />
      <img
        src={trianglesDotted}
        alt=""
        aria-hidden="true"
        className="landing-project-triangles pointer-events-none hidden min-[768px]:block"
      />

      {/* Cruzes douradas à direita */}
      <img
        src={athletesAccent}
        alt=""
        aria-hidden="true"
        className="landing-project-crosses pointer-events-none absolute z-[2]"
      />

      {/* Grafismo de pontilhados no canto inferior esquerdo */}
      <img
        src={halftoneTopRight}
        alt=""
        aria-hidden="true"
        className="landing-project-dots-bottom-left pointer-events-none absolute bottom-0 left-0 rotate-180 opacity-65"
      />

      {/* Conteúdo editorial */}
      <div className="landing-project-inner relative z-[2] mx-auto">
        <p className="landing-project-kicker font-[family-name:var(--font-inter)] font-bold leading-none tracking-[.22em] text-(--navy) uppercase">
          O projeto
        </p>
        <div className="landing-project-rule bg-(--gold)" aria-hidden="true" />
        <h2
          id="landing-project-title"
          className="landing-project-title font-[family-name:var(--font-barlow-condensed)] font-black italic text-(--blue) uppercase"
        >
          Porto FC
        </h2>
        <p className="landing-project-description font-[family-name:var(--font-inter)] font-medium text-(--ink)">
          {renderDescription(description)}
        </p>
      </div>

      {/* Fotografia das atletas com contorno azul integrado */}
      <div className="landing-project-stage relative z-[1]">
        <img
          src={dottedArcsMobile}
          alt=""
          aria-hidden="true"
          className="landing-project-arcs-mobile pointer-events-none absolute min-[768px]:hidden"
        />
        <LandingMedia image={image} />
      </div>

      {/* Transição orgânica mobile para Benefícios */}
      <img
        src={mobileBottomTransition}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[20px] w-full min-[768px]:hidden"
      />
    </section>
  );
}
