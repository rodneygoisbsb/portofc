import { LandingCta } from './LandingCta';

const links = [
  { id: 'projeto', text: 'O Projeto' },
  { id: 'categorias', text: 'Categorias' },
  { id: 'como-funciona', text: 'Como Funciona' },
  { id: 'contato', text: 'Contato' },
];

export function LandingHeader({ onInterest }: { onInterest: () => void }) {
  return (
    <header className="landing-header">
      <div className="landing-shell landing-header-inner">
        <a className="landing-brand" href="#hero">
          <span className="landing-brand-mark">
            <img className="landing-crest" src="/logo.png" alt="" width="415" height="527" />
          </span>
          <span className="landing-brand-copy">
            <strong>PORTO FC</strong>
            <small>Projeto social esportivo</small>
          </span>
        </a>
        <nav aria-label="Menu principal">
          {links.map(({ id, text }) => <a key={id} href={'#' + id}>{text}</a>)}
        </nav>
        <LandingCta onActivate={onInterest} />
      </div>
    </header>
  );
}
