import { Fragment, useEffect, type MouseEvent, type ReactNode } from 'react';
import { landingAssets } from '../data/landing-assets';
import { previewContent, type LandingLegalDocument } from '../data/landing-content';
import { LandingFooter } from '../sections/LandingFooter';
import '../styles/landing.css';
import '../sections/landing-footer.css';
import './landing-legal.css';

const INLINE_TOKEN_REGEX = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^)\s]+\))/g;

function renderInlineContent(text: string): ReactNode[] {
  return text.split(INLINE_TOKEN_REGEX).map((token, index) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return <strong key={index}>{token.slice(2, -2)}</strong>;
    }

    const linkMatch = /^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/.exec(token);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      return (
        <a
          key={index}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="landing-legal-link"
        >
          {label}
        </a>
      );
    }

    return <Fragment key={index}>{token}</Fragment>;
  });
}

function renderLegalBlock(block: string, blockIndex: number): ReactNode {
  const lines = block
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  if (lines.length > 0 && lines.every(line => line.startsWith('- '))) {
    return (
      <ul key={blockIndex} className="landing-legal-list">
        {lines.map((line, itemIndex) => (
          <li key={itemIndex}>{renderInlineContent(line.slice(2))}</li>
        ))}
      </ul>
    );
  }

  return (
    <p key={blockIndex} className="landing-legal-section-body">
      {lines.map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 && <br />}
          {renderInlineContent(line)}
        </Fragment>
      ))}
    </p>
  );
}

export type LandingLegalPageProps = {
  documentData: LandingLegalDocument;
  onNavigate: (path: string, hash?: string) => void;
  homePath: string;
};

export function LandingLegalPage({
  documentData,
  onNavigate,
  homePath,
}: LandingLegalPageProps) {
  const { officialCrest } = landingAssets.brand;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${documentData.title} | Porto FC`;

    // Mantém páginas legais fora da indexação de buscadores na release v1.0.0
    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const createdMeta = !robotsMeta;
    const previousContent = robotsMeta?.content ?? '';
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';

    window.scrollTo({ top: 0, behavior: 'auto' });

    return () => {
      document.title = previousTitle;
      if (createdMeta) {
        robotsMeta?.remove();
      } else if (robotsMeta) {
        robotsMeta.content = previousContent;
      }
    };
  }, [documentData.title]);

  function handleBackHome(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    onNavigate(homePath);
  }

  return (
    <div className="porto-landing landing-legal-root">
      <a className="landing-skip" href="#landing-legal-main">
        Pular para o conteúdo
      </a>

      {/* Header institucional simplificado (Figma 445:56 / 445:131) */}
      <header className="landing-legal-header">
        <div className="landing-legal-header-inner">
          <a
            href={homePath}
            className="landing-legal-brand"
            aria-label="Porto FC, voltar ao site"
            onClick={handleBackHome}
          >
            <img
              src={officialCrest.src}
              alt={officialCrest.alt}
              width={42}
              height={49}
              className="landing-legal-crest"
            />
            <span className="landing-legal-wordmark">PORTO FC</span>
          </a>

          <a
            href={homePath}
            className="landing-legal-back"
            onClick={handleBackHome}
          >
            ← Voltar ao site
          </a>
        </div>
      </header>

      {/* Área de leitura institucional (max-width 900 px) */}
      <main id="landing-legal-main" className="landing-legal-main" tabIndex={-1}>
        <article className="landing-legal-article">
          <p className="landing-legal-eyebrow">{documentData.eyebrow}</p>
          <h1 className="landing-legal-title">{documentData.title}</h1>
          <p className="landing-legal-status">{documentData.statusLabel}</p>
          <div className="landing-legal-divider" aria-hidden="true" />
          <p className="landing-legal-intro">{documentData.intro}</p>

          <div className="landing-legal-sections">
            {documentData.sections.map(section => (
              <section key={section.heading} className="landing-legal-section">
                <h2 className="landing-legal-section-heading">{section.heading}</h2>
                {section.body.split('\n\n').map((block, index) => renderLegalBlock(block, index))}
              </section>
            ))}
          </div>
        </article>
      </main>

      {/* Novo rodapé institucional compartilhado */}
      <LandingFooter
        contacts={previewContent.contacts}
        onNavigate={onNavigate}
        homePath={homePath}
      />
    </div>
  );
}
