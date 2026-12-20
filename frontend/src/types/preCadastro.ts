export type CategoriaPreCadastro = 'SUB_15_17' | 'ADULTO';

export type TipoPreCadastro = 'LISTA_INTERESSE' | 'PRE_INSCRICAO';

export type PosicaoAtleta = 'GOLEIRA' | 'FIXA' | 'ALA' | 'PIVO' | 'INDEFINIDA';

export type StatusPreCadastro =
  | 'RECEBIDO'
  | 'EM_CONTATO'
  | 'AGUARDANDO_FICHA'
  | 'MATRICULADO'
  | 'ENCERRADO';

export interface PreCadastroAdminDetalhe {
  id: string;
  tipo: TipoPreCadastro;
  categoria: CategoriaPreCadastro;
  nomeAtleta: string;
  dataNascimento: string; // YYYY-MM-DD
  whatsapp: string;
  nomeResponsavel: string | null;
  declaracaoResponsavel: boolean | null;
  possuiExperiencia: boolean;
  posicao: PosicaoAtleta | null;
  versaoPoliticaPrivacidade: string;
  cienciaPrivacidadeEm: string;
  status: StatusPreCadastro;
  criadoEm: string;
  atualizadoEm: string;
}

export interface PreCadastroHistoricoItem {
  id: string;
  statusAnterior: StatusPreCadastro | null;
  novoStatus: StatusPreCadastro;
  usuarioAutenticado: string;
  alteradoEm: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface PreCadastroAdminFiltros {
  categoria?: CategoriaPreCadastro | '';
  tipo?: TipoPreCadastro | '';
  status?: StatusPreCadastro | '';
  page?: number;
  size?: number;
}

/**
 * Mapa de transições permitidas conforme contrato oficial do PreCadastroAdminService.
 * A transição para MATRICULADO permanece bloqueada nesta fase até a homologação definitiva.
 */
export const TRANSICOES_STATUS_PERMITIDAS: Record<StatusPreCadastro, readonly StatusPreCadastro[]> = {
  RECEBIDO: ['EM_CONTATO', 'ENCERRADO'],
  EM_CONTATO: ['AGUARDANDO_FICHA', 'ENCERRADO'],
  AGUARDANDO_FICHA: ['EM_CONTATO', 'ENCERRADO'],
  MATRICULADO: [],
  ENCERRADO: [],
};

export const CATEGORIA_PRE_CADASTRO_LABELS: Record<CategoriaPreCadastro, string> = {
  SUB_15_17: 'Sub-15/17',
  ADULTO: 'Adulto',
};

export const TIPO_PRE_CADASTRO_LABELS: Record<TipoPreCadastro, string> = {
  LISTA_INTERESSE: 'Lista de Interesse',
  PRE_INSCRICAO: 'Pré-inscrição',
};

export const STATUS_PRE_CADASTRO_LABELS: Record<StatusPreCadastro, string> = {
  RECEBIDO: 'Recebido',
  EM_CONTATO: 'Em Contato',
  AGUARDANDO_FICHA: 'Aguardando Ficha',
  MATRICULADO: 'Matriculado',
  ENCERRADO: 'Encerrado',
};

export const POSICAO_ATLETA_LABELS: Record<PosicaoAtleta, string> = {
  GOLEIRA: 'Goleira',
  FIXA: 'Fixa',
  ALA: 'Ala',
  PIVO: 'Pivô',
  INDEFINIDA: 'Não definida',
};
