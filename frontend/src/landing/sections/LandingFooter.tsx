import type { MouseEvent } from 'react';
import { landingAssets } from '../data/landing-assets';
import type { LandingContacts, LandingLegalSlug } from '../data/landing-content';

type SocialChannel = {
  id: 'instagram' | 'whatsapp' | 'linkedin';
  ariaLabel: string;
  icon: string;
};

const socialChannels: readonly SocialChannel[] = [
  {
    id: 'instagram',
    ariaLabel: 'Instagram do Porto FC',
    icon: landingAssets.shared.socialIcons.instagram,
  },
  {
    id: 'whatsapp',
    ariaLabel: 'WhatsApp do Porto FC',
    icon: landingAssets.shared.socialIcons.whatsapp,
  },
  {
    id: 'linkedin',
    ariaLabel: 'LinkedIn do Porto FC',
    icon: landingAssets.shared.socialIcons.linkedin,
  },
];

const navAnchors = [
  { id: 'projeto', label: 'O Projeto' },
  { id: 'categorias', label: 'Categorias' },
  { id: 'como-funciona', label: 'Como funciona' },
] as const;

const legalLinks: readonly { slug: LandingLegalSlug; label: string }[] = [
  { slug: 'politica-de-privacidade', label: 'Política de Privacidade' },
  { slug: 'termos-de-uso', label: 'Termos de Uso' },
  { slug: 'politica-de-cookies', label: 'Política de Cookies' },
];

export type LandingFooterProps = {
  contacts: LandingContacts;
  onInterest?: () => void;
  onNavigate?: (path: string, hash?: string) => void;
  homePath?: string;
};

export function LandingFooter({
  contacts,
  onInterest,
  onNavigate,
  homePath = '/',
}: LandingFooterProps) {
  const { officialCrest } = landingAssets.brand;

  function handleAnchorClick(event: MouseEvent<HTMLAnchorElement>, sectionId: string) {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(homePath, sectionId);
  }

  function handleLegalClick(event: MouseEvent<HTMLAnchorElement>, slug: LandingLegalSlug) {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(`/${slug}`);
  }

  return (
    <footer
      id="contato"
      className="landing-footer"
      aria-label="Rodapé institucional Porto FC"
    >
      <div className="landing-footer-inner">
        <div className="landing-footer-rule-top" aria-hidden="true" />

        <div className="landing-footer-grid">
          {/* Coluna 1: Marca, descrição institucional e redes sociais */}
          <div className="landing-footer-brand-col">
            <div className="landing-footer-brand">
              <img
                src={officialCrest.src}
                alt={officialCrest.alt}
                width={46}
                height={54}
                className="landing-footer-crest"
                loading="lazy"
                decoding="async"
              />
              <div className="landing-footer-identity">
                <p className="landing-footer-wordmark">PORTO FC</p>
                <p className="landing-footer-subtitle">FUTSAL FEMININO</p>
              </div>
            </div>

            <p className="landing-footer-about">
              Mais que um esporte, uma comunidade que transforma vidas dentro e fora das quadras.
            </p>

            <ul className="landing-footer-socials" aria-label="Redes sociais do Porto FC">
              {socialChannels.map(channel => {
                const href = contacts[channel.id];
                return (
                  <li key={channel.id}>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="landing-footer-social-link"
                        aria-label={channel.ariaLabel}
                      >
                        <img
                          src={channel.icon}
                          alt=""
                          aria-hidden="true"
                          width={24}
                          height={24}
                          className="landing-footer-social-icon"
                        />
                      </a>
                    ) : (
                      <span
                        className="landing-footer-social-link landing-footer-social-static"
                        aria-label={channel.ariaLabel}
                      >
                        <img
                          src={channel.icon}
                          alt=""
                          aria-hidden="true"
                          width={24}
                          height={24}
                          className="landing-footer-social-icon"
                        />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Colunas 2 e 3: Navegação e Institucional (lado a lado no mobile) */}
          <div className="landing-footer-columns-pair">
            <nav className="landing-footer-col" aria-label="Navegação do rodapé">
              <h2 className="landing-footer-col-title">NAVEGAÇÃO</h2>
              <ul className="landing-footer-list">
                {navAnchors.map(({ id, label }) => (
                  <li key={id}>
                    <a
                      href={`${homePath === '/' ? '' : homePath}#${id}`}
                      className="landing-footer-link"
                      onClick={event => handleAnchorClick(event, id)}
                    >
                      {label}
                    </a>
                  </li>
                ))}
                <li>
                  {onInterest ? (
                    <button
                      type="button"
                      className="landing-footer-link landing-footer-link-button"
                      onClick={onInterest}
                      aria-haspopup="dialog"
                    >
                      Lista de interesse
                    </button>
                  ) : (
                    <a
                      href={`${homePath === '/' ? '' : homePath}#convite`}
                      className="landing-footer-link"
                      onClick={event => handleAnchorClick(event, 'convite')}
                    >
                      Lista de interesse
                    </a>
                  )}
                </li>
              </ul>
            </nav>

            <nav className="landing-footer-col" aria-label="Links institucionais">
              <h2 className="landing-footer-col-title">INSTITUCIONAL</h2>
              <ul className="landing-footer-list">
                {legalLinks.map(({ slug, label }) => (
                  <li key={slug}>
                    <a
                      href={`/${slug}`}
                      className="landing-footer-link"
                      onClick={event => handleLegalClick(event, slug)}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Coluna 4: Contato */}
          <div className="landing-footer-col landing-footer-contact-col">
            <h2 className="landing-footer-col-title">CONTATO</h2>
            <ul className="landing-footer-list">
              <li>
                {contacts.whatsapp ? (
                  <a
                    href={contacts.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="landing-footer-link"
                  >
                    WhatsApp
                  </a>
                ) : (
                  <span className="landing-footer-static">WhatsApp</span>
                )}
              </li>
              <li>
                {contacts.email ? (
                  <a href={`mailto:${contacts.email}`} className="landing-footer-link">
                    {contacts.email}
                  </a>
                ) : (
                  <span className="landing-footer-static">E-mail institucional</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="landing-footer-rule-bottom" aria-hidden="true" />

        <div className="landing-footer-legal">
          <p className="landing-footer-copy">
            © 2026 Porto FC. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
