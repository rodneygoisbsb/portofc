import grainTexture from '../../assets/landing/intro/desktop-granulacao.webp';
import crest from '../../assets/landing/intro/escudo-oficial.png';
import iconInstagram from '../../assets/landing/sections/footer-instagram.svg';
import iconWhatsApp from '../../assets/landing/sections/footer-whatsapp.svg';
import paperLight from '../../assets/landing/textures/paper-light.webp';
import type { LandingContent } from './landingContent';

const exploreLinks = [
  { id: 'projeto', label: 'O Projeto' },
  { id: 'beneficios', label: 'Por que fazer parte' },
  { id: 'categorias', label: 'Categorias' },
  { id: 'equipe', label: 'Orgulho em pertencer' },
  { id: 'como-funciona', label: 'Como funciona' },
] as const;

export function LandingFooter({ contacts }: { contacts: LandingContent['contacts'] }) {
  return (
    <footer
      id="contato"
      className="landing-footer relative isolate overflow-clip bg-(--ink) text-(--ice)"
      aria-label="Rodapé institucional Porto FC"
    >
      {/* Sistema compartilhado de textura grafite */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src={grainTexture} alt="" className="h-full w-full object-cover opacity-[0.16] mix-blend-soft-light" loading="lazy" decoding="async" />
        <img src={paperLight} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.12] mix-blend-soft-light" loading="lazy" decoding="async" />
      </div>

      <div className="landing-footer-inner relative z-[1] mx-auto">
        {/* Divisor superior dourado */}
        <div className="h-[2px] w-full bg-(--gold)/80" aria-hidden="true" />

        <div className="landing-footer-grid">
          {/* Coluna 1: Marca e propósito */}
          <div className="landing-footer-brand">
            <div className="flex items-center gap-[12px] min-[768px]:gap-[16px]">
              <img
                src={crest}
                alt="Escudo oficial do Porto FC"
                className="landing-footer-crest block shrink-0 object-contain"
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="landing-footer-name font-[family-name:var(--font-barlow-condensed)] leading-none font-bold italic text-(--ice) uppercase">
                  Porto FC
                </p>
                <p className="landing-footer-sub mt-[4px] font-[family-name:var(--font-inter)] leading-none font-bold text-(--light-gold) uppercase min-[768px]:font-semibold min-[768px]:text-(--gold)">
                  Futebol e futsal feminino
                </p>
              </div>
            </div>

            <p className="landing-footer-about font-[family-name:var(--font-inter)] text-(--ice)/85">
              Projeto social esportivo que promove inclusão, formação e oportunidades para meninas e mulheres.
            </p>
            <p className="landing-footer-motto font-[family-name:var(--font-barlow-condensed)] leading-none font-bold italic text-(--light-gold) uppercase min-[768px]:text-(--gold)">
              Orgulho em pertencer.
            </p>
          </div>

          <div className="h-px w-full bg-(--gold)/28 min-[768px]:hidden" aria-hidden="true" />

          {/* Coluna 2: Explore o Porto */}
          <nav className="landing-footer-explore" aria-label="Navegação do rodapé">
            <h2 className="landing-footer-heading font-[family-name:var(--font-barlow-condensed)] leading-none font-bold italic text-(--light-gold) uppercase min-[768px]:text-(--gold)">
              Explore o Porto
            </h2>
            <ul className="landing-footer-links grid grid-cols-2 gap-x-[6px] min-[768px]:grid-cols-1">
              {exploreLinks.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={'#' + id}
                    className="landing-footer-link flex min-h-[44px] items-center font-[family-name:var(--font-inter)] text-(--ice)/92 hover:text-(--light-gold) min-[768px]:min-h-0"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="h-px w-full bg-(--gold)/28 min-[768px]:hidden" aria-hidden="true" />

          {/* Coluna 3: Conecte-se (reutiliza exclusivamente contatos configurados no projeto) */}
          <div className="landing-footer-connect">
            <h2 className="landing-footer-heading font-[family-name:var(--font-barlow-condensed)] leading-none font-bold italic text-(--light-gold) uppercase min-[768px]:text-(--gold)">
              Conecte-se
            </h2>

            <div className="landing-footer-contacts grid grid-cols-2 gap-[10px] min-[768px]:grid-cols-1">
              {contacts.instagram ? (
                <a
                  href={contacts.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="landing-footer-contact-item flex min-h-[48px] items-center gap-[10px] rounded-[5px] bg-(--navy) px-[12px] font-[family-name:var(--font-inter)] font-semibold text-(--ice) hover:text-(--light-gold) min-[768px]:min-h-0 min-[768px]:bg-transparent min-[768px]:p-0"
                >
                  <img src={iconInstagram} alt="" aria-hidden="true" className="landing-footer-contact-icon shrink-0" />
                  <span className="min-[768px]:hidden">@portofc</span>
                  <span className="hidden min-[768px]:inline">Instagram · @portofc</span>
                </a>
              ) : (
                <span className="landing-footer-contact-item flex min-h-[48px] items-center gap-[10px] rounded-[5px] bg-(--navy) px-[12px] font-[family-name:var(--font-inter)] font-semibold text-(--ice) min-[768px]:min-h-0 min-[768px]:bg-transparent min-[768px]:p-0">
                  <img src={iconInstagram} alt="" aria-hidden="true" className="landing-footer-contact-icon shrink-0" />
                  <span className="min-[768px]:hidden">@portofc</span>
                  <span className="hidden min-[768px]:inline">Instagram · @portofc</span>
                </span>
              )}

              {contacts.whatsapp ? (
                <a
                  href={contacts.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="landing-footer-contact-item flex min-h-[48px] items-center gap-[10px] rounded-[5px] px-[12px] font-[family-name:var(--font-inter)] font-semibold text-(--ice) hover:text-(--light-gold) min-[768px]:min-h-0 min-[768px]:p-0"
                >
                  <img src={iconWhatsApp} alt="" aria-hidden="true" className="landing-footer-contact-icon shrink-0" />
                  <span className="min-[768px]:hidden">WhatsApp</span>
                  <span className="hidden min-[768px]:inline">Fale no WhatsApp</span>
                </a>
              ) : (
                <span className="landing-footer-contact-item flex min-h-[48px] items-center gap-[10px] rounded-[5px] px-[12px] font-[family-name:var(--font-inter)] font-semibold text-(--ice) min-[768px]:min-h-0 min-[768px]:p-0">
                  <img src={iconWhatsApp} alt="" aria-hidden="true" className="landing-footer-contact-icon shrink-0" />
                  <span className="min-[768px]:hidden">WhatsApp</span>
                  <span className="hidden min-[768px]:inline">Fale no WhatsApp</span>
                </span>
              )}
            </div>

            <p className="landing-footer-connect-note hidden font-[family-name:var(--font-inter)] text-(--ice)/82 min-[768px]:block">
              Acompanhe nossas novidades e fale com a equipe.
            </p>
          </div>
        </div>

        {/* Rodapé inferior */}
        <div className="landing-footer-bottom">
          <div className="h-px w-full bg-(--blue)/45 min-[768px]:bg-(--ice)/22" aria-hidden="true" />
          <div className="landing-footer-legal flex flex-col items-center gap-[14px] text-center min-[768px]:flex-row min-[768px]:justify-between min-[768px]:text-left">
            <p className="landing-footer-copy font-[family-name:var(--font-inter)] text-(--ice)/72">
              © 2026 Porto FC. Todos os direitos reservados.
            </p>
            <p className="landing-footer-tag font-[family-name:var(--font-inter)] font-bold text-(--light-gold) uppercase min-[768px]:font-semibold min-[768px]:text-(--gold)">
              Projeto social esportivo
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
