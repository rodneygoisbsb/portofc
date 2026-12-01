import { LandingMedia } from './LandingMedia';
import type { LandingContent } from './landingContent';

export function LandingCategories({ categories }: { categories: LandingContent['categories'] }) {
  return (
    <section id="categorias" className="landing-section landing-light landing-categories" aria-labelledby="landing-categories-title">
      <div className="landing-shell">
        <p className="landing-kicker">Categorias</p>
        <h2 id="landing-categories-title" className="landing-title landing-brush">Escolha a sua.</h2>
        <div className="landing-category-grid">
          {categories.map(({ id, title, description, image }) => (
            <article key={id} className="landing-category" data-testid="category-card">
              <LandingMedia image={image} />
              <div className="landing-category-copy">
                <h3 className="landing-title landing-brush">{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
