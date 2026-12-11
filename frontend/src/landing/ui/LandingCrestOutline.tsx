import { landingAssets } from '../data/landing-assets';

export function LandingCrestOutline({ className }: { className?: string }) {
  const { crown, shield, football, laurelLeft, laurelRight } = landingAssets.brand.crestOutline;

  return (
    <span
      className={className ? `landing-crest-outline ${className}` : 'landing-crest-outline'}
      aria-hidden="true"
    >
      <span className="landing-crest-layer landing-crest-layer--crown">
        <span className="landing-crest-bleed">
          <img src={crown} alt="" className="landing-crest-img" />
        </span>
      </span>
      <span className="landing-crest-layer landing-crest-layer--shield">
        <span className="landing-crest-bleed">
          <img src={shield} alt="" className="landing-crest-img" />
        </span>
      </span>
      <span className="landing-crest-layer landing-crest-layer--football">
        <span className="landing-crest-bleed">
          <img src={football} alt="" className="landing-crest-img" />
        </span>
      </span>
      <span className="landing-crest-layer landing-crest-layer--laurel-left">
        <span className="landing-crest-bleed">
          <img src={laurelLeft} alt="" className="landing-crest-img" />
        </span>
      </span>
      <span className="landing-crest-layer landing-crest-layer--laurel-right">
        <span className="landing-crest-bleed">
          <img src={laurelRight} alt="" className="landing-crest-img" />
        </span>
      </span>
    </span>
  );
}
