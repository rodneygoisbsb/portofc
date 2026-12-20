import axios from 'axios';
import { apiClient, isRemoteApiConfigured } from './api';
import type {
  PageResponse,
  PreCadastroAdminDetalhe,
  PreCadastroAdminFiltros,
  PreCadastroHistoricoItem,
  StatusPreCadastro,
} from '../types/preCadastro';

export class PreCadastroAdminApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'PreCadastroAdminApiError';
    this.status = status;
    this.code = code;
  }
}

function handleApiError(err: unknown, fallbackMessage: string): never {
  if (err instanceof PreCadastroAdminApiError) {
    throw err;
  }

  if (axios.isAxiosError(err)) {
    const status = err.response?.status ?? 0;
    const data = err.response?.data as { code?: string; message?: string } | undefined;

    if (status === 401) {
      throw new PreCadastroAdminApiError(
        401,
        data?.code || 'NAO_AUTORIZADO',
        data?.message || 'Sua sessão expirou ou você não está autenticado. Faça login novamente.',
      );
    }

    if (status === 403) {
      throw new PreCadastroAdminApiError(
        403,
        data?.code || 'ACESSO_NEGADO',
        data?.message || 'Acesso restrito aos perfis Administrador e Gestor.',
      );
    }

    if (status === 404) {
      throw new PreCadastroAdminApiError(
        404,
        data?.code || 'NAO_ENCONTRADO',
        data?.message || 'Registro de pré-cadastro não encontrado.',
      );
    }

    if (status >= 400) {
      throw new PreCadastroAdminApiError(
        status,
        data?.code || `HTTP_${status}`,
        data?.message || fallbackMessage,
      );
    }

    throw new PreCadastroAdminApiError(
      0,
      'ERRO_REDE',
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
    );
  }

  throw new PreCadastroAdminApiError(0, 'ERRO_INESPERADO', fallbackMessage);
}

function ensureApiConfigured(): void {
  if (!isRemoteApiConfigured) {
    throw new PreCadastroAdminApiError(
      0,
      'API_NAO_CONFIGURADA',
      'A API administrativa não está configurada para este ambiente.',
    );
  }
}

export const preCadastroAdminService = {
  async listar(
    filtros: PreCadastroAdminFiltros = {},
  ): Promise<PageResponse<PreCadastroAdminDetalhe>> {
    ensureApiConfigured();
    try {
      const params: Record<string, string | number> = {
        page: filtros.page ?? 0,
        size: filtros.size ?? 20,
      };
      if (filtros.categoria) params.categoria = filtros.categoria;
      if (filtros.tipo) params.tipo = filtros.tipo;
      if (filtros.status) params.status = filtros.status;

      const response = await apiClient.get<PageResponse<PreCadastroAdminDetalhe>>(
        '/admin/pre-cadastros',
        { params },
      );
      return response.data;
    } catch (err) {
      handleApiError(err, 'Não foi possível carregar a lista de interesse.');
    }
  },

  async buscarPorId(id: string): Promise<PreCadastroAdminDetalhe> {
    ensureApiConfigured();
    try {
      const response = await apiClient.get<PreCadastroAdminDetalhe>(
        `/admin/pre-cadastros/${encodeURIComponent(id)}`,
      );
      return response.data;
    } catch (err) {
      handleApiError(err, 'Não foi possível carregar os detalhes do pré-cadastro.');
    }
  },

  async atualizarStatus(
    id: string,
    status: StatusPreCadastro,
  ): Promise<PreCadastroAdminDetalhe> {
    ensureApiConfigured();
    try {
      const response = await apiClient.patch<PreCadastroAdminDetalhe>(
        `/admin/pre-cadastros/${encodeURIComponent(id)}/status`,
        { status },
      );
      return response.data;
    } catch (err) {
      handleApiError(err, 'Não foi possível atualizar o status do pré-cadastro.');
    }
  },

  async listarHistorico(id: string): Promise<PreCadastroHistoricoItem[]> {
    ensureApiConfigured();
    try {
      const response = await apiClient.get<PreCadastroHistoricoItem[]>(
        `/admin/pre-cadastros/${encodeURIComponent(id)}/historico`,
      );
      return response.data;
    } catch (err) {
      handleApiError(err, 'Não foi possível carregar o histórico de atendimento.');
    }
  },
};
