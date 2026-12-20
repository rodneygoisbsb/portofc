import type { CSSProperties } from 'react';
import { LandingMedia } from '../ui/LandingMedia';
import type { LandingCategory } from '../data/landing-content';
import { useLandingReveal } from '../hooks/useLandingReveal';

function CategoryCard({ category }: { category: LandingCategory }) {
  const reveal = useLandingReveal<HTMLElement>({ threshold: 0.15 });

  return (
    <article
      ref={reveal.ref}
      className="landing-category-card"
      data-category={category.id}
      data-tone={category.tone}
      data-reveal={reveal.revealState}
    >
      {/* Área fotográfica superior (612 × 432 ref.) — fotografia, silhueta e marca d'água independentes */}
      <div className="landing-category-stage">
        {category.watermark && (
          <span className="landing-category-watermark" aria-hidden="true">
            {category.watermark}
          </span>
        )}

        {category.watermarkSvg && (
          <span
            className="landing-category-watermark landing-category-watermark--svg"
            aria-hidden="true"
            style={
              {
                '--watermark-mask': `url("${category.watermarkSvg}")`,
              } as CSSProperties
            }
          />
        )}

        <img
          src={category.shadow}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="landing-category-shadow"
        />

        <div className="landing-category-photo">
          <LandingMedia
            image={category.image}
            width={category.width}
            height={category.height}
          />
        </div>
      </div>

      {/* Área textual inferior */}
      <div className="landing-category-body">
        <h3 className="landing-category-name">{category.title}</h3>
        <p className="landing-category-description">{category.description}</p>

        <div className="landing-category-schedule">
          <div className="landing-category-schedule-rule" aria-hidden="true" />
          <p className="landing-category-schedule-label">{category.scheduleLabel}</p>
          <p className="landing-category-schedule-value">{category.schedule}</p>
        </div>
      </div>
    </article>
  );
}

export function LandingCategories({
  categories,
}: {
  categories: readonly LandingCategory[];
}) {
  const headerReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });

  return (
    <section
      id="categorias"
      className="landing-categories"
      aria-labelledby="landing-categories-title"
    >
      <div className="landing-categories-inner">
        <div
          ref={headerReveal.ref}
          className="landing-categories-header"
          data-reveal={headerReveal.revealState}
        >
          <div className="landing-categories-kicker-wrap">
            <p className="landing-categories-kicker">CATEGORIAS</p>
            <div className="landing-categories-rule" aria-hidden="true" />
          </div>

          <h2 id="landing-categories-title" className="landing-categories-title">
            ESCOLHA A SUA.
          </h2>
        </div>

        <div className="landing-categories-grid">
          {categories.map(category => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
