import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { landingAssets, type LandingGalleryPhoto } from '../data/landing-assets';
import { useLandingReveal } from '../hooks/useLandingReveal';

const DRAG_THRESHOLD_PX = 6;
const SUPPRESS_CLICK_MS = 180;

function formatTwoDigits(value: number) {
  return String(value).padStart(2, '0');
}

export function LandingMoments({
  photos = landingAssets.gallery.photos,
}: {
  photos?: readonly LandingGalleryPhoto[];
}) {
  const total = photos.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const openedViaKeyboardRef = useRef(false);

  const dragStateRef = useRef({
    pointerId: -1,
    isMouseDown: false,
    isDragging: false,
    startX: 0,
    startScrollLeft: 0,
    suppressClickUntil: 0,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const headerReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });
  const galleryReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });

  const syncCarouselMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track || total === 0) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const scrollLeft = Math.max(0, Math.min(track.scrollLeft, maxScroll));

    if (total <= 1 || maxScroll <= 2) {
      setActiveIndex(0);
      return;
    }

    if (scrollLeft <= 2) {
      setActiveIndex(0);
      return;
    }

    if (scrollLeft >= maxScroll - 2) {
      setActiveIndex(total - 1);
      return;
    }

    const scrollFraction = scrollLeft / maxScroll;
    const nextIndex = Math.round(scrollFraction * (total - 1));
    setActiveIndex(Math.max(0, Math.min(total - 1, nextIndex)));
  }, [total]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    function scheduleSync() {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          syncCarouselMetrics();
        });
      }
    }

    syncCarouselMetrics();
    track.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync);
    return () => {
      track.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [syncCarouselMetrics]);

  // Bloqueia a rolagem do fundo enquanto o lightbox estiver aberto
  useEffect(() => {
    if (lightboxIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxIndex]);

  // Move o foco para o botão de fechamento ao abrir a ampliação
  const isLightboxOpen = lightboxIndex !== null;
  useEffect(() => {
    if (isLightboxOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isLightboxOpen]);

  function scrollToIndex(targetIndex: number) {
    const track = trackRef.current;
    if (!track || total <= 1) return;

    const clamped = Math.max(0, Math.min(total - 1, targetIndex));
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft = (clamped / (total - 1)) * maxScroll;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setActiveIndex(clamped);
    track.scrollTo({
      left: targetLeft,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToIndex(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToIndex(activeIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      scrollToIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      scrollToIndex(total - 1);
    }
  }

  function handleTrackPointerDown(event: PointerEvent<HTMLDivElement>) {
    // Arraste por ponteiro somente para mouse; dispositivos touch mantêm swipe nativo
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      pointerId: event.pointerId,
      isMouseDown: true,
      isDragging: false,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      suppressClickUntil: dragStateRef.current.suppressClickUntil,
    };
  }

  function handleTrackPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.isMouseDown || event.pointerId !== state.pointerId) return;
    const track = trackRef.current;
    if (!track) return;

    const deltaX = event.clientX - state.startX;
    if (!state.isDragging) {
      if (Math.abs(deltaX) < DRAG_THRESHOLD_PX) return;
      state.isDragging = true;
      setIsDragging(true);
      try {
        track.setPointerCapture(event.pointerId);
      } catch {
        // Ignora caso o ponteiro já tenha sido liberado
      }
    }

    event.preventDefault();
    track.scrollLeft = state.startScrollLeft - deltaX;
  }

  function finishMouseDrag(pointerId?: number) {
    const state = dragStateRef.current;
    if (!state.isMouseDown) return;
    if (pointerId !== undefined && pointerId !== state.pointerId) return;

    const track = trackRef.current;
    if (state.isDragging) {
      state.suppressClickUntil = performance.now() + SUPPRESS_CLICK_MS;
      if (track && state.pointerId >= 0) {
        try {
          if (track.hasPointerCapture(state.pointerId)) {
            track.releasePointerCapture(state.pointerId);
          }
        } catch {
          // Ignora
        }
      }
    }

    state.isMouseDown = false;
    state.isDragging = false;
    state.pointerId = -1;
    setIsDragging(false);
  }

  function openLightbox(index: number, event: MouseEvent<HTMLButtonElement>) {
    if (performance.now() < dragStateRef.current.suppressClickUntil) {
      return;
    }
    openedViaKeyboardRef.current = event.detail === 0;
    triggerRef.current = event.currentTarget;
    setLightboxIndex(index);
    if (lightboxRef.current && !lightboxRef.current.open) {
      lightboxRef.current.showModal();
    }
  }

  function closeLightbox(viaKeyboard = false) {
    if (lightboxRef.current?.open) {
      lightboxRef.current.close();
    }
    setLightboxIndex(null);

    const shouldRestoreFocus = viaKeyboard || openedViaKeyboardRef.current;
    const trigger = triggerRef.current;
    triggerRef.current = null;
    openedViaKeyboardRef.current = false;

    if (shouldRestoreFocus) {
      trigger?.focus({ preventScroll: true });
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  function showPrevPhoto() {
    if (total === 0) return;
    setLightboxIndex(current => (current === null ? 0 : (current - 1 + total) % total));
  }

  function showNextPhoto() {
    if (total === 0) return;
    setLightboxIndex(current => (current === null ? 0 : (current + 1) % total));
  }

  function handleLightboxKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (total === 0) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showNextPhoto();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showPrevPhoto();
    }
  }

  const activeNumber = total > 0 ? activeIndex + 1 : 0;
  const counterLabel = `${formatTwoDigits(activeNumber)} / ${formatTwoDigits(total)} fotos`;
  const segmentWidthPct = total > 0 ? 100 / total : 100;
  const segmentTranslatePct = activeIndex * 100;

  return (
    <section
      id="momentos"
      className="landing-moments"
      aria-labelledby="landing-moments-title"
    >
      {/* Cabeçalho alinhado à grade segura (Figma 507:280 / 507:400) */}
      <div
        ref={headerReveal.ref}
        className="landing-moments-header"
        data-reveal={headerReveal.revealState}
      >
        <div className="landing-moments-heading-group">
          <p className="landing-moments-kicker">PORTO EM QUADRA</p>
          <div className="landing-moments-rule" aria-hidden="true" />
          <h2 id="landing-moments-title" className="landing-moments-title">
            MOMENTOS REAIS.
          </h2>
          <p className="landing-moments-description">
            Treinos, jogos, convivência e conquistas que fazem parte da nossa história.
          </p>
        </div>
      </div>

      {/* Trilho horizontal de fotografias (Figma 507:287 / 507:404) */}
      <div
        ref={galleryReveal.ref}
        className="landing-moments-gallery-reveal"
        data-reveal={galleryReveal.revealState}
      >
        <div
          ref={trackRef}
          className="landing-moments-track"
          data-dragging={isDragging ? 'true' : 'false'}
          role="region"
          aria-roledescription="carrossel"
          aria-label="Galeria de momentos reais do Porto FC"
          tabIndex={0}
          onKeyDown={handleTrackKeyDown}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={event => finishMouseDrag(event.pointerId)}
          onPointerCancel={event => finishMouseDrag(event.pointerId)}
          onLostPointerCapture={event => finishMouseDrag(event.pointerId)}
        >
          <div className="landing-moments-rail">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                className="landing-moment-item"
                data-reveal-initial={index < 3 ? 'true' : undefined}
                style={
                  index < 3
                    ? ({ '--moment-reveal-index': index } as CSSProperties)
                    : undefined
                }
                onClick={event => openLightbox(index, event)}
                aria-label={`Ampliar foto ${index + 1} de ${total}: ${photo.alt}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading={index < 3 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  className="landing-moment-img"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Contador centralizado e barra de progresso com segmento deslizante */}
        <div className="landing-moments-footer">
          <p className="landing-moments-counter" aria-live="polite">
            {counterLabel}
          </p>

          <div className="landing-moments-progress-track" aria-hidden="true">
            <div
              className="landing-moments-progress-segment"
              style={{
                width: `${segmentWidthPct}%`,
                transform: `translateX(${segmentTranslatePct}%)`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Ampliação em tela inteira (Figma 510:280 Desktop / 510:305 Mobile) */}
      <dialog
        ref={lightboxRef}
        className="landing-moments-lightbox"
        aria-label="Ampliação da fotografia do Porto FC"
        onCancel={event => {
          event.preventDefault();
          closeLightbox(true);
        }}
        onKeyDown={handleLightboxKeyDown}
        onClick={event => {
          if (
            event.target === lightboxRef.current ||
            (event.target instanceof HTMLElement &&
              event.target.classList.contains('landing-lightbox-stage'))
          ) {
            closeLightbox(false);
          }
        }}
      >
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <div className="landing-lightbox-stage">
            <button
              ref={closeButtonRef}
              type="button"
              className="landing-lightbox-close"
              aria-label="Fechar ampliação"
              onClick={event => closeLightbox(event.detail === 0)}
            >
              FECHAR ×
            </button>

            <div className="landing-lightbox-frame">
              <img
                src={photos[lightboxIndex].src}
                alt={photos[lightboxIndex].alt}
                width={photos[lightboxIndex].width}
                height={photos[lightboxIndex].height}
                draggable={false}
                className="landing-lightbox-img"
              />
              <button
                type="button"
                className="landing-lightbox-nav landing-lightbox-nav--prev"
                aria-label="Foto anterior"
                onClick={showPrevPhoto}
              >
                <ChevronLeft size={26} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="landing-lightbox-nav landing-lightbox-nav--next"
                aria-label="Próxima foto"
                onClick={showNextPhoto}
              >
                <ChevronRight size={26} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
