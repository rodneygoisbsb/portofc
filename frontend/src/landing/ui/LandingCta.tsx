import { ArrowRight } from 'lucide-react';

export function LandingCta({
  onActivate,
  arrow = true,
  label = 'Entrar na lista de interesse',
  className,
}: {
  onActivate: () => void;
  arrow?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <button
      className={className ? `landing-cta ${className}` : 'landing-cta'}
      type="button"
      onClick={onActivate}
      aria-haspopup="dialog"
    >
      <span>{label}</span>
      {arrow && <ArrowRight aria-hidden="true" />}
    </button>
  );
}
