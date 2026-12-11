import { landingAssets } from '../data/landing-assets';
import { LandingMedia } from '../ui/LandingMedia';
import type { LandingImage } from '../data/landing-content';
import { useLandingReveal } from '../hooks/useLandingReveal';

export function LandingTeam({ image }: { image?: LandingImage }) {
  const sceneImage: LandingImage = {
    src: landingAssets.community.sceneBackground.src,
    alt: image?.alt ?? landingAssets.community.sceneBackground.alt,
  };

  const cutoutImage: LandingImage = {
    src: landingAssets.community.groupCutout.src,
    alt: '',
  };

  const { width, height } = landingAssets.community;
  const stageReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });
  const bandReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });

  return (
    <section
      id="equipe"
      className="landing-team"
      aria-labelledby="landing-team-title"
    >
      {/* Palco principal cinematográfico (1440 × 978 ref. desktop / topo + foto mobile) */}
      <div
        ref={stageReveal.ref}
        className="landing-team-stage"
        data-reveal={stageReveal.revealState}
      >
        {/* Camada 2: Cenário fotográfico independente (412:973 / 403:144) */}
        <div className="landing-team-scene">
          <LandingMedia image={sceneImage} width={width} height={height} />
        </div>

        {/* Camada 3: Degradê de integração superior (384:114) */}
        <div className="landing-team-gradient" aria-hidden="true" />

        {/* Camada 4: Marcador e tipografia monumental PERTENCER (384:115 e 384:116) */}
        <div className="landing-team-header">
          <p className="landing-team-kicker">ORGULHO EM</p>
          <h2 id="landing-team-title" className="landing-team-title">
            PERTENCER
          </h2>
        </div>

        {/* Camada 5: Recorte transparente do grupo sobreposto à tipografia no desktop (386:3520) */}
        <div className="landing-team-cutout" aria-hidden="true">
          <LandingMedia image={cutoutImage} width={width} height={height} />
        </div>
      </div>

      {/* Faixa editorial inferior reta (40% dourado / 60% azul petróleo no desktop; empilhada no mobile) */}
      <div
        ref={bandReveal.ref}
        className="landing-team-band"
        data-reveal={bandReveal.revealState}
      >
        <div className="landing-team-band-gold">
          <p className="landing-team-band-statement landing-team-band-statement--mobile">
            MAIS QUE ESPORTE. UMA REDE DE APOIO.
          </p>
          <p className="landing-team-band-statement landing-team-band-statement--desktop">
            <span>MAIS QUE ESPORTE</span>
            <span>UMA REDE DE APOIO.</span>
          </p>
        </div>

        <div className="landing-team-band-blue">
          <p className="landing-team-band-heading">
            JUNTOS, DENTRO E FORA DA QUADRA.
          </p>
          <p className="landing-team-band-description landing-team-band-description--mobile">
            Atletas, famílias e comunidade caminham juntos, em um ambiente seguro, acolhedor e respeitoso.
          </p>
          <p className="landing-team-band-description landing-team-band-description--desktop">
            Atletas, famílias e comunidade caminham juntos, em um ambiente seguro, acolhedor e respeitoso, com acompanhamento da equipe técnica.
          </p>
        </div>
      </div>
    </section>
  );
}
