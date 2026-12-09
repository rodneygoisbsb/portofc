import grainTexture from '../../assets/landing/intro/desktop-granulacao.webp';
import stepsBrushBr from '../../assets/landing/sections/steps-brush-br.png';
import iconList from '../../assets/landing/sections/steps-icon-list.svg';
import iconPre from '../../assets/landing/sections/steps-icon-pre.svg';
import paperLight from '../../assets/landing/textures/paper-light.webp';

const enrollmentSteps = [
  {
    number: '1',
    title: 'Lista de interesse',
    description: 'Manifeste seu interesse agora e seja a primeira a saber das novidades.',
    icon: iconList,
  },
  {
    number: '2',
    title: 'Pré-matrícula',
    description: 'Quando as inscrições forem abertas, a pré-matrícula será realizada e estará sujeita à aprovação, conforme os critérios do projeto.',
    icon: iconPre,
  },
] as const;

const ribbonPhrase = Array.from({ length: 14 }, () => 'PORTO FC FEMININO').join('   •   ');

export function LandingSteps() {
  return (
    <section
      id="como-funciona"
      className="landing-steps relative isolate overflow-clip bg-(--navy) text-(--ice)"
      aria-labelledby="landing-steps-title"
    >
      {/* Fundo escuro com granulação compartilhada */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src={grainTexture} alt="" className="h-full w-full object-cover opacity-[0.22] mix-blend-soft-light" loading="lazy" decoding="async" />
        <img src={paperLight} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.14] mix-blend-soft-light" loading="lazy" decoding="async" />
      </div>

      {/* Painel dourado diagonal (topo no mobile, esquerda no tablet/desktop) */}
      <div className="landing-steps-gold-panel pointer-events-none absolute inset-0 bg-(--gold)" aria-hidden="true">
        <img src={paperLight} alt="" className="h-full w-full object-cover opacity-[0.26] mix-blend-multiply" loading="lazy" decoding="async" />
      </div>

      {/* Faixa editorial de transição 06/07 (tablet e desktop) */}
      <div
        className="landing-steps-transition pointer-events-none relative z-[3] hidden overflow-clip min-[768px]:block"
        aria-hidden="true"
      >
        <div className="landing-steps-transition-paper absolute inset-0 bg-(--ice)">
          <img src={paperLight} alt="" className="h-full w-full object-cover object-top" loading="lazy" decoding="async" />
        </div>
        <div className="landing-steps-ribbon relative flex h-[38px] items-center overflow-hidden border-y border-(--navy)/47 bg-(--ice)">
          <img
            src={paperLight}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.28] mix-blend-multiply"
            loading="lazy"
            decoding="async"
          />
          <p className="relative z-[1] whitespace-nowrap font-[family-name:var(--font-inter)] text-[16px] leading-none font-bold text-(--navy)/50">
            {ribbonPhrase}
          </p>
        </div>
      </div>

      {/* Pincelada dourada canto inferior direito (tablet e desktop) */}
      <img
        src={stepsBrushBr}
        alt=""
        aria-hidden="true"
        className="landing-steps-brush-br pointer-events-none absolute right-0 bottom-0 hidden min-[768px]:block"
        loading="lazy"
        decoding="async"
      />

      <div className="landing-steps-inner relative z-[2] mx-auto">
        {/* Coluna / Bloco Dourado: COMO FUNCIONA? 100% GRATUITO */}
        <div className="landing-steps-highlight text-(--navy)">
          <h2
            id="landing-steps-title"
            className="landing-steps-title font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic uppercase"
          >
            <span className="min-[768px]:block">Como </span>
            <span className="min-[768px]:block">funciona?</span>
          </h2>
          <p className="landing-steps-percent font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic uppercase">
            100%
          </p>
          <p className="landing-steps-free font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic uppercase">
            Gratuito
          </p>
          <p className="landing-steps-note font-[family-name:var(--font-inter)] font-medium">
            Participação sem custo, com foco social e na formação integral.
          </p>
        </div>

        {/* Coluna / Bloco Azul-Marinho: O CAMINHO DA INSCRIÇÃO */}
        <div className="landing-steps-path">
          <p className="landing-steps-kicker font-[family-name:var(--font-inter)] font-bold tracking-[.12em] text-(--light-gold) uppercase min-[768px]:tracking-[.28em] min-[768px]:text-(--gold)">
            O caminho da inscrição
          </p>

          <ol className="landing-steps-list relative">
            {/* Linha pontilhada vertical */}
            <span className="landing-steps-rail pointer-events-none absolute" aria-hidden="true" />

            {enrollmentSteps.map(step => (
              <li key={step.number} className="landing-step-item relative">
                {/* Mobile: círculo numerado dourado */}
                <span
                  aria-hidden="true"
                  className="landing-step-badge relative z-[1] grid size-[38px] shrink-0 place-items-center rounded-full bg-(--gold) font-[family-name:var(--font-barlow-condensed)] text-[27px] leading-none font-black italic text-(--navy) min-[768px]:hidden"
                >
                  {step.number}
                </span>

                {/* Tablet & Desktop: ponto dourado na linha de quadra */}
                <span
                  aria-hidden="true"
                  className="landing-step-dot hidden shrink-0 rounded-full bg-(--gold) min-[768px]:block"
                />

                <div className="landing-step-body flex-1">
                  <div className="landing-step-head flex items-center">
                    <img
                      src={step.icon}
                      alt=""
                      aria-hidden="true"
                      className="landing-step-icon hidden shrink-0 object-contain min-[768px]:block"
                    />
                    <h3 className="landing-step-title font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic text-(--ice) uppercase">
                      {step.title}
                    </h3>
                  </div>
                  <p className="landing-step-desc font-[family-name:var(--font-inter)] font-medium text-(--ice)">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
