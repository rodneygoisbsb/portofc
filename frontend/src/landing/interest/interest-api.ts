import type { InterestCategoryId, InterestCategoryOption } from './interest-form-config';
import type { InterestFieldName, InterestFormErrors } from './interest-form-validation';

export type ApiTipoPreCadastro = 'LISTA_INTERESSE' | 'PRE_INSCRICAO';
export type ApiCategoriaPreCadastro = 'SUB_15_17' | 'ADULTO';
export type ApiPosicaoAtleta = 'GOLEIRA' | 'FIXA' | 'ALA' | 'PIVO' | 'INDEFINIDA';

export interface ApiCategoriaConfig {
  codigo: ApiCategoriaPreCadastro;
  label: string;
  idadeMinima: number;
  idadeMaxima: number | null;
  horarioTreino: string;
  localTreino: string;
  exigeResponsavel: boolean;
}

export interface ApiInscricoesConfigResponse {
  modo: ApiTipoPreCadastro;
  habilitado: boolean;
  categorias: ApiCategoriaConfig[];
  versaoPoliticaPrivacidade: string;
}

export interface ApiPreCadastroRequest {
  categoria: ApiCategoriaPreCadastro;
  nomeAtleta: string;
  dataNascimento: string;
  whatsapp: string;
  nomeResponsavel: string | null;
  declaracaoResponsavel: boolean | null;
  possuiExperiencia: boolean;
  posicao: ApiPosicaoAtleta | null;
  cienciaPrivacidade: boolean;
  versaoPoliticaPrivacidade: string;
}

export interface ApiPreCadastroResponse {
  id: string;
  tipo: ApiTipoPreCadastro;
  status: string;
  criadoEm: string;
  mensagem: string;
}

export interface ApiErrorBody {
  status?: number;
  code?: string;
  message?: string;
  errors?: Record<string, string>;
}

export class InterestApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: InterestFormErrors;
  readonly retryAfterSeconds: number | null;
  readonly isNetworkError: boolean;

  constructor(options: {
    message: string;
    status: number;
    code: string;
    fieldErrors?: InterestFormErrors;
    retryAfterSeconds?: number | null;
    isNetworkError?: boolean;
  }) {
    super(options.message);
    this.name = 'InterestApiError';
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors ?? {};
    this.retryAfterSeconds = options.retryAfterSeconds ?? null;
    this.isNetworkError = options.isNetworkError ?? false;
  }
}

const POSITION_TO_API: Record<string, ApiPosicaoAtleta> = {
  Goleira: 'GOLEIRA',
  Fixa: 'FIXA',
  Ala: 'ALA',
  'Pivô': 'PIVO',
  'Não tenho posição definida': 'INDEFINIDA',
};

const BACKEND_FIELD_MAP: Record<string, InterestFieldName> = {
  categoria: 'category',
  nomeAtleta: 'athleteName',
  dataNascimento: 'birthDate',
  whatsapp: 'whatsapp',
  nomeResponsavel: 'guardianName',
  declaracaoResponsavel: 'isLegalGuardian',
  possuiExperiencia: 'playedFutsal',
  posicao: 'courtPosition',
  cienciaPrivacidade: 'acceptedPrivacy',
};

export function getPublicApiBaseUrl(): string {
  const configured = import.meta.env.VITE_PUBLIC_API_BASE_URL;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured
      .trim()
      .replace(/\/+$/, '')
      .replace(/\/api$/i, '');
  }
  return '';
}

export function mapCategoryToApi(category: InterestCategoryId): ApiCategoriaPreCadastro {
  return category === 'sub-15-17' ? 'SUB_15_17' : 'ADULTO';
}

export function mapCategoryFromApi(codigo: ApiCategoriaPreCadastro): InterestCategoryId {
  return codigo === 'SUB_15_17' ? 'sub-15-17' : 'adulto';
}

export function mapPositionToApi(position: string | null): ApiPosicaoAtleta | null {
  if (!position) return null;
  return POSITION_TO_API[position] ?? null;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function mergeBackendCategories(
  fallbackCategories: readonly InterestCategoryOption[],
  apiCategories: readonly ApiCategoriaConfig[],
): InterestCategoryOption[] {
  if (!apiCategories.length) {
    return [...fallbackCategories];
  }

  return apiCategories
    .map(apiCat => {
      const id = mapCategoryFromApi(apiCat.codigo);
      const base = fallbackCategories.find(item => item.id === id);
      if (!base) return null;

      const [dayPart, timePart] = apiCat.horarioTreino.split(',').map(part => part.trim());
      const day = dayPart || base.day;
      const time = timePart || base.time;

      return {
        ...base,
        displayName: apiCat.label || base.displayName,
        title: (apiCat.label || base.title).toUpperCase(),
        day,
        time,
        location: apiCat.localTreino || base.location,
        summaryLine: `${(apiCat.label || base.title).toUpperCase()} · ${apiCat.horarioTreino || `${day}, ${time}`}`,
        minAge: apiCat.idadeMinima,
        maxAge: apiCat.idadeMaxima ?? base.maxAge,
        requiresGuardian: apiCat.exigeResponsavel,
      };
    })
    .filter((item): item is InterestCategoryOption => item !== null);
}

function mapBackendErrors(rawErrors?: Record<string, string>): InterestFormErrors {
  if (!rawErrors) return {};
  const mapped: InterestFormErrors = {};
  for (const [key, msg] of Object.entries(rawErrors)) {
    const field = BACKEND_FIELD_MAP[key];
    if (field && msg) {
      mapped[field] = msg;
    }
  }
  return mapped;
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchPublicInscricoesConfig(
  signal?: AbortSignal,
): Promise<ApiInscricoesConfigResponse> {
  const url = `${getPublicApiBaseUrl()}/api/publico/inscricoes/config`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new InterestApiError({
      message: 'Não foi possível consultar a disponibilidade das inscrições. Verifique sua conexão.',
      status: 0,
      code: 'ERRO_REDE',
      isNetworkError: true,
    });
  }

  const body = await parseJsonSafe<ApiInscricoesConfigResponse & ApiErrorBody>(response);
  if (!response.ok || !body) {
    throw new InterestApiError({
      message:
        body?.message ||
        'Não foi possível carregar as informações de inscrição no momento.',
      status: response.status,
      code: body?.code || 'ERRO_CONFIG',
    });
  }

  return body;
}

export async function postPreCadastro(
  idempotencyKey: string,
  payload: ApiPreCadastroRequest,
): Promise<{ status: 200 | 201; data: ApiPreCadastroResponse }> {
  const url = `${getPublicApiBaseUrl()}/api/publico/pre-cadastros`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new InterestApiError({
      message:
        'Não foi possível conectar ao servidor. Seus dados foram mantidos; tente enviar novamente.',
      status: 0,
      code: 'ERRO_REDE',
      isNetworkError: true,
    });
  }

  const body = await parseJsonSafe<ApiPreCadastroResponse & ApiErrorBody>(response);

  if (response.status === 200 || response.status === 201) {
    if (!body?.id) {
      throw new InterestApiError({
        message: 'Resposta inesperada do servidor ao registrar o interesse.',
        status: response.status,
        code: 'RESPOSTA_INVALIDA',
      });
    }
    return { status: response.status, data: body };
  }

  const retryHeader = response.headers.get('Retry-After');
  const retryAfterSeconds =
    retryHeader && /^\d+$/.test(retryHeader.trim()) ? Number(retryHeader.trim()) : null;

  throw new InterestApiError({
    message:
      body?.message ||
      'Não foi possível concluir o envio agora. Verifique os dados e tente novamente.',
    status: response.status,
    code: body?.code || `HTTP_${response.status}`,
    fieldErrors: mapBackendErrors(body?.errors),
    retryAfterSeconds,
  });
}
