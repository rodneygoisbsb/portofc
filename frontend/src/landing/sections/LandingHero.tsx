import { landingAssets } from '../data/landing-assets';
import { LandingCta } from '../ui/LandingCta';

export function LandingHero({
  onInterest,
  whatsappUrl,
}: {
  onInterest: () => void;
  whatsappUrl?: string;
}) {
  const {
    courtBackground,
    courtWidth,
    courtHeight,
    playerCutout,
    playerWidth,
    playerHeight,
    whatsappIcon,
  } = landingAssets.hero;

  return (
    <section
      id="hero"
      className="landing-hero"
      aria-labelledby="landing-hero-title"
    >
      {/* Camadas de fundo independentes (Figma 430:989, 430:1067, 457:82) */}
      <div className="landing-hero-backdrop" aria-hidden="true">
        <img
          src={courtBackground.src}
          alt=""
          width={courtWidth}
          height={courtHeight}
          className="landing-hero-court"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
        />
        <div className="landing-hero-court-shade" />
        <div className="landing-hero-shadow-top" />
        <div className="landing-hero-shadow-bottom" />
      </div>

      {/* Duas atletas se abraçando sem desfoque (Figma 454:1477 desktop / 454:1471 mobile) */}
      <div className="landing-hero-player-wrap">
        <img
          src={playerCutout.src}
          alt={playerCutout.alt}
          width={playerWidth}
          height={playerHeight}
          className="landing-hero-player"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
        />
      </div>

      {/* Degradê de contraste desktop sobreposto à esquerda das atletas (Figma 430:1024) */}
      <div className="landing-hero-scrim-desktop" aria-hidden="true" />

      {/* Degradê vertical de leitura no mobile (Figma 403:47) */}
      <div className="landing-hero-scrim-mobile" aria-hidden="true" />

      <div className="landing-hero-content">
        <div className="landing-hero-copy">
          <h1 id="landing-hero-title" className="landing-hero-title">
            <span className="landing-hero-title-line">SEU LUGAR</span>
            <span className="landing-hero-title-line">TAMBÉM É</span>
            <span className="landing-hero-title-line landing-hero-title-accent">
              NA QUADRA.
            </span>
          </h1>

          <p className="landing-hero-description">
            Futsal feminino: mais que um esporte, uma comunidade que acolhe, desenvolve talentos e faz você se sentir parte.
          </p>

          <div className="landing-hero-actions">
            <LandingCta
              onActivate={onInterest}
              className="landing-hero-cta-primary"
            />
            <a
              className="landing-hero-cta-secondary"
              href={whatsappUrl ?? '#contato'}
              target={whatsappUrl ? '_blank' : undefined}
              rel={whatsappUrl ? 'noopener noreferrer' : undefined}
            >
              <img
                src={whatsappIcon}
                alt=""
                aria-hidden="true"
                width={28}
                height={28}
                className="landing-hero-whatsapp-icon"
              />
              <span>Entrar em contato</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
