import { landingAssets } from '../data/landing-assets';
import { LandingMedia } from '../ui/LandingMedia';
import type { LandingImage } from '../data/landing-content';
import { useLandingReveal } from '../hooks/useLandingReveal';

const defaultParagraphs = [
  'Somos um projeto social de futebol e futsal feminino que promove oportunidades, inclusão e desenvolvimento por meio do esporte.',
  'Mais do que formar atletas, buscamos fortalecer a confiança, criar vínculos e transformar a vida de meninas e mulheres dentro e fora das quadras.',
] as const;

export function LandingProject({
  description,
  image,
}: {
  description?: string;
  image?: LandingImage;
}) {
  const projectImage = image ?? {
    src: landingAssets.project.athletesCutout.src,
    alt: landingAssets.project.athletesCutout.alt,
  };

  const paragraphs = description
    ? description
        .split(/\n\s*\n/)
        .map(part => part.trim())
        .filter(Boolean)
    : [...defaultParagraphs];

  const displayParagraphs =
    paragraphs.length >= 2
      ? paragraphs
      : [...defaultParagraphs];

  const copyReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });
  const stageReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });

  return (
    <section
      id="projeto"
      className="landing-project"
      aria-labelledby="landing-project-title"
    >
      <div className="landing-project-grid">
        {/* Coluna textual institucional */}
        <div
          ref={copyReveal.ref}
          className="landing-project-copy"
          data-reveal={copyReveal.revealState}
        >
          <div className="landing-project-copy-inner">
            <p className="landing-project-kicker">O PROJETO</p>
            <div className="landing-project-rule" aria-hidden="true" />
            <h2 id="landing-project-title" className="landing-project-title">
              PORTO FC
            </h2>
            <div className="landing-project-body">
              {displayParagraphs.map((paragraph, index) => (
                <p key={index} className="landing-project-paragraph">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Composição fotográfica independente (355:3384 / 403:78) */}
        <div
          ref={stageReveal.ref}
          className="landing-project-stage"
          data-reveal={stageReveal.revealState}
        >
          <span className="landing-project-watermark" aria-hidden="true">
            PORTO
          </span>

          <div className="landing-project-photo">
            <LandingMedia
              image={projectImage}
              width={1654}
              height={1322}
            />
          </div>

          <img
            src={landingAssets.project.editorialCrosses}
            alt=""
            aria-hidden="true"
            width={54}
            height={49}
            loading="lazy"
            decoding="async"
            className="landing-project-crosses"
          />
        </div>
      </div>
    </section>
  );
}
