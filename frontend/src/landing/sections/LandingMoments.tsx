import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { landingAssets, type LandingGalleryPhoto } from '../data/landing-assets';
import { useLandingReveal } from '../hooks/useLandingReveal';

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
  const triggerRef = useRef<HTMLElement | null>(null);

  const [visibleRange, setVisibleRange] = useState<[number, number]>(() => [
    total > 0 ? 1 : 0,
    Math.min(total, 2),
  ]);
  const [progressPct, setProgressPct] = useState<number>(() =>
    total > 0 ? Math.min(100, (Math.min(total, 2) / total) * 100) : 0,
  );
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(total > 1);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const headerReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });
  const galleryReveal = useLandingReveal<HTMLDivElement>({ threshold: 0.15 });

  const syncCarouselMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track || total === 0) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const scrollLeft = Math.max(0, Math.min(track.scrollLeft, maxScroll));

    setCanPrev(scrollLeft > 2);
    setCanNext(maxScroll > 2 && scrollLeft < maxScroll - 2);

    const cards = Array.from(track.querySelectorAll<HTMLElement>('.landing-moment-item'));
    if (cards.length === 0) return;

    const trackRect = track.getBoundingClientRect();
    let firstIdx = 0;
    let lastIdx = 0;
    let foundFirst = false;

    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const visibleLeft = Math.max(rect.left, trackRect.left);
      const visibleRight = Math.min(rect.right, trackRect.right);
      const visibleWidth = Math.max(0, visibleRight - visibleLeft);
      const ratio = rect.width > 0 ? visibleWidth / rect.width : 0;

      if (ratio >= 0.45) {
        if (!foundFirst) {
          firstIdx = index;
          foundFirst = true;
        }
        lastIdx = index;
      }
    });

    if (!foundFirst) {
      const originLeft = cards[0].offsetLeft;
      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;
      cards.forEach((card, index) => {
        const dist = Math.abs(card.offsetLeft - originLeft - scrollLeft);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = index;
        }
      });
      firstIdx = closestIdx;
      lastIdx = closestIdx;
    }

    if (maxScroll > 0 && scrollLeft >= maxScroll - 2) {
      lastIdx = total - 1;
    }

    const start = firstIdx + 1;
    const end = Math.max(start, lastIdx + 1);
    setVisibleRange([start, end]);

    const visibleCount = end - start + 1;
    const minFraction = Math.min(1, visibleCount / total);
    const scrollFraction = maxScroll > 0 ? scrollLeft / maxScroll : 1;
    const nextPct = (minFraction + (1 - minFraction) * scrollFraction) * 100;
    setProgressPct(Math.max(0, Math.min(100, nextPct)));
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

  function scrollByCard(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.landing-moment-item'));
    if (cards.length === 0) return;

    const trackLeft = track.getBoundingClientRect().left;
    const tolerance = 12;

    let currentIndex = cards.findIndex(
      card => card.getBoundingClientRect().left >= trackLeft - tolerance,
    );
    if (currentIndex === -1) {
      currentIndex = cards.length - 1;
    }

    const targetIndex = Math.max(0, Math.min(cards.length - 1, currentIndex + direction));
    const targetLeft =
      targetIndex === 0
        ? 0
        : Math.max(
            0,
            track.scrollLeft + (cards[targetIndex].getBoundingClientRect().left - trackLeft),
          );

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      left: targetLeft,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByCard(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollByCard(-1);
    }
  }

  function openLightbox(index: number) {
    triggerRef.current = document.activeElement as HTMLElement | null;
    setLightboxIndex(index);
    lightboxRef.current?.showModal();
  }

  function closeLightbox() {
    lightboxRef.current?.close();
    setLightboxIndex(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }

  function handleLightboxKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (total === 0) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setLightboxIndex(current => (current === null ? 0 : (current + 1) % total));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setLightboxIndex(current => (current === null ? 0 : (current - 1 + total) % total));
    }
  }

  const [rangeStart, rangeEnd] = visibleRange;
  const counterLabel =
    rangeStart === rangeEnd
      ? `${formatTwoDigits(rangeStart)} / ${total} fotos`
      : `${formatTwoDigits(rangeStart)}–${formatTwoDigits(rangeEnd)} / ${total} fotos`;

  return (
    <section
      id="momentos"
      className="landing-moments"
      aria-labelledby="landing-moments-title"
    >
      {/* Cabeçalho alinhado à grade segura */}
      <div
        ref={headerReveal.ref}
        className="landing-moments-header"
        data-reveal={headerReveal.revealState}
      >
        <div className="landing-moments-heading-group">
          <p className="landing-moments-kicker">PORTO EM CAMPO</p>
          <div className="landing-moments-rule" aria-hidden="true" />
          <h2 id="landing-moments-title" className="landing-moments-title">
            MOMENTOS REAIS.
          </h2>
          <p className="landing-moments-description">
            Treinos, jogos, convivência e conquistas que fazem parte da nossa história.
          </p>
        </div>

        <button
          type="button"
          className="landing-moments-cta-desktop"
          onClick={() => openLightbox(Math.max(0, rangeStart - 1))}
        >
          <span>VER TODAS AS FOTOS</span>
        </button>
      </div>

      {/* Carrossel horizontal com sangria à direita (estilo Netflix) */}
      <div
        ref={galleryReveal.ref}
        className="landing-moments-gallery-reveal"
        data-reveal={galleryReveal.revealState}
      >
        <div
          ref={trackRef}
          className="landing-moments-track"
          role="region"
          aria-roledescription="carrossel"
          aria-label="Galeria de momentos reais do Porto FC"
          tabIndex={0}
          onKeyDown={handleTrackKeyDown}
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
                onClick={() => openLightbox(index)}
                aria-label={`Ampliar foto ${index + 1} de ${total}: ${photo.alt}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="landing-moment-img"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Rodapé do carrossel: contador dinâmico, ação mobile, setas desktop e barra de progresso */}
        <div className="landing-moments-footer">
        <div className="landing-moments-controls">
          <p className="landing-moments-counter" aria-live="polite">
            {counterLabel}
          </p>

          <button
            type="button"
            className="landing-moments-cta-mobile"
            onClick={() => openLightbox(Math.max(0, rangeStart - 1))}
          >
            <span>VER TODAS AS FOTOS →</span>
          </button>

          <div className="landing-moments-arrows">
            <button
              type="button"
              className="landing-moments-arrow"
              aria-label="Foto anterior"
              disabled={!canPrev}
              onClick={() => scrollByCard(-1)}
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="landing-moments-arrow"
              aria-label="Próxima foto"
              disabled={!canNext}
              onClick={() => scrollByCard(1)}
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="landing-moments-progress-track" aria-hidden="true">
          <div
            className="landing-moments-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
      </div>

      {/* Lightbox acessível para visualização completa da galeria */}
      <dialog
        ref={lightboxRef}
        className="landing-moments-lightbox"
        aria-label="Galeria completa de fotos do Porto FC"
        onCancel={event => {
          event.preventDefault();
          closeLightbox();
        }}
        onKeyDown={handleLightboxKeyDown}
        onClick={event => {
          if (event.target === lightboxRef.current) {
            closeLightbox();
          }
        }}
      >
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <div className="landing-lightbox-content">
            <div className="landing-lightbox-topbar">
              <p className="landing-lightbox-counter">
                {formatTwoDigits(lightboxIndex + 1)} / {formatTwoDigits(total)} fotos
              </p>
              <button
                type="button"
                className="landing-lightbox-close"
                aria-label="Fechar galeria"
                onClick={closeLightbox}
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>

            <div className="landing-lightbox-stage">
              <img
                src={photos[lightboxIndex].src}
                alt={photos[lightboxIndex].alt}
                width={photos[lightboxIndex].width}
                height={photos[lightboxIndex].height}
                className="landing-lightbox-img"
              />
              <button
                type="button"
                className="landing-lightbox-nav landing-lightbox-nav--prev"
                aria-label="Foto anterior"
                onClick={() =>
                  setLightboxIndex(current => (current === null ? 0 : (current - 1 + total) % total))
                }
              >
                <ChevronLeft size={26} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="landing-lightbox-nav landing-lightbox-nav--next"
                aria-label="Próxima foto"
                onClick={() =>
                  setLightboxIndex(current => (current === null ? 0 : (current + 1) % total))
                }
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
