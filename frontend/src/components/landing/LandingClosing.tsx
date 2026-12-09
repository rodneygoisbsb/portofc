import ctaArrow from '../../assets/landing/intro/cta-arrow.svg';
import grainTexture from '../../assets/landing/intro/desktop-granulacao.webp';
import halftoneTopRight from '../../assets/landing/project/halftone-top-right.svg';
import benCrosses from '../../assets/landing/sections/ben-crosses.svg';
import benTacticalLeft from '../../assets/landing/sections/ben-tactical-left.svg';
import closeArcGold from '../../assets/landing/sections/close-arc-gold.svg';
import closeBrushTl from '../../assets/landing/sections/close-brush-tl.png';
import closeCurvedArrow from '../../assets/landing/sections/close-curved-arrow.svg';
import closePhotoThree from '../../assets/landing/sections/close-photo-three.png';
import closeTrophyRays from '../../assets/landing/sections/close-trophy-rays.svg';
import closeTrophy from '../../assets/landing/sections/close-trophy.svg';
import paperLight from '../../assets/landing/textures/paper-light.webp';
import { LandingCta } from './LandingCta';
import type { LandingContent } from './landingContent';

type ClosingProps = {
  contacts?: LandingContent['contacts'];
  onInterest: () => void;
};

export function LandingClosing({ onInterest }: ClosingProps) {
  return (
    <section
      id="convite"
      className="landing-closing relative isolate overflow-clip bg-(--ice) text-(--navy)"
      aria-labelledby="landing-closing-title"
    >
      {/* Palco superior claro com textura paper-light.webp */}
      <div className="landing-closing-stage relative isolate overflow-clip">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img src={paperLight} alt="" className="h-full w-full object-cover object-top" loading="lazy" decoding="async" />
        </div>

        {/* Grafismos */}
        <img src={closeBrushTl} alt="" aria-hidden="true" className="landing-closing-brush-tl pointer-events-none absolute" loading="lazy" decoding="async" />
        <img src={halftoneTopRight} alt="" aria-hidden="true" className="landing-closing-dots-tr pointer-events-none absolute" />
        <img src={closeArcGold} alt="" aria-hidden="true" className="landing-closing-arc pointer-events-none absolute hidden min-[768px]:block" />
        <img src={closeCurvedArrow} alt="" aria-hidden="true" className="landing-closing-arrow pointer-events-none absolute hidden min-[768px]:block" />
        <div className="landing-closing-trophy-wrap pointer-events-none absolute hidden min-[768px]:block" aria-hidden="true">
          <img src={closeTrophyRays} alt="" className="landing-closing-trophy-rays block w-full" />
          <img src={closeTrophy} alt="" className="landing-closing-trophy mx-auto block" />
        </div>
        <img src={benTacticalLeft} alt="" aria-hidden="true" className="landing-closing-tactical pointer-events-none absolute hidden min-[768px]:block" />
        <img src={halftoneTopRight} alt="" aria-hidden="true" className="landing-closing-dots-bl pointer-events-none absolute hidden rotate-180 min-[768px]:block" />
        <img src={benCrosses} alt="" aria-hidden="true" className="landing-closing-crosses pointer-events-none absolute hidden min-[768px]:block" />

        {/* Tipografia monumental O JOGO É NOSSO. */}
        <h2
          id="landing-closing-title"
          className="landing-closing-display relative z-[1] font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic uppercase"
        >
          <span className="landing-closing-line1 block text-(--blue)/87">O jogo</span>
          <span className="landing-closing-line2 block text-(--gold)/85">é nosso.</span>
        </h2>

        {/* Fotografia das três jogadoras em primeiro plano */}
        <div className="landing-closing-photo-wrap pointer-events-none relative z-[2]">
          <img
            src={closePhotoThree}
            alt="Três atletas do Porto FC comemorando juntas com as mãos erguidas em quadra."
            className="landing-closing-photo block h-full w-full object-contain object-bottom"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      {/* Faixa inferior azul-marinho de conversão */}
      <div className="landing-closing-band relative z-[3] bg-(--navy) text-(--ice)">
        {/* Borda superior ondulada — geometria oficial do Figma */}
        <svg
          viewBox="0 0 390 20"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-[16px] w-full min-[768px]:hidden"
        >
          <path d="M0 13C93 1 165 19 252 10C339 1 353 6 390 0V20H0V13Z" fill="#0B172A" />
        </svg>
        <svg
          viewBox="0 0 1440 34"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] hidden h-[clamp(18px,2.1vw,30px)] w-full min-[768px]:block"
        >
          <path
            d="M0 25.1429C174.711 25.1429 294.825 5.71429 483.185 10.2857C693.384 14.8571 802.578 32 982.749 20.5714C1172.47 8 1307.6 13.7143 1440 2.28571V34H0V25.1429Z"
            fill="#0B172A"
          />
        </svg>

        {/* Granulação + textura sutil na faixa escura */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img src={grainTexture} alt="" className="h-full w-full object-cover opacity-[0.2] mix-blend-soft-light" loading="lazy" decoding="async" />
          <img src={paperLight} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.14] mix-blend-soft-light" loading="lazy" decoding="async" />
        </div>

        <div className="landing-closing-band-inner relative z-[1] mx-auto">
          <div className="landing-closing-copy-wrap">
            <div className="mb-[14px] hidden h-[4px] w-[52px] bg-(--gold) min-[768px]:block" aria-hidden="true" />
            <p className="landing-closing-description font-[family-name:var(--font-inter)] font-medium text-(--ice)">
              Venha fazer parte do Porto FC. Cadastre seu interesse e saiba quando as inscrições serão abertas.
            </p>
          </div>

          <div className="landing-closing-cta-wrap">
            <LandingCta onActivate={onInterest} arrow={ctaArrow} mouseHoverEffect />
          </div>
        </div>
      </div>
    </section>
  );
}
