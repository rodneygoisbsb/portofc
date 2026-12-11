import type { CSSProperties } from 'react';
import type { LandingBenefitItem } from '../data/landing-content';
import { useLandingReveal } from '../hooks/useLandingReveal';

function BenefitCard({
  item,
  index,
  mobileOrderInPair,
}: {
  item: LandingBenefitItem;
  index: number;
  mobileOrderInPair: 0 | 1;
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
          '--benefit-mobile-stagger': mobileOrderInPair,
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

        <div className="landing-benefits-bento">
          <ul className="landing-benefits-row landing-benefits-row--first">
            {firstRow.map((item, idx) => (
              <BenefitCard
                key={item.id}
                item={item}
                index={idx}
                mobileOrderInPair={idx === 2 ? 1 : 0}
              />
            ))}
          </ul>

          <ul className="landing-benefits-row landing-benefits-row--second">
            {secondRow.map((item, idx) => (
              <BenefitCard
                key={item.id}
                item={item}
                index={idx + 3}
                mobileOrderInPair={idx === 1 ? 1 : 0}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
