import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import grainTexture from '../../assets/landing/intro/desktop-granulacao.webp';
import paperLight from '../../assets/landing/textures/paper-light.webp';

const treatedModules = import.meta.glob<string>(
  '../../assets/landing/galeria/imagens-tratadas/*.jpeg',
  { eager: true, import: 'default' },
);

type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
};

const preferredOrder = ['04', '17', '05', '09', '16', '01', '02', '03', '06', '07', '08', '10', '11', '12', '13', '14', '15'];

function formatTwo(value: number) {
  return String(value).padStart(2, '0');
}

export function LandingMoments() {
  const photos = useMemo<GalleryPhoto[]>(() => {
    const byKey = new Map<string, string>();
    Object.entries(treatedModules).forEach(([path, src]) => {
      const match = path.match(/(\d+)\.jpeg$/);
      if (match) byKey.set(match[1], src);
    });

    const orderedKeys = [
      ...preferredOrder.filter(key => byKey.has(key)),
      ...[...byKey.keys()].filter(key => !preferredOrder.includes(key)).sort(),
    ];

    return orderedKeys.map((key, index) => ({
      id: key,
      src: byKey.get(key)!,
      alt: `Registro real do Porto FC em quadra — foto ${index + 1}`,
    }));
  }, []);

  const total = photos.length;
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [page, setPage] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);

  const pageStart = page * pageSize;
  const pagePhotos = photos.slice(pageStart, pageStart + pageSize);
  const displayPhotos = pagePhotos.length === pageSize
    ? pagePhotos
    : [...pagePhotos, ...photos.slice(0, Math.max(0, pageSize - pagePhotos.length))];

  const rangeStart = total ? pageStart + 1 : 0;
  const rangeEnd = Math.min(total, pageStart + pageSize);
  const remaining = Math.max(0, total - rangeEnd);

  // Mobile ordering starts with photo 16 (matching Figma mobile) followed by the rest
  const mobilePhotos = useMemo(() => {
    const idx16 = photos.findIndex(item => item.id === '16');
    if (idx16 <= 0) return photos;
    return [photos[idx16], ...photos.slice(0, idx16), ...photos.slice(idx16 + 1)];
  }, [photos]);

  function openLightbox(index: number) {
    setLightboxIndex(index);
    lightboxRef.current?.showModal();
  }

  function closeLightbox() {
    lightboxRef.current?.close();
    setLightboxIndex(null);
  }

  function handleMobileScroll() {
    const el = carouselRef.current;
    if (!el || total === 0) return;
    const cardStep = 322; // 310px card + 12px gap
    const next = Math.min(total - 1, Math.max(0, Math.round(el.scrollLeft / cardStep)));
    setMobileIndex(next);
  }

  const mobileProgressPct = total > 0 ? ((mobileIndex + 1) / total) * 100 : 0;

  return (
    <section
      id="momentos"
      className="landing-moments relative isolate overflow-clip bg-(--navy) text-(--ice) min-[768px]:bg-(--ice) min-[768px]:text-(--navy)"
      aria-labelledby="landing-moments-title"
    >
      {/* Textura Mobile (sobre fundo azul-marinho) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden min-[768px]:hidden" aria-hidden="true">
        <img src={grainTexture} alt="" className="h-full w-full object-cover opacity-[0.2] mix-blend-soft-light" loading="lazy" decoding="async" />
        <img src={paperLight} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.14] mix-blend-soft-light" loading="lazy" decoding="async" />
      </div>

      {/* Textura Tablet/Desktop (papel granulado fino) */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden min-[768px]:block" aria-hidden="true">
        <img src={paperLight} alt="" className="h-full w-full object-cover object-top" loading="lazy" decoding="async" />
      </div>

      <div className="landing-moments-inner relative z-[2] mx-auto">
        <p className="landing-moments-kicker font-[family-name:var(--font-inter)] leading-none font-bold tracking-[.28em] text-(--light-gold) uppercase min-[768px]:text-(--navy)">
          Porto em campo
        </p>
        <h2
          id="landing-moments-title"
          className="landing-moments-title font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic text-(--ice) uppercase min-[768px]:text-(--navy)"
        >
          Momentos reais.
        </h2>
        <div className="landing-moments-rule bg-(--gold)" aria-hidden="true" />
        <p className="landing-moments-subtitle font-[family-name:var(--font-inter)] font-normal text-(--ice) min-[768px]:text-(--navy)">
          Treinos, jogos, convivência e conquistas que fazem parte da nossa história.
        </p>

        {/* Mobile (< 768px): carrossel horizontal */}
        <div className="mt-[22px] min-[768px]:hidden">
          <div
            ref={carouselRef}
            onScroll={handleMobileScroll}
            className="landing-moments-carousel -mr-[24px] flex snap-x snap-mandatory gap-[12px] overflow-x-auto pr-[24px] pb-[8px]"
            aria-label="Galeria de fotos do Porto FC"
          >
            {mobilePhotos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => openLightbox(photos.findIndex(p => p.id === photo.id))}
                className="relative size-[310px] shrink-0 snap-start overflow-hidden rounded-[4px] bg-(--blue) text-left"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] bg-(--gold)" aria-hidden="true" />
                <span className="sr-only">Ampliar foto {idx + 1}</span>
              </button>
            ))}
          </div>

          <p className="mt-[16px] font-[family-name:var(--font-inter)] text-[14px]/[1.4] text-(--ice)">
            Deslize para ver mais fotos
          </p>
          <div className="mt-[14px] h-[3px] w-full overflow-hidden bg-(--blue)" aria-hidden="true">
            <div
              className="h-full bg-(--gold) transition-[width] duration-200"
              style={{ width: `${mobileProgressPct}%` }}
            />
          </div>
          <p className="mt-[12px] font-[family-name:var(--font-inter)] text-[14px] leading-none font-bold text-(--light-gold)">
            {formatTwo(mobileIndex + 1)} / {formatTwo(total)}
          </p>
        </div>

        {/* Tablet & Desktop (>= 768px): mosaico assimétrico 4 cards + barra de navegação */}
        <div className="hidden min-[768px]:block">
          <div className="landing-moments-mosaic grid">
            {/* Slot 1: grande à esquerda */}
            {displayPhotos[0] && (
              <button
                type="button"
                onClick={() => openLightbox(pageStart % total)}
                className="landing-moment-card landing-moment-card--lead group relative cursor-pointer overflow-hidden rounded-[5px] bg-(--navy) text-left"
              >
                <img
                  src={displayPhotos[0].src}
                  alt={displayPhotos[0].alt}
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] bg-(--gold) min-[1200px]:h-[5px]" aria-hidden="true" />
              </button>
            )}

            {/* Coluna direita: 1 superior largo + 2 inferiores */}
            <div className="landing-moments-right-col grid">
              {displayPhotos[1] && (
                <button
                  type="button"
                  onClick={() => openLightbox((pageStart + 1) % total)}
                  className="landing-moment-card landing-moment-card--wide group relative cursor-pointer overflow-hidden rounded-[5px] bg-(--navy) text-left"
                >
                  <img
                    src={displayPhotos[1].src}
                    alt={displayPhotos[1].alt}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] bg-(--gold) min-[1200px]:h-[5px]" aria-hidden="true" />
                </button>
              )}

              <div className="landing-moments-bottom-pair grid grid-cols-2">
                {displayPhotos[2] && (
                  <button
                    type="button"
                    onClick={() => openLightbox((pageStart + 2) % total)}
                    className="landing-moment-card group relative cursor-pointer overflow-hidden rounded-[5px] bg-(--navy) text-left"
                  >
                    <img
                      src={displayPhotos[2].src}
                      alt={displayPhotos[2].alt}
                      className="h-full w-full object-cover object-top"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] bg-(--gold) min-[1200px]:h-[5px]" aria-hidden="true" />
                  </button>
                )}

                {displayPhotos[3] && (
                  <button
                    type="button"
                    onClick={() => (remaining > 0 ? openLightbox(rangeEnd < total ? rangeEnd : 0) : openLightbox((pageStart + 3) % total))}
                    className="landing-moment-card group relative cursor-pointer overflow-hidden rounded-[5px] bg-(--navy) text-left"
                  >
                    <img
                      src={displayPhotos[3].src}
                      alt={displayPhotos[3].alt}
                      className="h-full w-full object-cover object-top"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] bg-(--gold) min-[1200px]:h-[5px]" aria-hidden="true" />
                    {remaining > 0 && (
                      <span className="absolute inset-0 flex flex-col items-center justify-center bg-(--navy)/90 text-center text-(--ice)">
                        <span className="landing-moments-more-count font-[family-name:var(--font-barlow-condensed)] leading-none font-black italic">
                          +{remaining}
                        </span>
                        <span className="landing-moments-more-label mt-[6px] font-[family-name:var(--font-inter)] font-bold tracking-[.06em] uppercase">
                          Mais fotos
                        </span>
                      </span>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Barra de navegação da galeria */}
          <div className="landing-moments-nav grid grid-cols-[1fr_auto_1fr] items-center">
            <p className="landing-moments-counter font-[family-name:var(--font-inter)] font-bold text-(--navy)">
              {formatTwo(rangeStart)}–{formatTwo(rangeEnd)} / {total} fotos
            </p>
            <button
              type="button"
              onClick={() => openLightbox(pageStart)}
              className="landing-moments-all cursor-pointer font-[family-name:var(--font-barlow-condensed)] font-bold italic text-(--navy) uppercase hover:text-(--blue)"
            >
              Ver todas as fotos
            </button>
            <div className="flex items-center justify-end gap-[12px]">
              <button
                type="button"
                aria-label="Fotos anteriores"
                onClick={() => setPage(current => (current - 1 + totalPages) % totalPages)}
                className="landing-moments-arrow grid cursor-pointer place-items-center rounded-[5px] bg-(--navy) text-(--gold) hover:bg-(--blue)"
              >
                <ChevronLeft size={24} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Próximas fotos"
                onClick={() => setPage(current => (current + 1) % totalPages)}
                className="landing-moments-arrow grid cursor-pointer place-items-center rounded-[5px] bg-(--navy) text-(--gold) hover:bg-(--blue)"
              >
                <ChevronRight size={24} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox acessível para visualização de todas as fotos reais */}
      <dialog
        ref={lightboxRef}
        className="landing-moments-lightbox m-auto max-h-[92vh] w-[min(94vw,1080px)] overflow-hidden rounded-[10px] border border-(--gold)/40 bg-(--navy) p-4 text-(--ice) backdrop:bg-[#050c17]/85"
        aria-label="Galeria completa de fotos do Porto FC"
        onCancel={closeLightbox}
      >
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="font-[family-name:var(--font-inter)] text-sm font-bold text-(--light-gold)">
                {formatTwo(lightboxIndex + 1)} / {formatTwo(total)} fotos
              </p>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Fechar galeria"
                className="grid size-[40px] cursor-pointer place-items-center rounded-[6px] bg-(--blue) text-(--ice) hover:bg-(--gold) hover:text-(--navy)"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex aspect-[16/10] max-h-[68vh] items-center justify-center overflow-hidden rounded-[6px] bg-(--ink)">
              <img
                src={photos[lightboxIndex].src}
                alt={photos[lightboxIndex].alt}
                className="h-full w-full object-contain"
              />
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => setLightboxIndex(i => (i === null ? 0 : (i - 1 + total) % total))}
                className="absolute left-3 grid size-[44px] cursor-pointer place-items-center rounded-[6px] bg-(--navy)/85 text-(--gold) hover:bg-(--navy)"
              >
                <ChevronLeft size={24} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() => setLightboxIndex(i => (i === null ? 0 : (i + 1) % total))}
                className="absolute right-3 grid size-[44px] cursor-pointer place-items-center rounded-[6px] bg-(--navy)/85 text-(--gold) hover:bg-(--navy)"
              >
                <ChevronRight size={24} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
