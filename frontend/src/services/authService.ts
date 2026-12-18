import axios from 'axios';
import { apiClient, isRemoteApiConfigured } from './api';

export type UserStatus = 'ATIVO' | 'PENDENTE' | 'RECUSADO';

export interface UserSession {
  token: string;
  id: number;
  nome: string;
  email: string;
  cargo: string;
  perfil: 'ADMIN' | 'GESTOR' | 'PROFESSOR';
  fotoUrl: string;
  status?: UserStatus;
  dataCadastro?: string;
  telefone?: string;
  chavePix?: string;
  bio?: string;
}

export interface SolicitacaoCadastro {
  id: number;
  nome: string;
  email: string;
  cargo: string;
  dataSolicitacao: string;
  status: 'PENDENTE' | 'APROVADO' | 'RECUSADO';
  dataAprovacao?: string;
  aprovadoPor?: string;
}

const AUTH_TOKEN_KEY = 'portofc_auth_token';
const AUTH_USER_KEY = 'portofc_user';

export const authService = {
  /**
   * Autentica exclusivamente no backend real (/api/auth/login com BCrypt + JWT).
   * Sem credenciais hardcoded e sem fallback local inseguro.
   */
  async login(email: string, senha?: string): Promise<UserSession> {
    const em = email.toLowerCase().trim();
    const senhaDigitada = (senha || '').trim();

    if (!em || !senhaDigitada) {
      throw new Error('Informe seu e-mail e senha para entrar.');
    }

    if (!isRemoteApiConfigured) {
      throw new Error('API de autenticação não configurada para este ambiente.');
    }

    try {
      const response = await apiClient.post<UserSession>('/auth/login', {
        email: em,
        senha: senhaDigitada,
        provider: 'LOCAL',
      });

      const data = response.data;
      if (!data?.token || !data?.email || !data?.perfil) {
        throw new Error('Resposta inválida do servidor de autenticação.');
      }

      const session: UserSession = {
        ...data,
        fotoUrl: data.fotoUrl || '',
        status: 'ATIVO',
      };

      localStorage.setItem(AUTH_TOKEN_KEY, session.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(session));
      return session;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const apiMessage = (err.response?.data as { message?: string } | undefined)?.message;
        if (status === 401 || status === 403) {
          throw new Error(apiMessage || 'E-mail ou senha inválidos.');
        }
        if (status && status >= 400) {
          throw new Error(apiMessage || 'Não foi possível concluir o login.');
        }
        throw new Error('Não foi possível conectar ao servidor de autenticação. Tente novamente.');
      }
      if (err instanceof Error) {
        throw err;
      }
      throw new Error('Falha inesperada ao autenticar.');
    }
  },

  /**
   * Valida o token JWT armazenado consultando GET /api/auth/me no servidor.
   * Em caso de token inválido/expirado, limpa a sessão local.
   */
  async validateSession(): Promise<UserSession | null> {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token || !isRemoteApiConfigured) {
      this.logout();
      return null;
    }

    try {
      const response = await apiClient.get<Omit<UserSession, 'token'>>('/auth/me');
      const data = response.data;
      if (!data?.email || !data?.perfil) {
        this.logout();
        return null;
      }

      const session: UserSession = {
        ...data,
        token,
        fotoUrl: data.fotoUrl || '',
        status: 'ATIVO',
      };
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(session));
      return session;
    } catch {
      this.logout();
      return null;
    }
  },

  async register(
    _nome: string,
    _email: string,
    _cargo: string,
    _senha?: string,
  ): Promise<{ pendingApproval: boolean; message: string }> {
    throw new Error(
      'O cadastro de novos usuários administrativos é realizado exclusivamente pela coordenação do PORTO FC.',
    );
  },

  async loginGoogle(_googleCredential?: string, _email?: string): Promise<UserSession> {
    throw new Error(
      'O login com Google ainda não está habilitado. Utilize seu e-mail e senha cadastrados.',
    );
  },

  updateAccount(
    id: number,
    data: Partial<Pick<UserSession, 'nome' | 'email' | 'fotoUrl' | 'telefone' | 'chavePix'>>,
  ): UserSession {
    const current = this.getCurrentUser();
    if (!current || current.id !== id) {
      throw new Error('Sessão do usuário não encontrada.');
    }

    const updatedUser: UserSession = {
      ...current,
      nome: data.nome || current.nome,
      email: data.email || current.email,
      fotoUrl: data.fotoUrl ?? current.fotoUrl,
      telefone: data.telefone ?? current.telefone,
      chavePix: data.chavePix ?? current.chavePix,
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedUser));
    return updatedUser;
  },

  getSolicitacoes(): SolicitacaoCadastro[] {
    return [];
  },

  aprovarSolicitacao(_id: number, _aprovadoPor?: string): SolicitacaoCadastro {
    throw new Error('Aprovação de contas requer gestão autenticada no servidor.');
  },

  recusarSolicitacao(_id: number): SolicitacaoCadastro {
    throw new Error('Recusa de contas requer gestão autenticada no servidor.');
  },

  logout(): void {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem('portofc_official_accounts');
  },

  getCurrentUser(): UserSession | null {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const stored = localStorage.getItem(AUTH_USER_KEY);
    if (!token || !stored) return null;
    try {
      return JSON.parse(stored) as UserSession;
    } catch {
      return null;
    }
  },
};
