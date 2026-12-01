import { ArrowRight, UsersRound } from 'lucide-react';

export function LandingCta({ onActivate }: { onActivate: () => void }) {
  return (
    <button className="landing-cta" type="button" onClick={onActivate} aria-haspopup="dialog">
      <UsersRound aria-hidden="true" />
      <span>Entrar na lista de interesse</span>
      <ArrowRight aria-hidden="true" />
    </button>
  );
}
