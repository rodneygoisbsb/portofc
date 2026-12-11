import { useEffect, useState, type MouseEvent } from 'react';
import { landingAssets } from '../data/landing-assets';
import { LandingCta } from '../ui/LandingCta';

type HeaderScrollState = 'top' | 'visible' | 'hidden';

const TRANSPARENT_TOP_PX = 8;
const TOP_PROTECTION_PX = 100;
const HIDE_DISTANCE_PX = 180;
const HIDE_DURATION_MS = 180;
const SHOW_DISTANCE_PX = 160;
const SHOW_DURATION_MS = 200;
const GESTURE_PAUSE_RESET_MS = 450;
const SCROLL_NOISE_PX = 2;

const navLinks = [
  { id: 'projeto', label: 'O Projeto' },
  { id: 'categorias', label: 'Categorias' },
  { id: 'como-funciona', label: 'Como Funciona' },
  { id: 'contato', label: 'Contato' },
] as const;

export function LandingHeader({ onInterest }: { onInterest: () => void }) {
  const [scrollState, setScrollState] = useState<HeaderScrollState>(() =>
    typeof window !== 'undefined' && window.scrollY > TRANSPARENT_TOP_PX ? 'visible' : 'top',
  );

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY);
    let currentState: HeaderScrollState = lastY > TRANSPARENT_TOP_PX ? 'visible' : 'top';
    let lastDirection: -1 | 0 | 1 = 0;
    let accumulatedDistance = 0;
    let gestureStartTime = 0;
    let lastEventTime = 0;
    let rafId = 0;

    function resetGesture() {
      lastDirection = 0;
      accumulatedDistance = 0;
      gestureStartTime = 0;
      lastEventTime = 0;
    }

    function updateState(nextState: HeaderScrollState) {
      if (nextState === currentState) return;
      currentState = nextState;
      setScrollState(nextState);
    }

    function syncScrollState() {
      rafId = 0;
      const now = performance.now();
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastY;
      lastY = currentY;

      if (currentY <= TRANSPARENT_TOP_PX) {
        resetGesture();
        updateState('top');
        return;
      }

      if (Math.abs(delta) < SCROLL_NOISE_PX) {
        if (currentY <= TOP_PROTECTION_PX) {
          updateState('visible');
        }
        return;
      }

      const direction: -1 | 1 = delta > 0 ? 1 : -1;
      const pausedTooLong =
        lastEventTime > 0 && now - lastEventTime > GESTURE_PAUSE_RESET_MS;

      if (direction !== lastDirection || pausedTooLong || gestureStartTime === 0) {
        lastDirection = direction;
        accumulatedDistance = Math.abs(delta);
        gestureStartTime = now;
        lastEventTime = now;
      } else {
        accumulatedDistance += Math.abs(delta);
        lastEventTime = now;
      }

      if (currentY <= TOP_PROTECTION_PX) {
        updateState('visible');
        return;
      }

      const sustainedMs = now - gestureStartTime;

      if (
        lastDirection === 1 &&
        accumulatedDistance >= HIDE_DISTANCE_PX &&
        sustainedMs >= HIDE_DURATION_MS
      ) {
        resetGesture();
        updateState('hidden');
      } else if (
        lastDirection === -1 &&
        accumulatedDistance >= SHOW_DISTANCE_PX &&
        sustainedMs >= SHOW_DURATION_MS
      ) {
        resetGesture();
        updateState('visible');
      }
    }

    function handleScroll() {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(syncScrollState);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  function handleBrandClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  return (
    <header className="landing-header" data-scroll-state={scrollState}>
      <div className="landing-header-inner">
        <a
          className="landing-header-brand"
          href="#hero"
          aria-label="Porto FC, voltar ao início"
          onClick={handleBrandClick}
        >
          <img
            src={landingAssets.brand.officialCrest.src}
            alt=""
            aria-hidden="true"
            width={51}
            height={65}
            className="landing-header-crest"
            loading="eager"
            decoding="sync"
          />
          <span className="landing-header-wordmark" aria-hidden="true">
            PORTO FC
          </span>
        </a>

        <nav className="landing-header-nav" aria-label="Navegação principal">
          {navLinks.map(({ id, label }) => (
            <a
              key={id}
              className="landing-header-link"
              href={`#${id}`}
            >
              <span className="landing-header-link-label">{label}</span>
            </a>
          ))}
        </nav>

        <div className="landing-header-actions">
          <LandingCta
            label="Lista de interesse"
            arrow={false}
            className="landing-header-cta"
            onActivate={onInterest}
          />
        </div>
      </div>
    </header>
  );
}
