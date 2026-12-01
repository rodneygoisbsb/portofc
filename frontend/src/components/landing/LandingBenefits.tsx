import { ArrowUpRight, Heart, Target, Trophy, UserRoundGroup } from 'lucide-react';

function TargetWithArrow() {
  return (
    <span className="landing-target">
      <Target strokeWidth={1.65} />
      <ArrowUpRight className="landing-target-arrow" strokeWidth={1.75} />
    </span>
  );
}

const icons = [Trophy, TargetWithArrow, UserRoundGroup, Heart];

export function LandingBenefits({ benefits }: { benefits: readonly string[] }) {
  return (
    <section id="beneficios" className="landing-section landing-benefits" aria-labelledby="landing-benefits-title">
      <div className="landing-shell landing-benefits-inner">
        <h2 id="landing-benefits-title" className="landing-title">
          Por que<br />fazer parte<br /><em>do Porto FC?</em>
        </h2>
        <ul className="landing-benefit-list">
          {benefits.map((benefit, index) => {
            const Icon = icons[index];
            const [firstLine, secondLine] = benefit.split(/ (.+)/);
            return (
              <li key={benefit}>
                <span className="landing-benefit-icon" aria-hidden="true">{Icon && <Icon strokeWidth={1.65} />}</span>
                <span>{firstLine}<br />{secondLine}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
