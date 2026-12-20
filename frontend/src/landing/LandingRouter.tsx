import { useCallback, useEffect, useState } from 'react';
import { previewContent, type LandingLegalSlug } from './data/landing-content';
import { LandingPage } from './LandingPage';
import { LandingLegalPage } from './pages/LandingLegalPage';

const LEGAL_SLUGS = new Set<LandingLegalSlug>([
  'politica-de-privacidade',
  'termos-de-uso',
  'politica-de-cookies',
]);

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function getLegalSlugFromPath(pathname: string): LandingLegalSlug | null {
  const slug = normalizePath(pathname).slice(1) as LandingLegalSlug;
  return LEGAL_SLUGS.has(slug) ? slug : null;
}

export function isLandingRoute(pathname: string): boolean {
  const normalized = normalizePath(pathname);
  return normalized === '/site' || getLegalSlugFromPath(normalized) !== null;
}

export function LandingRouter({ homePath = '/' }: { homePath?: string }) {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    function handlePopState() {
      setPathname(normalizePath(window.location.pathname));
    }

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback((targetPath: string, hash?: string) => {
    const nextPath = normalizePath(targetPath);
    const nextUrl = hash ? `${nextPath}#${hash}` : nextPath;

    if (normalizePath(window.location.pathname) !== nextPath) {
      window.history.pushState(null, '', nextUrl);
      setPathname(nextPath);
    } else if (hash) {
      window.history.replaceState(null, '', nextUrl);
    }

    if (hash) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const targetEl = document.getElementById(hash);
          if (targetEl) {
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            targetEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
          }
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const legalSlug = getLegalSlugFromPath(pathname);
  if (legalSlug) {
    return (
      <LandingLegalPage
        documentData={previewContent.legalDocuments[legalSlug]}
        onNavigate={navigate}
        homePath={homePath}
      />
    );
  }

  return <LandingPage onNavigate={navigate} homePath={homePath} />;
}

export default LandingRouter;
