import { apiClient, isRemoteApiConfigured } from './api';

const ADMIN_PER_ATTEMPT_TIMEOUT_MS = 45_000;
const ADMIN_TOTAL_WARMUP_BUDGET_MS = 240_000;
const ADMIN_MAX_WARMUP_ATTEMPTS = 16;
const ADMIN_WARMUP_DEDUP_MS = 15_000;
const ADMIN_RETRY_DELAYS_MS = [2_000, 4_000, 6_000, 10_000, 15_000, 15_000, 20_000] as const;

let inFlightAdminWarmup: Promise<boolean> | null = null;
let lastAdminWarmupFinishedAt: number | null = null;
let lastAdminWarmupSuccess = false;

function isValidAdminHealthResponse(
  status: number,
  contentType: unknown,
  data: unknown,
): boolean {
  if (status !== 200) return false;
  if (
    typeof contentType !== 'string' ||
    !contentType.toLowerCase().includes('application/json')
  ) {
    return false;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return false;
  }
  const record = data as Record<string, unknown>;
  return record.status === 'UP' && record.database === 'UP';
}

function isTransientAdminStatus(status: number): boolean {
  return status === 0 || status === 429 || status === 502 || status === 503 || status === 504;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

async function singleAdminHealthAttempt(
  timeoutMs: number,
): Promise<{ ok: boolean; transient: boolean }> {
  try {
    const res = await apiClient.get('/health', {
      timeout: Math.max(100, timeoutMs),
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache',
      },
      validateStatus: () => true,
    });

    const contentType = res.headers?.['content-type'];
    if (res.status === 200) {
      const ok = isValidAdminHealthResponse(res.status, contentType, res.data);
      // 200 HTML / JSON inválido / database DOWN tratado como estado intermediário transitório
      return { ok, transient: !ok };
    }

    return { ok: false, transient: isTransientAdminStatus(res.status) };
  } catch {
    return { ok: false, transient: true };
  }
}

/**
 * Dispara ciclo de aquecimento GET /api/health (orçamento de até 240 s com backoff e
 * deduplicação single-flight) assim que o painel administrativo é acessado, sem alterar
 * autenticação/autorização e sem jamais mascarar uma falha como sucesso.
 */
export function warmupAdminBackend(): Promise<boolean> {
  if (!isRemoteApiConfigured) {
    return Promise.resolve(false);
  }

  if (inFlightAdminWarmup) {
    return inFlightAdminWarmup;
  }

  const now = Date.now();
  if (
    lastAdminWarmupFinishedAt !== null &&
    now - lastAdminWarmupFinishedAt < ADMIN_WARMUP_DEDUP_MS
  ) {
    return Promise.resolve(lastAdminWarmupSuccess);
  }

  const deadline = now + ADMIN_TOTAL_WARMUP_BUDGET_MS;

  const cyclePromise = (async (): Promise<boolean> => {
    try {
      for (let attemptIndex = 0; attemptIndex < ADMIN_MAX_WARMUP_ATTEMPTS; attemptIndex += 1) {
        const remainingMs = deadline - Date.now();
        if (remainingMs < 100) {
          break;
        }

        const result = await singleAdminHealthAttempt(
          Math.min(ADMIN_PER_ATTEMPT_TIMEOUT_MS, remainingMs),
        );

        if (result.ok) {
          lastAdminWarmupSuccess = true;
          return true;
        }

        const isLastAttempt = attemptIndex === ADMIN_MAX_WARMUP_ATTEMPTS - 1;
        if (!result.transient || isLastAttempt) {
          break;
        }

        const remainingAfter = deadline - Date.now();
        const baseDelay =
          ADMIN_RETRY_DELAYS_MS[Math.min(attemptIndex, ADMIN_RETRY_DELAYS_MS.length - 1)];
        if (remainingAfter <= baseDelay) {
          break;
        }

        await sleep(baseDelay);
      }

      lastAdminWarmupSuccess = false;
      return false;
    } finally {
      lastAdminWarmupFinishedAt = Date.now();
      inFlightAdminWarmup = null;
    }
  })();

  inFlightAdminWarmup = cyclePromise;
  return cyclePromise;
}
