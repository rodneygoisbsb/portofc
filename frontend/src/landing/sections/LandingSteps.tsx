import type { LandingStepsContent } from '../data/landing-content';
import { useLandingReveal } from '../hooks/useLandingReveal';

export function LandingSteps({ steps }: { steps: LandingStepsContent }) {
  const highlightReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });
  const pathReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });

  return (
    <section
      id="como-funciona"
      className="landing-steps"
      aria-labelledby="landing-steps-title"
    >
      <div className="landing-steps-split">
        {/* Bloco esquerdo (40% desktop / topo mobile): 100% GRATUITO */}
        <div
          ref={highlightReveal.ref}
          className="landing-steps-highlight"
          data-reveal={highlightReveal.revealState}
        >
          <div className="landing-steps-eyebrow-group">
            <h2 id="landing-steps-title" className="landing-steps-eyebrow">
              {steps.highlightEyebrow}
            </h2>
            <span className="landing-steps-eyebrow-rule" aria-hidden="true" />
          </div>

          <div className="landing-steps-free-group">
            <p className="landing-steps-percent">{steps.highlightPercent}</p>
            <p className="landing-steps-free">{steps.highlightTitle}</p>
          </div>

          <p className="landing-steps-note">{steps.highlightDescription}</p>
        </div>

        {/* Bloco direito (60% desktop / base mobile): O CAMINHO DA INSCRIÇÃO */}
        <div
          ref={pathReveal.ref}
          className="landing-steps-path"
          data-reveal={pathReveal.revealState}
        >
          <p className="landing-steps-kicker">{steps.pathEyebrow}</p>

          <ol className="landing-steps-list">
            {steps.items.map(step => (
              <li key={step.number} className="landing-step-item">
                <span className="landing-step-dot" aria-hidden="true" />
                <span className="landing-step-number" aria-hidden="true">
                  {step.number}
                </span>
                <div className="landing-step-body">
                  <h3 className="landing-step-title">{step.title}</h3>
                  <p className="landing-step-desc">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
