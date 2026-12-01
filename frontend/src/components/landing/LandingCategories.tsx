import type { LandingContent } from './landingContent';

export function LandingCategories({ categories }: { categories: LandingContent['categories'] }) {
  return (
    <section id="categorias" className="landing-section landing-light landing-categories" aria-labelledby="landing-categories-title">
      <div className="landing-shell">
        <div>
          <p className="landing-kicker">Categorias</p>
          <h2 id="landing-categories-title" className="landing-title">Escolha<br />a sua.</h2>
        </div>
        <div className="landing-category-grid">
          {categories.map(({ id, title, description, image }) => (
            <article key={id} className="landing-category" data-category={id} data-testid="category-card">
              <div className="landing-media">
                <div className="landing-card-photo" aria-hidden="true">
                  <img src={image.src} alt="" loading="lazy" decoding="async" />
                </div>
                <img className="landing-athlete" src={image.src} alt={image.alt} loading="lazy" decoding="async" />
              </div>
              <div className="landing-category-copy">
                <h3 className="landing-title">{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
