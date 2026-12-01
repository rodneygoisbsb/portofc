import { MapPin } from 'lucide-react';
import type { LandingContent } from './landingContent';

type PracticalProps = Pick<LandingContent, 'schedule' | 'faq'>;

export function LandingPractical({ schedule, faq }: PracticalProps) {
  return (
    <section id="informacoes" className="landing-section landing-light landing-practical" aria-labelledby="landing-info-title">
      <div className="landing-shell landing-practical-inner">
        <div>
          <p className="landing-kicker">Informações práticas</p>
          <h2 id="landing-info-title" className="landing-title landing-brush">Locais, horários e dúvidas.</h2>
          {schedule?.length ? (
            <dl className="landing-venue">
              {schedule.map(({ label, detail }) => (
                <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
              ))}
            </dl>
          ) : (
            <p className="landing-venue"><MapPin aria-hidden="true" /> Locais e dias a confirmar. Horários a confirmar.</p>
          )}
        </div>
        <div className="landing-faq">
          {faq.map(({ question, answer }) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}
