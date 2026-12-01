import { ArrowRight } from 'lucide-react';

export type LandingCtaVariant = 'minimal' | 'diagonal' | 'premium' | 'arrow' | 'editorial';

export function LandingCta({ onActivate, variant }: { onActivate: () => void; variant?: LandingCtaVariant }) {
  return (
    <button className="landing-cta" type="button" onClick={onActivate} data-variant={variant} aria-haspopup="dialog">
      <span>Entrar na lista de interesse</span>
      <ArrowRight aria-hidden="true" />
    </button>
  );
}
