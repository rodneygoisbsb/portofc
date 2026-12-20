import { useEffect } from 'react';
import { getPublicApiBaseUrl } from './interest-api';

export type BackendAvailabilityState = 'idle' | 'warming' | 'ready' | 'unavailable';

export interface BackendHealthCheckResult {
  ok: boolean;
  status: number;
  state: BackendAvailabilityState;
  transient: boolean;
}

/** Timeout por tentativa individual para evitar conexões presas sem abortar o ciclo inteiro. */
export const PER_ATTEMPT_TIMEOUT_MS = 45_000;
/** Orçamento total de espera para cold start do plano gratuito do Render (até 240 s). */
export const WARMUP_TOTAL_BUDGET_MS = 240_000;
/** Limite explícito de tentativas dentro de um mesmo ciclo de aquecimento (cobre até ~232 s mesmo com 503 imediato). */
export const MAX_WARMUP_ATTEMPTS = 16;
/** Intervalo periódico de verificação enquanto o formulário está aberto e a aba visível (5 min). */
export const FORM_KEEP_ALIVE_INTERVAL_MS = 5 * 60 * 1000;
/** Janela de deduplicação para evitar disparos duplicados no React Strict Mode. */
const INITIAL_WARMUP_DEDUP_MS = 15_000;
/** Janela em que uma resposta 200 válida recente dispensa novo health check antes do envio. */
const READY_FRESHNESS_MS = 4 * 60 * 1000;
/** Backoff progressivo entre retentativas para falhas transitórias (502/503/504/rede/HTML intermediário). */
const PROGRESSIVE_RETRY_DELAYS_MS = [2_000, 4_000, 6_000, 10_000, 15_000, 15_000, 20_000] as const;

let currentState: BackendAvailabilityState = 'idle';
let inFlightSingleCheck: Promise<BackendHealthCheckResult> | null = null;
let inFlightWarmupCycle: Promise<BackendHealthCheckResult> | null = null;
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

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

/**
 * Executa uma única sondagem GET /api/health com deduplicação single-flight e validação estrita:
 * considera disponível somente mediante HTTP 200, Content-Type JSON e status/database UP.
 * Respostas HTML intermediárias (ex.: Render acordando), JSON inválido ou database DOWN
 * nunca representam disponibilidade.
 */
export function checkBackendHealth(options?: {
  force?: boolean;
  timeoutMs?: number;
  keepWarmingStateOnTransient?: boolean;
}): Promise<BackendHealthCheckResult> {
  const force = options?.force ?? false;
  const timeoutMs = Math.max(100, options?.timeoutMs ?? PER_ATTEMPT_TIMEOUT_MS);
  const keepWarmingStateOnTransient = options?.keepWarmingStateOnTransient ?? false;

  if (inFlightSingleCheck) {
    return inFlightSingleCheck;
  }

  if (!force && isBackendRecentlyReady()) {
    return Promise.resolve({ ok: true, status: 200, state: 'ready', transient: false });
  }

  setAvailabilityState('warming');

  const url = `${getPublicApiBaseUrl()}/api/health`;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const requestPromise = (async (): Promise<BackendHealthCheckResult> => {
    const finishFailure = (status: number, transient: boolean): BackendHealthCheckResult => {
      const nextState: BackendAvailabilityState =
        transient && keepWarmingStateOnTransient ? 'warming' : 'unavailable';
      setAvailabilityState(nextState);
      return { ok: false, status, state: nextState, transient };
    };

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
          // Resposta 200 HTML/texto (ex.: página intermediária do Render) não representa disponibilidade
          return finishFailure(200, true);
        }

        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          return finishFailure(200, true);
        }

        if (isValidUpPayload(payload)) {
          lastSuccessAt = Date.now();
          setAvailabilityState('ready');
          return { ok: true, status: 200, state: 'ready', transient: false };
        }

        return finishFailure(200, true);
      }

      return finishFailure(response.status, isTransientHttpStatus(response.status));
    } catch {
      return finishFailure(0, true);
    } finally {
      window.clearTimeout(timeoutId);
      inFlightSingleCheck = null;
    }
  })();

  inFlightSingleCheck = requestPromise;
  return requestPromise;
}

/**
 * Executa um ciclo completo de aquecimento single-flight com orçamento total de até 240 s,
 * limite de tentativas e backoff progressivo para falhas transitórias (timeout, rede,
 * 502/503/504 ou 200 HTML intermediário). Reutilizado tanto pela abertura da landing
 * quanto pelo envio do formulário, evitando requisições concorrentes ou conflitantes.
 */
function runWarmupCycle(options?: {
  totalBudgetMs?: number;
  maxAttempts?: number;
}): Promise<BackendHealthCheckResult> {
  if (isBackendRecentlyReady()) {
    return Promise.resolve({ ok: true, status: 200, state: 'ready', transient: false });
  }

  if (inFlightWarmupCycle) {
    return inFlightWarmupCycle;
  }

  const totalBudgetMs = options?.totalBudgetMs ?? WARMUP_TOTAL_BUDGET_MS;
  const maxAttempts = options?.maxAttempts ?? MAX_WARMUP_ATTEMPTS;
  const deadline = Date.now() + totalBudgetMs;

  setAvailabilityState('warming');

  const cyclePromise = (async (): Promise<BackendHealthCheckResult> => {
    let lastResult: BackendHealthCheckResult = {
      ok: false,
      status: 0,
      state: 'unavailable',
      transient: true,
    };

    try {
      for (let attemptIndex = 0; attemptIndex < maxAttempts; attemptIndex += 1) {
        const remainingMs = deadline - Date.now();
        if (remainingMs < 100) {
          break;
        }

        const isLastAttempt = attemptIndex === maxAttempts - 1;
        lastResult = await checkBackendHealth({
          force: attemptIndex > 0,
          timeoutMs: Math.min(PER_ATTEMPT_TIMEOUT_MS, remainingMs),
          keepWarmingStateOnTransient: !isLastAttempt,
        });

        if (lastResult.ok || !lastResult.transient) {
          return lastResult;
        }

        const remainingAfterAttempt = deadline - Date.now();
        const baseDelay =
          PROGRESSIVE_RETRY_DELAYS_MS[
            Math.min(attemptIndex, PROGRESSIVE_RETRY_DELAYS_MS.length - 1)
          ];
        if (isLastAttempt || remainingAfterAttempt <= baseDelay) {
          break;
        }

        await sleep(baseDelay);
      }

      setAvailabilityState('unavailable');
      return {
        ...lastResult,
        ok: false,
        state: 'unavailable',
      };
    } finally {
      inFlightWarmupCycle = null;
    }
  })();

  inFlightWarmupCycle = cyclePromise;
  return cyclePromise;
}

/**
 * Dispara inicialização antecipada do backend assim que a landing page é aberta,
 * sem bloquear renderização e sem duplicar requisições no React Strict Mode.
 */
export function warmupBackendOnLandingOpen(): void {
  const now = Date.now();
  if (inFlightWarmupCycle || inFlightSingleCheck) return;
  if (lastInitialWarmupAt !== null && now - lastInitialWarmupAt < INITIAL_WARMUP_DEDUP_MS) {
    return;
  }
  lastInitialWarmupAt = now;
  void runWarmupCycle();
}

/**
 * Garante que o backend esteja disponível antes de enviar o pré-cadastro.
 * Caso já exista um ciclo de warmup em andamento (ex.: cold start de 140s-180s),
 * aguarda esse mesmo ciclo sem disparar requisições duplicadas, informando a usuária.
 */
export async function ensureBackendReadyForSubmit(options?: {
  onWarming?: () => void;
  totalBudgetMs?: number;
}): Promise<BackendHealthCheckResult> {
  if (isBackendRecentlyReady()) {
    return { ok: true, status: 200, state: 'ready', transient: false };
  }

  let warmingNotified = false;
  const notifyWarming = () => {
    if (!warmingNotified) {
      warmingNotified = true;
      options?.onWarming?.();
    }
  };

  if (inFlightWarmupCycle || inFlightSingleCheck || currentState === 'warming') {
    notifyWarming();
  }

  const warmingTimer = window.setTimeout(notifyWarming, 250);

  try {
    return await runWarmupCycle({
      totalBudgetMs: options?.totalBudgetMs ?? WARMUP_TOTAL_BUDGET_MS,
    });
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
        if (inFlightWarmupCycle || inFlightSingleCheck) {
          return;
        }
        void checkBackendHealth({ force: true, timeoutMs: PER_ATTEMPT_TIMEOUT_MS });
      }, FORM_KEEP_ALIVE_INTERVAL_MS);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (!isBackendRecentlyReady() && !inFlightWarmupCycle && !inFlightSingleCheck) {
          void checkBackendHealth({ force: true, timeoutMs: PER_ATTEMPT_TIMEOUT_MS });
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
