import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Filter,
  Lock,
  LogIn,
  RefreshCw,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import { useAuth } from '../../../context/AuthContext';
import {
  preCadastroAdminService,
  PreCadastroAdminApiError,
} from '../../../services/preCadastroAdminService';
import {
  CATEGORIA_PRE_CADASTRO_LABELS,
  STATUS_PRE_CADASTRO_LABELS,
  TIPO_PRE_CADASTRO_LABELS,
  type CategoriaPreCadastro,
  type PageResponse,
  type PreCadastroAdminDetalhe,
  type StatusPreCadastro,
  type TipoPreCadastro,
} from '../../../types/preCadastro';
import {
  ListaInteresseDetalheModal,
  calcularIdade,
  formatDateTimeBr,
  formatWhatsAppBr,
  getStatusBadgeVariant,
} from './ListaInteresseDetalheModal';

const CATEGORIA_TABS: { value: CategoriaPreCadastro | ''; label: string }[] = [
  { value: '', label: 'Todas' },
  { value: 'SUB_15_17', label: 'Sub-15/17' },
  { value: 'ADULTO', label: 'Adulto' },
];

const TIPO_OPTIONS: { value: TipoPreCadastro | ''; label: string }[] = [
  { value: '', label: 'Todos os tipos' },
  { value: 'LISTA_INTERESSE', label: 'Lista de Interesse' },
  { value: 'PRE_INSCRICAO', label: 'Pré-inscrição' },
];

const STATUS_OPTIONS: { value: StatusPreCadastro | ''; label: string }[] = [
  { value: '', label: 'Todos os status' },
  { value: 'RECEBIDO', label: 'Recebido' },
  { value: 'EM_CONTATO', label: 'Em Contato' },
  { value: 'AGUARDANDO_FICHA', label: 'Aguardando Ficha' },
  { value: 'MATRICULADO', label: 'Matriculado' },
  { value: 'ENCERRADO', label: 'Encerrado' },
];

export const ListaInteresseModule: React.FC = () => {
  const { user, logout } = useAuth();
  const isAuthorizedProfile = user?.perfil === 'ADMIN' || user?.perfil === 'GESTOR';

  const [categoria, setCategoria] = useState<CategoriaPreCadastro | ''>('');
  const [tipo, setTipo] = useState<TipoPreCadastro | ''>('');
  const [status, setStatus] = useState<StatusPreCadastro | ''>('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [pageData, setPageData] = useState<PageResponse<PreCadastroAdminDetalhe> | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<{ status: number; message: string } | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const hasActiveFilters = Boolean(categoria || tipo || status);

  const loadList = useCallback(async () => {
    if (!isAuthorizedProfile) return;
    setLoading(true);
    setErrorState(null);

    try {
      const response = await preCadastroAdminService.listar({
        categoria,
        tipo,
        status,
        page,
        size: pageSize,
      });
      setPageData(response);
    } catch (err) {
      if (err instanceof PreCadastroAdminApiError) {
        setErrorState({ status: err.status, message: err.message });
      } else {
        setErrorState({
          status: 0,
          message: 'Não foi possível carregar as solicitações no momento.',
        });
      }
      setPageData(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthorizedProfile, categoria, tipo, status, page, pageSize]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleSelectCategoria = (next: CategoriaPreCadastro | '') => {
    setCategoria(next);
    setPage(0);
  };

  const handleSelectTipo = (next: TipoPreCadastro | '') => {
    setTipo(next);
    setPage(0);
  };

  const handleSelectStatus = (next: StatusPreCadastro | '') => {
    setStatus(next);
    setPage(0);
  };

  const handleClearFilters = () => {
    setCategoria('');
    setTipo('');
    setStatus('');
    setPage(0);
  };

  const handleOpenDetail = (id: string) => {
    setSelectedId(id);
    setIsDetailOpen(true);
  };

  const handleRecordUpdated = (updated: PreCadastroAdminDetalhe) => {
    setPageData((prev) => {
      if (!prev) return prev;
      // Se houver filtro de status ativo e o novo status não corresponder mais, recarrega a página
      if (status && updated.status !== status) {
        void loadList();
        return prev;
      }
      return {
        ...prev,
        content: prev.content.map((item) => (item.id === updated.id ? updated : item)),
      };
    });
  };

  const handleUnauthorized = useCallback(() => {
    setIsDetailOpen(false);
    setErrorState({
      status: 401,
      message: 'Sua sessão expirou ou você não está autenticado. Faça login novamente.',
    });
  }, []);

  // Proteção visual complementar (a autorização obrigatória permanece no servidor)
  if (!isAuthorizedProfile) {
    return (
      <div className="space-y-6">
        <Card className="p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
            <Lock size={26} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Acesso restrito</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1.5">
            O módulo Lista de Interesse é exclusivo para perfis Administrador e Gestor.
          </p>
        </Card>
      </div>
    );
  }

  const items = pageData?.content ?? [];
  const totalElements = pageData?.totalElements ?? 0;
  const totalPages = pageData?.totalPages ?? 0;
  const startIndex = totalElements === 0 ? 0 : page * pageSize + 1;
  const endIndex = Math.min((page + 1) * pageSize, totalElements);

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Módulo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Lista de Interesse
            </h1>
            {pageData && (
              <Badge variant="info" className="text-xs">
                {totalElements} {totalElements === 1 ? 'solicitação' : 'solicitações'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Consulte manifestações de interesse e pré-inscrições enviadas pela landing page.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          icon={<RefreshCw size={16} className={loading ? 'animate-spin' : ''} />}
          onClick={() => void loadList()}
          disabled={loading}
        >
          Atualizar
        </Button>
      </div>

      {/* Barra de Filtros */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Pill Tabs de Categoria */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoria">
            {CATEGORIA_TABS.map((tab) => {
              const active = categoria === tab.value;
              return (
                <button
                  key={tab.value || 'TODAS'}
                  type="button"
                  onClick={() => handleSelectCategoria(tab.value)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-700 text-white shadow-sm shadow-blue-700/20'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Filtros de Tipo, Status e Tamanho da Página */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Filter size={14} />
              <span className="sr-only sm:not-sr-only">Filtros:</span>
            </div>

            <select
              aria-label="Filtrar por tipo"
              value={tipo}
              onChange={(e) => handleSelectTipo(e.target.value as TipoPreCadastro | '')}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {TIPO_OPTIONS.map((opt) => (
                <option key={opt.value || 'TODOS_TIPOS'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por status"
              value={status}
              onChange={(e) => handleSelectStatus(e.target.value as StatusPreCadastro | '')}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value || 'TODOS_STATUS'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Registros por página"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value={10}>10 por página</option>
              <option value={20}>20 por página</option>
              <option value={50}>50 por página</option>
            </select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={14} />}
                onClick={handleClearFilters}
              >
                Limpar filtros
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Estado de Erro (401, 403 ou falha de rede/servidor) */}
      {!loading && errorState && (
        <Card className="p-8 text-center" role="alert">
          <div
            className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
              errorState.status === 401 || errorState.status === 403
                ? 'bg-amber-50 text-amber-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            {errorState.status === 403 ? (
              <Lock size={26} />
            ) : errorState.status === 401 ? (
              <LogIn size={26} />
            ) : (
              <AlertCircle size={26} />
            )}
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {errorState.status === 401
              ? 'Sessão expirada ou não autenticada'
              : errorState.status === 403
                ? 'Permissão insuficiente'
                : 'Erro ao carregar solicitações'}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1.5 mb-5">
            {errorState.message}
          </p>
          <div className="flex items-center justify-center gap-3">
            {errorState.status === 401 ? (
              <Button variant="primary" size="md" icon={<LogIn size={16} />} onClick={logout}>
                Fazer login novamente
              </Button>
            ) : errorState.status !== 403 ? (
              <Button
                variant="primary"
                size="md"
                icon={<RefreshCw size={16} />}
                onClick={() => void loadList()}
              >
                Tentar novamente
              </Button>
            ) : null}
          </div>
        </Card>
      )}

      {/* Estado de Carregamento */}
      {loading && (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-9 h-9 border-4 border-blue-600/20 border-t-blue-700 rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-500">
              Carregando solicitações da lista de interesse...
            </p>
          </div>
        </Card>
      )}

      {/* Estado Vazio */}
      {!loading && !errorState && pageData && items.length === 0 && (
        <EmptyState
          icon={<ClipboardList size={28} />}
          title={
            hasActiveFilters
              ? 'Nenhuma solicitação encontrada para os filtros selecionados'
              : 'Nenhuma solicitação recebida ainda'
          }
          description={
            hasActiveFilters
              ? 'Tente ajustar a categoria, o tipo ou o status para visualizar outros registros.'
              : 'Quando novas atletas enviarem o formulário na landing page, as solicitações aparecerão aqui.'
          }
          actionText={hasActiveFilters ? 'Limpar filtros' : undefined}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      )}

      {/* Listagem (Tabela Desktop + Cards Mobile) */}
      {!loading && !errorState && pageData && items.length > 0 && (
        <Card noPadding className="overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-6">Atleta</th>
                  <th className="py-3.5 px-4">Categoria / Tipo</th>
                  <th className="py-3.5 px-4">WhatsApp</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Registrado em</th>
                  <th className="py-3.5 px-6 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((item) => {
                  const idade = calcularIdade(item.dataNascimento);
                  const isMenor = item.categoria === 'SUB_15_17' || Boolean(item.nomeResponsavel);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900">{item.nomeAtleta}</div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                          {idade !== null && <span>{idade} anos</span>}
                          {isMenor && item.nomeResponsavel && (
                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                              <UserCheck size={12} />
                              Resp.: {item.nomeResponsavel}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-medium text-slate-800">
                          {CATEGORIA_PRE_CADASTRO_LABELS[item.categoria]}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {TIPO_PRE_CADASTRO_LABELS[item.tipo]}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-medium whitespace-nowrap">
                        {formatWhatsAppBr(item.whatsapp)}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={getStatusBadgeVariant(item.status)}>
                          {STATUS_PRE_CADASTRO_LABELS[item.status]}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTimeBr(item.criadoEm)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<Eye size={14} />}
                          onClick={() => handleOpenDetail(item.id)}
                        >
                          Detalhes
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-slate-100">
            {items.map((item) => {
              const idade = calcularIdade(item.dataNascimento);
              const isMenor = item.categoria === 'SUB_15_17' || Boolean(item.nomeResponsavel);
              return (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{item.nomeAtleta}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {CATEGORIA_PRE_CADASTRO_LABELS[item.categoria]} ·{' '}
                        {TIPO_PRE_CADASTRO_LABELS[item.tipo]}
                        {idade !== null ? ` · ${idade} anos` : ''}
                      </div>
                    </div>
                    <Badge variant={getStatusBadgeVariant(item.status)}>
                      {STATUS_PRE_CADASTRO_LABELS[item.status]}
                    </Badge>
                  </div>

                  {isMenor && item.nomeResponsavel && (
                    <div className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5">
                      <UserCheck size={13} />
                      <span>Responsável: {item.nomeResponsavel}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <div className="text-xs text-slate-500">
                      <div className="font-medium text-slate-700">
                        {formatWhatsAppBr(item.whatsapp)}
                      </div>
                      <div>{formatDateTimeBr(item.criadoEm)}</div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Eye size={14} />}
                      onClick={() => handleOpenDetail(item.id)}
                    >
                      Detalhes
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Paginação */}
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Mostrando <span className="font-semibold text-slate-800">{startIndex}</span> a{' '}
              <span className="font-semibold text-slate-800">{endIndex}</span> de{' '}
              <span className="font-semibold text-slate-800">{totalElements}</span>{' '}
              {totalElements === 1 ? 'registro' : 'registros'}
            </div>

            <div className="flex items-center gap-2">
              <span className="mr-2">
                Página <strong className="text-slate-800">{page + 1}</strong> de{' '}
                <strong className="text-slate-800">{Math.max(totalPages, 1)}</strong>
              </span>
              <Button
                variant="outline"
                size="sm"
                icon={<ChevronLeft size={14} />}
                disabled={pageData.first || loading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pageData.last || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                <span className="inline-flex items-center gap-1">
                  Próxima
                  <ChevronRight size={14} />
                </span>
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Modal de Detalhes, Status e Histórico */}
      <ListaInteresseDetalheModal
        preCadastroId={selectedId}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdated={handleRecordUpdated}
        onUnauthorized={handleUnauthorized}
      />
    </div>
  );
};
