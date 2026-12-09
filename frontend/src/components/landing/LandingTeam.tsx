import grainTexture from '../../assets/landing/intro/desktop-granulacao.webp';
import orgBrushBr from '../../assets/landing/sections/org-brush-br.png';
import orgBrushTl from '../../assets/landing/sections/org-brush-tl.png';
import orgDiagonals from '../../assets/landing/sections/org-diagonals.svg';
import orgPhotoGroup from '../../assets/landing/sections/org-photo-group.png';
import orgShadowGroup from '../../assets/landing/sections/org-shadow-group.svg';
import paperLight from '../../assets/landing/textures/paper-light.webp';
import type { LandingImage } from './landingContent';

export function LandingTeam({ image }: { image?: LandingImage }) {
  const alt = image?.alt ?? 'Atletas e comissão técnica do Porto FC reunidas com a bandeira do time.';

  return (
    <section
      id="equipe"
      className="landing-team relative isolate overflow-clip bg-(--navy) text-(--ice)"
      aria-labelledby="landing-team-title"
    >
      {/* Sistema compartilhado de texturas sobre azul-marinho */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src={grainTexture} alt="" className="h-full w-full object-cover opacity-[0.22] mix-blend-soft-light" loading="lazy" decoding="async" />
        <img src={paperLight} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.16] mix-blend-soft-light" loading="lazy" decoding="async" />
      </div>

      {/* Diagonais esportivas e pinceladas */}
      <img src={orgDiagonals} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover min-[768px]:block" />
      <img src={orgBrushTl} alt="" aria-hidden="true" className="landing-team-brush-tl pointer-events-none absolute" loading="lazy" decoding="async" />
      <img src={orgBrushBr} alt="" aria-hidden="true" className="landing-team-brush-br pointer-events-none absolute hidden min-[768px]:block" loading="lazy" decoding="async" />

      {/* Topo monumental: ORGULHO EM + PERTENCER + Fotografia do grupo com sombra deslocada */}
      <div className="landing-team-hero relative z-[2]">
        <p className="landing-team-kicker text-center font-[family-name:var(--font-inter)] font-bold tracking-[.32em] text-(--light-gold) uppercase min-[768px]:text-(--gold)">
          Orgulho em
        </p>
        <h2
          id="landing-team-title"
          className="landing-team-title text-center font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic text-(--ice) uppercase"
        >
          Pertencer
        </h2>

        <div className="landing-team-photo-wrap relative mx-auto">
          <img
            src={orgShadowGroup}
            alt=""
            aria-hidden="true"
            className="landing-team-shadow pointer-events-none absolute"
          />
          <img
            src={orgPhotoGroup}
            alt={alt}
            className="relative z-[1] block h-full w-full object-contain object-bottom"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      {/* Fechamento editorial */}
      <div className="landing-team-editorial relative z-[2]">
        {/* Faixa diagonal inferior no mobile */}
        <div className="landing-team-mobile-band pointer-events-none absolute inset-0 min-[768px]:hidden" aria-hidden="true" />

        <div className="landing-team-editorial-inner relative z-[1] mx-auto">
          <div className="mb-[14px] h-[3px] w-[48px] bg-(--gold) min-[768px]:hidden" aria-hidden="true" />
          <div className="landing-team-editorial-grid">
            <p className="landing-team-statement font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic uppercase">
              <span className="block text-(--ice)">Mais que esporte,</span>
              <span className="block text-(--light-gold) min-[768px]:text-(--ice)">uma rede de apoio.</span>
            </p>
            <div className="landing-team-divider hidden bg-(--gold) min-[768px]:block" aria-hidden="true" />
            <p className="landing-team-copy font-[family-name:var(--font-inter)] font-medium text-(--ice)">
              <span className="min-[768px]:hidden">
                Atletas, famílias e comunidade caminham juntos, em um ambiente{' '}
                <strong className="font-bold">seguro, acolhedor</strong> e{' '}
                <strong className="font-bold">respeitoso</strong>.
              </span>
              <span className="hidden min-[768px]:inline">
                Atletas, famílias e comunidade caminham juntos, em um ambiente seguro, acolhedor e respeitoso, com acompanhamento da equipe técnica e formação dentro e fora da quadra.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
