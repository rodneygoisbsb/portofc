import { useEffect } from 'react';
import { getPublicApiBaseUrl } from './interest-api';

export type BackendAvailabilityState = 'idle' | 'warming' | 'ready' | 'unavailable';

export interface BackendHealthCheckResult {
  ok: boolean;
  status: number;
  state: BackendAvailabilityState;
  transient: boolean;
}

/** Timeout por tentativa compatível com cold start do plano gratuito do Render (~1 min). */
export const COLD_START_TIMEOUT_MS = 65_000;
/** Orçamento total máximo de espera compartilhado entre retentativas durante o envio (~90 s). */
export const SUBMIT_TOTAL_WAIT_BUDGET_MS = 90_000;
/** Intervalo periódico de verificação enquanto o formulário está aberto e a aba visível (5 min). */
export const FORM_KEEP_ALIVE_INTERVAL_MS = 5 * 60 * 1000;
/** Janela de deduplicação para evitar disparos duplicados no React Strict Mode. */
const INITIAL_WARMUP_DEDUP_MS = 15_000;
/** Janela em que uma resposta 200 válida recente dispensa novo health check antes do envio. */
const READY_FRESHNESS_MS = 4 * 60 * 1000;
/** Intervalos progressivos entre retentativas para falhas transitórias. */
const PROGRESSIVE_RETRY_DELAYS_MS = [1_000, 2_000, 4_000, 8_000, 10_000] as const;

let currentState: BackendAvailabilityState = 'idle';
let inFlightCheck: Promise<BackendHealthCheckResult> | null = null;
let lastSuccessAt: number | null = null;
let lastInitialWarmupAt: number | null = null;

type AvailabilityListener = (state: BackendAvailabilityState) => void;
const listeners = new Set<AvailabilityListener>();

function setAvailabilityState(next: BackendAvailabilityState): void {
  if (currentState === next) return;
  currentState = next;
  listeners.forEach(listener => listener(next));
}

export function getBackendAvailabilityState(): BackendAvailabilityState {
  return currentState;
}

export function subscribeBackendAvailability(listener: AvailabilityListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isBackendRecentlyReady(now = Date.now()): boolean {
  return (
    currentState === 'ready' &&
    lastSuccessAt !== null &&
    now - lastSuccessAt < READY_FRESHNESS_MS
  );
}

function isJsonContentType(contentType: string | null): boolean {
  return Boolean(contentType && contentType.toLowerCase().includes('application/json'));
}

function isValidUpPayload(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return false;
  }
  const record = payload as Record<string, unknown>;
  return record.status === 'UP' && record.database === 'UP';
}

function isTransientHttpStatus(status: number): boolean {
  return status === 0 || status === 429 || status === 502 || status === 503 || status === 504;
}

/**
 * Executa GET /api/health com deduplicação single-flight e validação estrita:
 * considera disponível somente mediante HTTP 200, Content-Type JSON e status/database UP.
 */
export function checkBackendHealth(options?: {
  force?: boolean;
  timeoutMs?: number;
}): Promise<BackendHealthCheckResult> {
  const force = options?.force ?? false;
  const timeoutMs = Math.max(100, options?.timeoutMs ?? COLD_START_TIMEOUT_MS);

  if (inFlightCheck) {
    return inFlightCheck;
  }

  if (!force && isBackendRecentlyReady()) {
    return Promise.resolve({ ok: true, status: 200, state: 'ready', transient: false });
  }

  setAvailabilityState('warming');

  const url = `${getPublicApiBaseUrl()}/api/health`;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const requestPromise = (async (): Promise<BackendHealthCheckResult> => {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type');
      if (response.status === 200) {
        if (!isJsonContentType(contentType)) {
          // Resposta 200 HTML/texto (ex.: página intermediária de proxy/cold start) não representa disponibilidade
          setAvailabilityState('unavailable');
          return { ok: false, status: 200, state: 'unavailable', transient: true };
        }

        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          setAvailabilityState('unavailable');
          return { ok: false, status: 200, state: 'unavailable', transient: true };
        }

        if (isValidUpPayload(payload)) {
          lastSuccessAt = Date.now();
          setAvailabilityState('ready');
          return { ok: true, status: 200, state: 'ready', transient: false };
        }

        setAvailabilityState('unavailable');
        return { ok: false, status: 200, state: 'unavailable', transient: true };
      }

      setAvailabilityState('unavailable');
      return {
        ok: false,
        status: response.status,
        state: 'unavailable',
        transient: isTransientHttpStatus(response.status),
      };
    } catch {
      setAvailabilityState('unavailable');
      return { ok: false, status: 0, state: 'unavailable', transient: true };
    } finally {
      window.clearTimeout(timeoutId);
      inFlightCheck = null;
    }
  })();

  inFlightCheck = requestPromise;
  return requestPromise;
}

/**
 * Dispara inicialização antecipada do backend assim que a landing page é aberta,
 * sem bloquear renderização e sem duplicar requisições no React Strict Mode.
 */
export function warmupBackendOnLandingOpen(): void {
  const now = Date.now();
  if (inFlightCheck) return;
  if (lastInitialWarmupAt !== null && now - lastInitialWarmupAt < INITIAL_WARMUP_DEDUP_MS) {
    return;
  }
  lastInitialWarmupAt = now;
  void checkBackendHealth({ force: false, timeoutMs: COLD_START_TIMEOUT_MS });
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

/**
 * Garante que o backend esteja disponível antes de enviar o pré-cadastro,
 * compartilhando um orçamento total de ~90 s entre retentativas com backoff progressivo
 * apenas para falhas transitórias. Erros permanentes (4xx exceto 429) interrompem de imediato.
 */
export async function ensureBackendReadyForSubmit(options?: {
  onWarming?: () => void;
  totalBudgetMs?: number;
}): Promise<BackendHealthCheckResult> {
  if (isBackendRecentlyReady()) {
    return { ok: true, status: 200, state: 'ready', transient: false };
  }

  const totalBudgetMs = options?.totalBudgetMs ?? SUBMIT_TOTAL_WAIT_BUDGET_MS;
  const deadline = Date.now() + totalBudgetMs;

  let warmingNotified = false;
  const notifyWarming = () => {
    if (!warmingNotified) {
      warmingNotified = true;
      options?.onWarming?.();
    }
  };

  if (inFlightCheck || currentState === 'warming') {
    notifyWarming();
  }

  const warmingTimer = window.setTimeout(notifyWarming, 250);

  try {
    let lastResult: BackendHealthCheckResult = {
      ok: false,
      status: 0,
      state: 'unavailable',
      transient: true,
    };
    let attemptIndex = 0;

    while (true) {
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        break;
      }

      lastResult = await checkBackendHealth({
        force: attemptIndex > 0,
        timeoutMs: Math.min(COLD_START_TIMEOUT_MS, remainingMs),
      });

      if (lastResult.ok || !lastResult.transient) {
        return lastResult;
      }

      const remainingAfterAttempt = deadline - Date.now();
      if (remainingAfterAttempt <= 0) {
        break;
      }

      notifyWarming();
      const baseDelay =
        PROGRESSIVE_RETRY_DELAYS_MS[
          Math.min(attemptIndex, PROGRESSIVE_RETRY_DELAYS_MS.length - 1)
        ];
      const sleepMs = Math.min(baseDelay, remainingAfterAttempt);
      attemptIndex += 1;

      if (sleepMs <= 0) {
        break;
      }
      await sleep(sleepMs);
    }

    return lastResult;
  } finally {
    window.clearTimeout(warmingTimer);
  }
}

/**
 * Enquanto o formulário estiver aberto e a aba visível, verifica a disponibilidade
 * a cada 5 minutos. Interrompe imediatamente ao fechar o formulário ou ocultar a aba.
 */
export function useFormBackendKeepAlive(isFormOpen: boolean): void {
  useEffect(() => {
    if (!isFormOpen) return;

    let intervalId: number | null = null;

    const stopPolling = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const startPolling = () => {
      if (intervalId !== null) return;
      if (document.visibilityState !== 'visible') return;
      intervalId = window.setInterval(() => {
        if (document.visibilityState !== 'visible') {
          stopPolling();
          return;
        }
        void checkBackendHealth({ force: true, timeoutMs: COLD_START_TIMEOUT_MS });
      }, FORM_KEEP_ALIVE_INTERVAL_MS);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (!isBackendRecentlyReady()) {
          void checkBackendHealth({ force: true, timeoutMs: COLD_START_TIMEOUT_MS });
        }
        startPolling();
      } else {
        stopPolling();
      }
    };

    if (document.visibilityState === 'visible') {
      startPolling();
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isFormOpen]);
}
