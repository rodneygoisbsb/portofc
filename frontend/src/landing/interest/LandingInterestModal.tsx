import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import { X } from 'lucide-react';
import {
  subscribeBackendAvailability,
  useFormBackendKeepAlive,
} from './backend-warmup';
import {
  getInterestCategoryOption,
  type InterestStepId,
} from './interest-form-config';
import { useInterestForm } from './useInterestForm';
import { InterestStepCategory } from './InterestStepCategory';
import { InterestStepDetails } from './InterestStepDetails';
import { InterestStepProfile } from './InterestStepProfile';
import { InterestStepReview } from './InterestStepReview';
import { InterestStepConfirmation } from './InterestStepConfirmation';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getStepProgress(step: InterestStepId): { label: string; filledSegments: number } {
  switch (step) {
    case 'category':
      return { label: 'ETAPA 1 DE 4', filledSegments: 1 };
    case 'details':
      return { label: 'ETAPA 2 DE 4', filledSegments: 2 };
    case 'profile':
      return { label: 'ETAPA 3 DE 4', filledSegments: 3 };
    case 'review':
      return { label: 'ETAPA 4 DE 4', filledSegments: 4 };
    case 'confirmation':
      return { label: 'LISTA DE INTERESSE', filledSegments: 4 };
  }
}

export function LandingInterestModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const form = useInterestForm();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const dragStartYRef = useRef<number | null>(null);

  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  const finalizeClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const duration = reducedMotion ? 0 : isMobile ? 320 : 280;

    setShowDiscardConfirm(false);
    setDragOffsetY(0);

    if (duration === 0) {
      setIsRendered(false);
      setIsClosing(false);
      form.reset();
      onClose();
      return;
    }

    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsRendered(false);
      setIsClosing(false);
      form.reset();
      onClose();
    }, duration);
  }, [form, onClose]);

  const requestClose = useCallback(() => {
    if (form.submitStatus === 'submitting') return;
    if (form.isDirty && !showDiscardConfirm) {
      setShowDiscardConfirm(true);
      return;
    }
    finalizeClose();
  }, [finalizeClose, form.isDirty, form.submitStatus, showDiscardConfirm]);

  // Mantém verificação periódica a cada 5 min somente enquanto o formulário está aberto e a aba visível
  useFormBackendKeepAlive(isOpen);

  // Carrega a configuração pública da API sempre que o modal é aberto
  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    void form.loadConfig(controller.signal);
    return () => controller.abort();
  }, [isOpen, form.loadConfig]);

  // Se o backend finalizar o cold start enquanto o modal está aberto, sincroniza a configuração
  useEffect(() => {
    if (!isOpen) return;
    return subscribeBackendAvailability(state => {
      if (state === 'ready' && form.config.status !== 'ready') {
        void form.loadConfig();
      }
    });
  }, [isOpen, form.config.status, form.loadConfig]);

  // Ciclo de abertura e retorno de foco ao CTA de origem
  useEffect(() => {
    if (isOpen) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setIsClosing(false);
      setShowDiscardConfirm(false);
      setDragOffsetY(0);
      setIsRendered(true);
    } else if (isRendered) {
      setIsRendered(false);
      setIsClosing(false);
      setShowDiscardConfirm(false);
      setDragOffsetY(0);
    }
  }, [isOpen, isRendered]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Restaura o foco ao elemento que abriu o modal após desmontar
  useEffect(() => {
    if (!isRendered && !isOpen && openerRef.current) {
      const target = openerRef.current;
      openerRef.current = null;
      window.requestAnimationFrame(() => {
        target.focus({ preventScroll: true });
      });
    }
  }, [isOpen, isRendered]);

  // Bloqueio de rolagem do fundo + compatibilidade com Lenis
  useEffect(() => {
    if (!isRendered) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isRendered]);

  const requestCloseRef = useRef(requestClose);
  useEffect(() => {
    requestCloseRef.current = requestClose;
  }, [requestClose]);

  // Foco inicial executado somente uma vez ao abrir o modal
  useEffect(() => {
    if (!isRendered) return;

    const focusTimer = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      const firstInteractive = Array.from(focusables).find(
        el => !el.classList.contains('interest-close-btn'),
      );
      (firstInteractive ?? panel).focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(focusTimer);
    };
  }, [isRendered]);

  // Focus trap e fechamento com Escape (sem roubar o foco durante a digitação)
  useEffect(() => {
    if (!isRendered) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (showDiscardConfirm) {
          setShowDiscardConfirm(false);
        } else {
          requestCloseRef.current();
        }
        return;
      }

      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;

      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRendered, showDiscardConfirm]);

  // Reposiciona scroll interno ao topo ao trocar de etapa
  useEffect(() => {
    if (!isRendered) return;
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [form.step, isRendered]);

  // Gesto de arrastar para baixo restrito exclusivamente à área do puxador mobile
  function handleDragStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) return;
    dragStartYRef.current = event.touches[0].clientY;
  }

  function handleDragMove(event: TouchEvent<HTMLDivElement>) {
    if (dragStartYRef.current === null || event.touches.length !== 1) return;
    const deltaY = event.touches[0].clientY - dragStartYRef.current;
    if (deltaY > 0) {
      setDragOffsetY(deltaY);
    }
  }

  function handleDragEnd() {
    if (dragStartYRef.current === null) return;
    dragStartYRef.current = null;
    if (dragOffsetY >= 80) {
      setDragOffsetY(0);
      requestClose();
    } else {
      setDragOffsetY(0);
    }
  }

  if (!isRendered) return null;

  const progress = getStepProgress(form.step);
  const selectedCategoryOption = getInterestCategoryOption(
    form.values.category,
    form.config.categories,
  );

  return (
    <div
      className="interest-modal-backdrop"
      data-landing-modal-open="true"
      data-state={isClosing ? 'closing' : 'open'}
      data-lenis-prevent
      onMouseDown={event => {
        if (event.target === event.currentTarget) {
          requestClose();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="interest-modal-panel"
        data-state={isClosing ? 'closing' : 'open'}
        data-dragging={dragOffsetY > 0 ? 'true' : 'false'}
        data-lenis-prevent
        style={
          dragOffsetY > 0
            ? { transform: `translateY(${dragOffsetY}px)` }
            : undefined
        }
      >
        {/* Puxador exclusivo do Bottom Sheet mobile (não interfere na rolagem interna) */}
        <div
          className="interest-sheet-handle"
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
          onTouchCancel={handleDragEnd}
          aria-hidden="true"
        >
          <span className="interest-sheet-handle-bar" />
        </div>

        <div className="interest-modal-header">
          <p className="interest-progress-label">{progress.label}</p>
          <button
            type="button"
            className="interest-close-btn"
            aria-label="Fechar formulário de lista de interesse"
            disabled={form.submitStatus === 'submitting'}
            onClick={requestClose}
          >
            <X size={22} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="interest-progress" aria-label={progress.label}>
          <div className="interest-progress-track" aria-hidden="true">
            {[1, 2, 3, 4].map(segment => (
              <span
                key={segment}
                className="interest-progress-segment"
                data-active={segment <= progress.filledSegments ? 'true' : 'false'}
              />
            ))}
          </div>
        </div>

        <div
          ref={bodyRef}
          className="interest-modal-body"
          data-lenis-prevent
        >
          <div
            key={form.step}
            className="interest-step-stage"
            data-direction={form.direction}
          >
            {form.step === 'category' && (
              <InterestStepCategory
                titleId={titleId}
                categories={form.config.categories}
                habilitado={form.config.habilitado}
                configErrorMessage={form.config.errorMessage}
                selectedCategory={form.values.category}
                error={form.errors.category}
                onRetryConfig={() => void form.loadConfig()}
                onSelect={form.selectCategory}
                onContinue={form.goFromCategoryToDetails}
              />
            )}

            {form.step === 'details' && selectedCategoryOption && (
              <InterestStepDetails
                titleId={titleId}
                categoryOption={selectedCategoryOption}
                values={form.values}
                errors={form.errors}
                onChangeAthleteName={form.setAthleteName}
                onChangeBirthDate={form.setBirthDate}
                onChangeGuardianName={form.setGuardianName}
                onChangeWhatsapp={form.setWhatsapp}
                onChangeGuardian={form.setIsLegalGuardian}
                onBack={form.goBack}
                onContinue={form.goFromDetailsToProfile}
              />
            )}

            {form.step === 'profile' && (
              <InterestStepProfile
                titleId={titleId}
                values={form.values}
                errors={form.errors}
                onChangePlayedFutsal={form.setPlayedFutsal}
                onChangeCourtPosition={form.setCourtPosition}
                onBack={form.goBack}
                onContinue={form.goFromProfileToReview}
              />
            )}

            {form.step === 'review' && selectedCategoryOption && (
              <InterestStepReview
                titleId={titleId}
                categoryOption={selectedCategoryOption}
                values={form.values}
                errors={form.errors}
                submitStatus={form.submitStatus}
                submitNoticeMessage={form.submitNoticeMessage}
                submitErrorMessage={form.submitErrorMessage}
                canSubmit={form.canSubmit}
                onChangePrivacy={form.setAcceptedPrivacy}
                onBack={form.goBack}
                onSubmit={form.submit}
              />
            )}

            {form.step === 'confirmation' && (
              <InterestStepConfirmation
                titleId={titleId}
                message={form.confirmationMessage}
                onClose={finalizeClose}
              />
            )}
          </div>
        </div>

        {showDiscardConfirm && (
          <div
            className="interest-discard-overlay"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`${titleId}-discard-title`}
          >
            <div className="interest-discard-card">
              <h3
                id={`${titleId}-discard-title`}
                className="interest-discard-title"
              >
                DESCARTAR PREENCHIMENTO?
              </h3>
              <p className="interest-discard-text">
                Os dados preenchidos ainda não foram enviados e serão limpos se você sair agora.
              </p>
              <div className="interest-discard-actions">
                <button
                  type="button"
                  className="interest-btn interest-btn--primary"
                  onClick={() => setShowDiscardConfirm(false)}
                >
                  CONTINUAR PREENCHENDO
                </button>
                <button
                  type="button"
                  className="interest-btn interest-btn--danger"
                  onClick={finalizeClose}
                >
                  DESCARTAR
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
