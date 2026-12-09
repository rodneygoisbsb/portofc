import { ArrowRight } from 'lucide-react';

export type LandingCtaVariant = 'minimal' | 'diagonal' | 'premium' | 'arrow' | 'editorial';

export function LandingCta({ onActivate, variant, arrow, mouseHoverEffect = false }: {
  onActivate: () => void;
  variant?: LandingCtaVariant;
  arrow?: string | false;
  mouseHoverEffect?: boolean;
}) {
  return (
    <button
      className={mouseHoverEffect
        ? `landing-cta group hover:scale-[1.04] data-[mouse-hover]:scale-[1.04]
          active:scale-[.97] data-[mouse-hover]:active:scale-[.97]
          motion-safe:transition-[scale,background-color] motion-safe:duration-[220ms] motion-safe:ease-[ease]`
        : 'landing-cta'}
      type="button"
      onClick={onActivate}
      onPointerEnter={mouseHoverEffect ? event => {
        event.currentTarget.toggleAttribute('data-mouse-hover', event.pointerType === 'mouse');
      } : undefined}
      onPointerLeave={mouseHoverEffect ? event => {
        event.currentTarget.removeAttribute('data-mouse-hover');
      } : undefined}
      data-variant={variant}
      aria-haspopup="dialog"
    >
      <span>Entrar na lista de interesse</span>
      {arrow === undefined && <ArrowRight aria-hidden="true" />}
      {arrow && (
        <img
          className={mouseHoverEffect
            ? 'motion-safe:transition-transform motion-safe:duration-[220ms] motion-safe:ease-[ease] motion-safe:group-hover:translate-x-[5px] motion-safe:group-data-[mouse-hover]:translate-x-[5px]'
            : undefined}
          src={arrow}
          alt=""
          width="18"
          height="16"
        />
      )}
    </button>
  );
}
