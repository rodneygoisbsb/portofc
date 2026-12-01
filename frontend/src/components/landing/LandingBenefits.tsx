import { Heart, Target, Trophy, UsersRound } from 'lucide-react';

const icons = [Trophy, Target, UsersRound, Heart];

export function LandingBenefits({ benefits }: { benefits: readonly string[] }) {
  return (
    <section id="beneficios" className="landing-section landing-benefits" aria-labelledby="landing-benefits-title">
      <div className="landing-shell landing-benefits-inner">
        <h2 id="landing-benefits-title" className="landing-title landing-brush">Por que fazer parte <em>do Porto FC?</em></h2>
        <ul className="landing-benefit-list">
          {benefits.map((benefit, index) => {
            const Icon = icons[index];
            return <li key={benefit}>{Icon && <Icon aria-hidden="true" strokeWidth={1.6} />}<span>{benefit}</span></li>;
          })}
        </ul>
      </div>
    </section>
  );
}
