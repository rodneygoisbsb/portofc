import mobilePhoto from '../../assets/landing/intro/mobile-atleta.webp';
import { LandingCta } from './LandingCta';
import { LandingMedia } from './LandingMedia';
import type { LandingImage } from './landingContent';

const mobileSource = { media: '(width < 768px)', src: mobilePhoto };

export function LandingHero({ image, onInterest }: { image: LandingImage; onInterest: () => void }) {
  return (
    <section id="hero" className="landing-hero relative isolate z-[1] bg-(--navy)" aria-labelledby="landing-hero-title">
      <div className="landing-hero-stage relative isolate overflow-clip">
        <div className="landing-hero-diagonals" aria-hidden="true" />
        <div className="landing-hero-grain" aria-hidden="true" />
        <div className="landing-hero-paper" aria-hidden="true" />
        <div className="landing-hero-grafismos" aria-hidden="true" />
        <div className="landing-hero-ilustracao" aria-hidden="true" />
        <span className="landing-hero-wordmark" aria-hidden="true">Porto</span>
        <div className="landing-hero-contorno" aria-hidden="true" />
        <LandingMedia image={image} source={mobileSource} eager />
        <div className="landing-hero-shade" aria-hidden="true" />
        <div className="landing-hero-brushes" aria-hidden="true" />
        <div className="landing-hero-inner relative z-[1] mx-auto">
          <h1 id="landing-hero-title" className="landing-hero-title w-fit text-(--ice) uppercase">
            <span>Seu lugar</span>{' '}
            <span>também é</span>{' '}
            <span>na quadra.</span>
          </h1>
          <LandingCta onActivate={onInterest} arrow={false} />
          <a
            className="landing-hero-contact group/contact relative isolate overflow-hidden text-(--ice)
              [--contact-duration:400ms] motion-reduce:[--contact-duration:260ms]
              before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left
              before:scale-x-0 before:bg-(--ice) hover:before:scale-x-100 focus-visible:before:scale-x-100
              data-[mouse-hover]:before:scale-x-100 hover:text-(--navy) focus-visible:text-(--navy)
              data-[mouse-hover]:text-(--navy) motion-safe:active:scale-[.97]
              motion-safe:transition-[color,scale] motion-safe:duration-(--contact-duration) motion-safe:ease-out
              before:transition-[scale] before:duration-(--contact-duration) before:ease-[ease-out]"
            href="#contato"
            onPointerEnter={event => {
              event.currentTarget.toggleAttribute('data-mouse-hover', event.pointerType === 'mouse');
            }}
            onPointerLeave={event => {
              event.currentTarget.removeAttribute('data-mouse-hover');
            }}
          >
            <span
              aria-hidden="true"
              className="landing-hero-contact-icon size-6 bg-current min-[1200px]:size-[26.4px]
                motion-safe:group-hover/contact:translate-x-[5px] motion-safe:group-focus-visible/contact:translate-x-[5px]
                motion-safe:group-data-[mouse-hover]/contact:translate-x-[5px]
                motion-safe:transition-transform motion-safe:duration-(--contact-duration) motion-safe:ease-out"
            />
            Entrar em contato
          </a>
        </div>
      </div>
      <div className="landing-hero-transition" aria-hidden="true" />
    </section>
  );
}
