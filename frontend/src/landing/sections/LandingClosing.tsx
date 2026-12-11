import { landingAssets } from '../data/landing-assets';
import { LandingCta } from '../ui/LandingCta';
import type { LandingClosingContent } from '../data/landing-content';
import { useLandingReveal } from '../hooks/useLandingReveal';

type ClosingProps = {
  closing: LandingClosingContent;
  onInterest: () => void;
};

export function LandingClosing({ closing, onInterest }: ClosingProps) {
  const { threeAthletes, width, height } = landingAssets.closing;
  const stageReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });
  const bandReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });

  return (
    <section
      id="convite"
      className="landing-closing"
      aria-labelledby="landing-closing-title"
    >
      {/* Palco superior claro (#F2F2F0) com tipografia monumental + fotografia recortada */}
      <div
        ref={stageReveal.ref}
        className="landing-closing-stage"
        data-reveal={stageReveal.revealState}
      >
        <div className="landing-closing-canvas">
          <h2 id="landing-closing-title" className="landing-closing-display">
            <span className="landing-closing-line1">{closing.line1}</span>
            <span className="landing-closing-line2">{closing.line2}</span>
          </h2>

          {/* Camada base das três atletas (Figma 293:185 / 403:181) */}
          <div className="landing-closing-photo-wrap">
            <img
              src={threeAthletes.src}
              alt={threeAthletes.alt}
              width={width}
              height={height}
              className="landing-closing-photo"
              loading="lazy"
              decoding="async"
            />
          </div>

          {/* Sobreposição seletiva em primeiro plano no desktop (Figma 293:186) */}
          <div className="landing-closing-photo-wrap landing-closing-photo-foreground" aria-hidden="true">
            <img
              src={threeAthletes.src}
              alt=""
              width={width}
              height={height}
              className="landing-closing-photo"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      {/* Faixa institucional inferior (#0B172A, Figma 293:316 / 403:182) */}
      <div
        ref={bandReveal.ref}
        className="landing-closing-band"
        data-reveal={bandReveal.revealState}
      >
        <div className="landing-closing-band-inner">
          <div className="landing-closing-copy">
            <span className="landing-closing-rule" aria-hidden="true" />
            <p className="landing-closing-description">{closing.description}</p>
          </div>

          <div className="landing-closing-cta-wrap">
            <LandingCta
              label={closing.ctaLabel}
              className="landing-closing-cta"
              onActivate={onInterest}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
