import { useEffect, useRef, useState } from 'react';

export type LandingRevealState = 'idle' | 'hidden' | 'visible';

export type LandingRevealOptions = {
  threshold?: number;
  rootMargin?: string;
};

/**
 * Hook reutilizável de Scroll Reveal baseado em Intersection Observer.
 * - Inicia em `idle` (conteúdo visível se JS/IO não estiver disponível).
 * - Dispara uma única vez ao atingir `threshold` (padrão 0.15 = 15% visível).
 * - Revela imediatamente se um elemento interno receber foco pelo teclado.
 * - Respeita `prefers-reduced-motion: reduce`.
 * - Compatível com Lenis Smooth Scroll.
 */
export function useLandingReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.15,
  rootMargin = '0px',
}: LandingRevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const [revealState, setRevealState] = useState<LandingRevealState>('idle');

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setRevealState('visible');
      return;
    }

    // Se o elemento já passou ou já está suficientemente visível (ex.: âncora, voltar ou reload), revela imediatamente
    const rect = element.getBoundingClientRect();
    const visibleHeight = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
    const ratio = rect.height > 0 ? visibleHeight / rect.height : 0;
    if (rect.bottom <= 0 || ratio >= threshold) {
      setRevealState('visible');
      return;
    }

    setRevealState('hidden');

    let done = false;
    function revealNow() {
      if (done) return;
      done = true;
      setRevealState('visible');
      observer.disconnect();
      element?.removeEventListener('focusin', revealNow);
    }

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealNow();
            break;
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    element.addEventListener('focusin', revealNow, { passive: true });

    return () => {
      observer.disconnect();
      element.removeEventListener('focusin', revealNow);
    };
  }, [threshold, rootMargin]);

  return { ref, revealState };
}
