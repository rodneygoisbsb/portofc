import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Parâmetros centralizados do Lenis Smooth Scroll (landing page /site).
 * Ajuste manualmente os valores abaixo para calibrar inércia e velocidade.
 */
export const LANDING_SMOOTH_SCROLL_CONFIG = {
  lerp: 0.06,
  wheelMultiplier: 1.2,
  smoothWheel: true,
  syncTouch: false,
  autoRaf: true,
} as const;

export function useLandingSmoothScroll() {
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;

    function destroyLenis() {
      if (!lenis) return;
      lenis.destroy();
      lenis = null;
    }

    function initLenis() {
      if (motionQuery.matches || lenis) return;

      lenis = new Lenis({
        ...LANDING_SMOOTH_SCROLL_CONFIG,
        anchors: true,
        prevent: node => {
          if (document.querySelector('dialog[open], [data-landing-modal-open="true"]')) {
            return true;
          }
          return Boolean(node.closest('dialog, [data-landing-modal-open="true"]'));
        },
      });
    }

    function handleMotionPreferenceChange(event: MediaQueryListEvent) {
      if (event.matches) {
        destroyLenis();
      } else {
        initLenis();
      }
    }

    initLenis();
    motionQuery.addEventListener('change', handleMotionPreferenceChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionPreferenceChange);
      destroyLenis();
    };
  }, []);
}
