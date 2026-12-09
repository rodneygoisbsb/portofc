import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import grainTexture from '../../assets/landing/intro/desktop-granulacao.webp';
import benArrowArc from '../../assets/landing/sections/ben-arrow-arc.svg';
import benBrushBr from '../../assets/landing/sections/ben-brush-br.png';
import benBrushTl from '../../assets/landing/sections/ben-brush-tl.png';
import benCrosses from '../../assets/landing/sections/ben-crosses.svg';
import benDiagonals from '../../assets/landing/sections/ben-diagonals.svg';
import benDotsBottom from '../../assets/landing/sections/ben-dots-bottom.svg';
import benDotsTop from '../../assets/landing/sections/ben-dots-top.svg';
import iconCommunity from '../../assets/landing/sections/ben-icon-community.svg';
import iconHeart from '../../assets/landing/sections/ben-icon-heart.svg';
import iconRocket from '../../assets/landing/sections/ben-icon-rocket.svg';
import iconTarget from '../../assets/landing/sections/ben-icon-target.svg';
import iconTeam from '../../assets/landing/sections/ben-icon-team.svg';
import iconTrophy from '../../assets/landing/sections/ben-icon-trophy.svg';
import benMobileTransition from '../../assets/landing/sections/ben-mobile-transition.svg';
import benRingA from '../../assets/landing/sections/ben-ring-a.svg';
import benRingB from '../../assets/landing/sections/ben-ring-b.svg';
import benTacticalLeft from '../../assets/landing/sections/ben-tactical-left.svg';
import benTacticalTop from '../../assets/landing/sections/ben-tactical-top.svg';
import paperLight from '../../assets/landing/textures/paper-light.webp';

type BenefitItem = {
  id: string;
  line1: string;
  line2: string;
  detail: string;
  icon: string;
  ring: string;
};

const benefitItems: readonly BenefitItem[] = [
  {
    id: 'desenvolvimento',
    line1: 'Desenvolvimento',
    line2: 'esportivo',
    detail: 'Treinos estruturados de futebol e futsal feminino com foco na evolução técnica e tática.',
    icon: iconTrophy,
    ring: benRingA,
  },
  {
    id: 'disciplina',
    line1: 'Disciplina',
    line2: 'e foco',
    detail: 'Rotina esportiva que fortalece o comprometimento, a constância e a responsabilidade.',
    icon: iconTarget,
    ring: benRingB,
  },
  {
    id: 'equipe',
    line1: 'Trabalho',
    line2: 'em equipe',
    detail: 'Cooperação, escuta e espírito coletivo construídos a cada treino e partida.',
    icon: iconTeam,
    ring: benRingB,
  },
  {
    id: 'autoestima',
    line1: 'Autoestima',
    line2: 'e confiança',
    detail: 'Um ambiente positivo para cada atleta reconhecer seu potencial dentro e fora da quadra.',
    icon: iconHeart,
    ring: benRingA,
  },
  {
    id: 'convivencia',
    line1: 'Convivência',
    line2: 'e respeito',
    detail: 'Relações saudáveis entre atletas, comissão técnica, famílias e comunidade.',
    icon: iconCommunity,
    ring: benRingB,
  },
  {
    id: 'oportunidades',
    line1: 'Novas',
    line2: 'oportunidades',
    detail: 'Acesso gratuito ao esporte como porta para novos caminhos, vivências e conquistas.',
    icon: iconRocket,
    ring: benRingB,
  },
];

export function LandingBenefits({ benefits: _benefits }: { benefits?: readonly string[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section
      id="beneficios"
      className="landing-benefits relative isolate z-[2] overflow-x-clip bg-(--blue) text-(--ice)"
      aria-labelledby="landing-benefits-title"
    >
      {/* Borda superior rasgada (tablet e desktop) — geometria oficial do Figma */}
      <svg
        viewBox="0 0 1440 58"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] z-[2] hidden h-[clamp(16px,1.8vw,28px)] w-full min-[768px]:block"
      >
        <path
          d="M0 28.8477L152.872 9.61589L424.493 4.80795L764.36 0L1031.89 19.2318L1225.71 43.2715L1440 57.6954V58H0V28.8477Z"
          fill="#192F50"
        />
      </svg>

      {/* Camada de texturas e grafismos contida na seção */}
      <div className="pointer-events-none absolute inset-0 overflow-clip" aria-hidden="true">
        <img
          src={grainTexture}
          alt=""
          className="h-full w-full object-cover opacity-[0.22] mix-blend-soft-light"
          loading="lazy"
          decoding="async"
        />
        <img
          src={paperLight}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-[0.18] mix-blend-soft-light"
          loading="lazy"
          decoding="async"
        />

        {/* Grafismos esportivos (tablet e desktop) */}
        <img src={benDiagonals} alt="" className="landing-benefits-diagonals hidden min-[768px]:block" />
        <img src={benTacticalTop} alt="" className="landing-benefits-tactical-top hidden min-[768px]:block" />
        <img src={benArrowArc} alt="" className="landing-benefits-arrow-arc hidden min-[768px]:block" />
        <img src={benTacticalLeft} alt="" className="landing-benefits-tactical-left hidden min-[768px]:block" />
        <img src={benCrosses} alt="" className="landing-benefits-crosses hidden min-[768px]:block" />
        <img src={benDotsTop} alt="" className="landing-benefits-dots-top hidden min-[768px]:block" />
        <img src={benDotsBottom} alt="" className="landing-benefits-dots-bottom hidden min-[768px]:block" />

        {/* Pinceladas secas douradas */}
        <img src={benBrushTl} alt="" className="landing-benefits-brush-tl absolute top-0 left-0" loading="lazy" decoding="async" />
        <img src={benBrushBr} alt="" className="landing-benefits-brush-br absolute right-0 bottom-0" loading="lazy" decoding="async" />
      </div>

      <div className="landing-benefits-inner relative z-[2] mx-auto">
        <h2
          id="landing-benefits-title"
          className="landing-benefits-title mx-auto text-center font-[family-name:var(--font-roboto-condensed)] font-black italic uppercase"
        >
          <span className="block text-(--ice)">Por que fazer parte</span>
          <span className="block text-(--light-gold)">do Porto FC?</span>
        </h2>

        {/* Mobile: faixas esportivas interativas */}
        <ul className="landing-benefits-mobile-list grid gap-[10px] min-[768px]:hidden">
          {benefitItems.map((item, index) => {
            const isOpen = openId === item.id;
            const fullLabel = `${item.line1} ${item.line2}`;
            return (
              <li
                key={item.id}
                className={`overflow-hidden rounded-[6px] ${index % 2 === 0 ? 'bg-[#0b172a]' : 'bg-[#284365]'}`}
              >
                <button
                  type="button"
                  className="flex min-h-[66px] w-full cursor-pointer items-center gap-[12px] px-[16px] py-[12px] text-left"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(current => (current === item.id ? null : item.id))}
                >
                  <span className="grid size-[42px] shrink-0 place-items-center rounded-full border border-(--gold)">
                    <img src={item.icon} alt="" aria-hidden="true" className="size-[26px] object-contain" />
                  </span>
                  <span className="flex-1 font-[family-name:var(--font-inter)] text-[16px]/[1.28] font-semibold text-(--ice)">
                    {fullLabel}
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`shrink-0 text-(--gold) motion-safe:transition-transform motion-safe:duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <p className="px-[16px] pb-[14px] pl-[70px] font-[family-name:var(--font-inter)] text-[14px]/[1.45] text-(--ice)/85">
                    {item.detail}
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        {/* Tablet & Desktop: grade 3×2 com selos e anéis esportivos */}
        <ul className="landing-benefits-grid hidden min-[768px]:grid">
          {benefitItems.map(item => (
            <li key={item.id} className="landing-benefit-card flex flex-col items-center text-center">
              <div className="landing-benefit-seal relative grid place-items-center rounded-full bg-(--blue)">
                <img
                  src={paperLight}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 size-full rounded-full object-cover opacity-20 mix-blend-soft-light"
                />
                <img
                  src={item.ring}
                  alt=""
                  aria-hidden="true"
                  className="landing-benefit-ring pointer-events-none absolute max-w-none"
                />
                <img
                  src={item.icon}
                  alt=""
                  aria-hidden="true"
                  className="landing-benefit-icon relative z-[1] object-contain"
                />
              </div>
              <p className="landing-benefit-label font-[family-name:var(--font-inter)] font-semibold text-(--ice)">
                <span className="block">{item.line1}</span>
                <span className="block">{item.line2}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Transição orgânica mobile para Categorias */}
      <img
        src={benMobileTransition}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[18px] w-full min-[768px]:hidden"
      />
    </section>
  );
}
