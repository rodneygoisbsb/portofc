import { useEffect, useState, type CSSProperties } from 'react';
import type { LandingBenefitItem } from '../data/landing-content';
import { useLandingReveal } from '../hooks/useLandingReveal';

const MOBILE_QUERY = '(max-width: 767px)';
const MOBILE_BENEFIT_ORDER = [
  'desenvolvimento-esportivo',
  'disciplina-e-foco',
  'trabalho-em-equipe',
  'convivencia-e-respeito',
  'autoestima-e-confianca',
  'novas-oportunidades',
] as const;

function useIsMobileBenefits() {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(MOBILE_QUERY).matches : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

function BenefitCard({
  item,
  index,
}: {
  item: LandingBenefitItem;
  index: number;
}) {
  const reveal = useLandingReveal<HTMLLIElement>({ threshold: 0.15 });

  return (
    <li
      ref={reveal.ref}
      className="landing-benefit-card"
      data-size={item.size}
      data-tone={item.tone}
      data-word-scale={item.wordScale}
      data-reveal={reveal.revealState}
      style={
        {
          '--benefit-index': index,
        } as CSSProperties
      }
    >
      <div className="landing-benefit-word-slot" aria-hidden="true">
        <span className="landing-benefit-word">{item.decorativeWord}</span>
      </div>
      <h3 className="landing-benefit-title">{item.title}</h3>
      <p className="landing-benefit-description">{item.description}</p>
    </li>
  );
}

export function LandingBenefits({
  benefits,
}: {
  benefits: readonly LandingBenefitItem[];
}) {
  const titleReveal = useLandingReveal<HTMLHeadingElement>({ threshold: 0.15 });
  const isMobile = useIsMobileBenefits();

  const orderedMobileBenefits = MOBILE_BENEFIT_ORDER.map(id =>
    benefits.find(item => item.id === id),
  ).filter((item): item is LandingBenefitItem => Boolean(item));

  const firstRow = benefits.slice(0, 3);
  const secondRow = benefits.slice(3, 6);

  return (
    <section
      id="beneficios"
      className="landing-benefits"
      aria-labelledby="landing-benefits-title"
    >
      <div className="landing-benefits-inner">
        <h2
          ref={titleReveal.ref}
          id="landing-benefits-title"
          className="landing-benefits-title"
          data-reveal={titleReveal.revealState}
        >
          <span className="landing-benefits-title-prefix">
            POR QUE FAZER PARTE DO{' '}
          </span>
          <span className="landing-benefits-title-accent">PORTO FC</span>
          <span className="landing-benefits-title-accent">?</span>
        </h2>

        {isMobile ? (
          <ul className="landing-benefits-bento landing-benefits-bento--mobile">
            {orderedMobileBenefits.map((item, idx) => (
              <BenefitCard key={item.id} item={item} index={idx} />
            ))}
          </ul>
        ) : (
          <div className="landing-benefits-bento">
            <ul className="landing-benefits-row landing-benefits-row--first">
              {firstRow.map((item, idx) => (
                <BenefitCard key={item.id} item={item} index={idx} />
              ))}
            </ul>

            <ul className="landing-benefits-row landing-benefits-row--second">
              {secondRow.map((item, idx) => (
                <BenefitCard key={item.id} item={item} index={idx + 3} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
