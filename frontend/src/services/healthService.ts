import { apiClient, isRemoteApiConfigured } from './api';

const ADMIN_WARMUP_TIMEOUT_MS = 65_000;
const ADMIN_WARMUP_DEDUP_MS = 15_000;

let inFlightAdminWarmup: Promise<boolean> | null = null;
let lastAdminWarmupAt: number | null = null;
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

/**
 * Dispara GET /api/health de forma assíncrona assim que o painel administrativo é acessado,
 * sem alterar autenticação/autorização, validando Content-Type + JSON UP/UP e evitando
 * duplicação no React Strict Mode sem jamais mascarar uma falha como sucesso.
 */
export function warmupAdminBackend(): Promise<boolean> {
  if (!isRemoteApiConfigured) {
    return Promise.resolve(false);
  }

  if (inFlightAdminWarmup) {
    return inFlightAdminWarmup;
  }

  const now = Date.now();
  if (lastAdminWarmupAt !== null && now - lastAdminWarmupAt < ADMIN_WARMUP_DEDUP_MS) {
    return Promise.resolve(lastAdminWarmupSuccess);
  }

  lastAdminWarmupAt = now;

  const request = apiClient
    .get('/health', {
      timeout: ADMIN_WARMUP_TIMEOUT_MS,
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache',
      },
      validateStatus: () => true,
    })
    .then(res => {
      const contentType = res.headers?.['content-type'];
      const ok = isValidAdminHealthResponse(res.status, contentType, res.data);
      lastAdminWarmupSuccess = ok;
      return ok;
    })
    .catch(() => {
      lastAdminWarmupSuccess = false;
      return false;
    })
    .finally(() => {
      inFlightAdminWarmup = null;
    });

  inFlightAdminWarmup = request;
  return request;
}
