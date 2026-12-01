import { useState } from 'react';
import { LandingCta, type LandingCtaVariant } from './LandingCta';
import './landing-cta-demo.css';

const studies: readonly { variant: LandingCtaVariant; title: string }[] = [
  { variant: 'minimal', title: 'Esportivo minimalista' },
  { variant: 'diagonal', title: 'Esportivo diagonal' },
  { variant: 'premium', title: 'Editorial premium' },
  { variant: 'arrow', title: 'Esportivo com área para a seta' },
  { variant: 'editorial', title: 'Editorial com detalhe diagonal' },
];

const states = [
  { id: 'default', label: 'Padrão' },
  { id: 'hover', label: 'Hover' },
  { id: 'focus', label: 'Foco' },
  { id: 'active', label: 'Pressionado' },
] as const;

type PreviewState = typeof states[number]['id'];

export function LandingCtaDemo({ onInterest }: { onInterest: () => void }) {
  const [state, setState] = useState<PreviewState>('default');

  return (
    <main className="landing-shell landing-demo" data-preview-state={state}>
      <a className="landing-demo-back" href="/site">Voltar à landing</a>
      <h1 className="landing-title">Lista de interesse</h1>
      <p>Compare as cinco propostas. Os controles mostram o mesmo estado em todas elas.</p>
      <fieldset className="landing-demo-states">
        <legend>Estado dos botões</legend>
        {states.map(({ id, label }) => (
          <label key={id}>
            <input type="radio" name="cta-state" checked={state === id} onChange={() => setState(id)} />
            {label}
          </label>
        ))}
      </fieldset>
      <ul className="landing-demo-studies">
        {studies.map(({ variant, title }) => (
          <li key={variant}>
            <h2>{title}</h2>
            <LandingCta variant={variant} onActivate={onInterest} />
          </li>
        ))}
      </ul>
    </main>
  );
}
