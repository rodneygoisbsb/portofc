import grainTexture from '../../assets/landing/intro/desktop-granulacao.webp';
import catBrushBr from '../../assets/landing/sections/cat-brush-br.png';
import catBrushTl from '../../assets/landing/sections/cat-brush-tl.png';
import catCourtLines from '../../assets/landing/sections/cat-court-lines.svg';
import catGoldAccent from '../../assets/landing/sections/cat-gold-accent.svg';
import catPhotoAdulto from '../../assets/landing/sections/cat-photo-adulto.png';
import catPhotoSub from '../../assets/landing/sections/cat-photo-sub.png';
import catShadowAdulto from '../../assets/landing/sections/cat-shadow-adulto.svg';
import catShadowSub from '../../assets/landing/sections/cat-shadow-sub.svg';
import paperLight from '../../assets/landing/textures/paper-light.webp';
import type { LandingContent } from './landingContent';

const categoryData = {
  sub: {
    id: 'sub-15-17',
    title: 'SUB-15/17',
    watermark: '12',
    description: 'Para meninas em fase de formação e desenvolvimento esportivo.',
    photo: catPhotoSub,
    shadow: catShadowSub,
    alt: 'Atleta do Porto FC com uniforme verde número 12, vista de costas.',
  },
  adulto: {
    id: 'adulto',
    title: 'ADULTO',
    watermark: 'FC',
    description: 'Para mulheres que querem competir, se desenvolver e viver o esporte em equipe.',
    photo: catPhotoAdulto,
    shadow: catShadowAdulto,
    alt: 'Atleta da categoria adulto do Porto FC com faixa branca e uniforme escuro.',
  },
} as const;

export function LandingCategories({ categories: _categories }: { categories?: LandingContent['categories'] }) {
  return (
    <section
      id="categorias"
      className="landing-categories relative isolate overflow-clip bg-(--ice) text-(--navy) min-[768px]:bg-(--navy)"
      aria-label="Categorias — Escolha a sua"
    >
      {/* Fundo Mobile: papel granulado fino */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden min-[768px]:hidden" aria-hidden="true">
        <img src={paperLight} alt="" className="h-full w-full object-cover object-top" loading="lazy" decoding="async" />
      </div>

      {/* Fundo Tablet/Desktop: azul-marinho com granulação + plano diagonal claro com paper-light.webp */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden min-[768px]:block" aria-hidden="true">
        <img src={grainTexture} alt="" className="h-full w-full object-cover opacity-35 mix-blend-soft-light" loading="lazy" decoding="async" />
        <img src={paperLight} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.14] mix-blend-soft-light" loading="lazy" decoding="async" />
        <div className="landing-categories-light-plane absolute inset-0 bg-(--ice)">
          <img src={paperLight} alt="" className="h-full w-full object-cover object-top" loading="lazy" decoding="async" />
        </div>
        <img src={catCourtLines} alt="" className="landing-categories-court-lines absolute inset-x-[3.4%] top-[22%] h-[52%] w-[93.2%]" />
        <img src={catGoldAccent} alt="" className="landing-categories-gold-slash absolute" />
        <img src={catBrushTl} alt="" className="landing-categories-brush-tl absolute" loading="lazy" decoding="async" />
        <img src={catBrushBr} alt="" className="landing-categories-brush-br absolute" loading="lazy" decoding="async" />
      </div>

      {/* Versão Mobile (< 768px) */}
      <div className="landing-categories-mobile relative z-[2] mx-auto min-[768px]:hidden">
        <p className="font-[family-name:var(--font-inter)] text-[14px] leading-none font-bold tracking-[.28em] text-(--navy) uppercase">
          Categorias
        </p>
        <h2
          id="landing-categories-title"
          className="mt-[14px] -ml-[2px] font-[family-name:var(--font-barlow-condensed)] text-[52px] leading-none font-black italic text-(--navy) uppercase"
        >
          Escolha a sua.
        </h2>

        <div className="mt-[22px] grid gap-[22px]">
          {/* Card Sub-15/17 */}
          <article className="relative min-h-[260px] overflow-clip rounded-[8px] bg-[#dee0e0]" data-category={categoryData.sub.id} data-testid="category-card">
            <img src={paperLight} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-65 mix-blend-multiply" loading="lazy" decoding="async" />
            <span aria-hidden="true" className="pointer-events-none absolute top-[16px] left-[45%] font-[family-name:var(--font-barlow-condensed)] text-[164px] leading-none font-black italic text-(--blue) opacity-12">
              {categoryData.sub.watermark}
            </span>
            <div className="pointer-events-none absolute right-[-10px] bottom-0 h-[268px] w-[195px]">
              <img src={categoryData.sub.shadow} alt="" aria-hidden="true" className="absolute right-[-6px] bottom-[12px] h-[225px] w-[183px]" />
              <img src={categoryData.sub.photo} alt={categoryData.sub.alt} className="relative z-[1] h-full w-full object-contain object-bottom" loading="lazy" decoding="async" />
            </div>
            <div className="relative z-[2] max-w-[180px] pt-[42px] pr-[8px] pb-[28px] pl-[16px]">
              <h3 className="font-[family-name:var(--font-barlow-condensed)] text-[37px] leading-none font-black italic text-(--navy) uppercase">
                {categoryData.sub.title}
              </h3>
              <div className="mt-[8px] h-[3px] w-[43px] bg-(--gold)" aria-hidden="true" />
              <p className="mt-[17px] font-[family-name:var(--font-inter)] text-[15px]/[1.4] font-medium text-(--navy)">
                {categoryData.sub.description}
              </p>
            </div>
          </article>

          {/* Card Adulto */}
          <article className="relative min-h-[260px] overflow-clip rounded-[8px] bg-(--navy)" data-category={categoryData.adulto.id} data-testid="category-card">
            <img src={paperLight} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.16] mix-blend-soft-light" loading="lazy" decoding="async" />
            <span aria-hidden="true" className="pointer-events-none absolute top-[16px] left-[45%] font-[family-name:var(--font-barlow-condensed)] text-[164px] leading-none font-black italic text-(--ice) opacity-12">
              {categoryData.adulto.watermark}
            </span>
            <div className="pointer-events-none absolute right-[-10px] bottom-0 h-[267px] w-[195px]">
              <img src={categoryData.adulto.shadow} alt="" aria-hidden="true" className="absolute right-[2px] bottom-[8px] h-[244px] w-[145px]" />
              <img src={categoryData.adulto.photo} alt={categoryData.adulto.alt} className="relative z-[1] h-full w-full object-contain object-bottom" loading="lazy" decoding="async" />
            </div>
            <div className="relative z-[2] max-w-[180px] pt-[42px] pr-[8px] pb-[28px] pl-[16px]">
              <h3 className="font-[family-name:var(--font-barlow-condensed)] text-[37px] leading-none font-black italic text-(--ice) uppercase">
                {categoryData.adulto.title}
              </h3>
              <div className="mt-[8px] h-[3px] w-[43px] bg-(--gold)" aria-hidden="true" />
              <p className="mt-[17px] font-[family-name:var(--font-inter)] text-[15px]/[1.4] font-medium text-(--ice)">
                {categoryData.adulto.description}
              </p>
            </div>
          </article>
        </div>

        <p className="mt-[27px] text-center font-[family-name:var(--font-barlow-condensed)] text-[24px] leading-none font-black italic text-(--navy) uppercase">
          Duas categorias. Um só Porto.
        </p>
      </div>

      {/* Versão Tablet & Desktop (>= 768px) */}
      <div className="landing-categories-desktop relative z-[2] hidden min-[768px]:flex min-[768px]:flex-col min-[768px]:justify-between">
        <div className="landing-categories-header flex items-start justify-between">
          <div>
            <p className="landing-categories-kicker font-[family-name:var(--font-inter)] font-bold tracking-[.28em] text-(--navy) uppercase">
              Categorias
            </p>
            <h2 className="landing-categories-title font-[family-name:var(--font-barlow-condensed)] font-black italic leading-none text-(--navy) uppercase">
              Escolha a sua.
            </h2>
          </div>
          <p className="landing-categories-tagline text-right font-[family-name:var(--font-barlow-condensed)] font-black italic leading-none text-(--gold) uppercase">
            <span className="block">Duas categorias.</span>
            <span className="block">Um só Porto.</span>
          </p>
        </div>

        <div className="landing-categories-columns grid grid-cols-2 items-end">
          {/* Coluna Esquerda: Sub-15/17 */}
          <article className="landing-category-col landing-category-col--sub relative flex flex-col" data-category={categoryData.sub.id}>
            <div className="landing-category-visual relative">
              <span aria-hidden="true" className="landing-category-watermark landing-category-watermark--sub pointer-events-none absolute font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic text-(--blue)">
                {categoryData.sub.watermark}
              </span>
              <div className="landing-category-figure landing-category-figure--sub relative mx-auto">
                <img src={categoryData.sub.shadow} alt="" aria-hidden="true" className="landing-category-shadow landing-category-shadow--sub pointer-events-none absolute" />
                <img src={categoryData.sub.photo} alt={categoryData.sub.alt} className="relative z-[1] h-full w-full object-contain object-bottom" loading="lazy" decoding="async" />
              </div>
            </div>
            <div className="landing-category-copy relative z-[2]">
              <h3 className="landing-category-name font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic text-(--navy) uppercase">
                {categoryData.sub.title}
              </h3>
              <p className="landing-category-desc font-[family-name:var(--font-inter)] font-medium text-(--navy)">
                {categoryData.sub.description}
              </p>
            </div>
          </article>

          {/* Coluna Direita: Adulto */}
          <article className="landing-category-col landing-category-col--adulto relative flex flex-col" data-category={categoryData.adulto.id}>
            <div className="landing-category-visual relative">
              <span aria-hidden="true" className="landing-category-watermark landing-category-watermark--adulto pointer-events-none absolute font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic text-(--blue)">
                {categoryData.adulto.watermark}
              </span>
              <div className="landing-category-figure landing-category-figure--adulto relative mx-auto">
                <img src={categoryData.adulto.shadow} alt="" aria-hidden="true" className="landing-category-shadow landing-category-shadow--adulto pointer-events-none absolute" />
                <img src={categoryData.adulto.photo} alt={categoryData.adulto.alt} className="relative z-[1] h-full w-full object-contain object-bottom" loading="lazy" decoding="async" />
              </div>
            </div>
            <div className="landing-category-copy relative z-[2]">
              <h3 className="landing-category-name font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic text-(--ice) uppercase">
                {categoryData.adulto.title}
              </h3>
              <p className="landing-category-desc font-[family-name:var(--font-inter)] font-medium text-(--ice)">
                {categoryData.adulto.description}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
