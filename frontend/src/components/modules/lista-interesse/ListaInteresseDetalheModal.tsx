import React, { useEffect, useState, useCallback } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  MessageCircle,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import { Modal } from '../../ui/Modal';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import {
  preCadastroAdminService,
  PreCadastroAdminApiError,
} from '../../../services/preCadastroAdminService';
import {
  CATEGORIA_PRE_CADASTRO_LABELS,
  POSICAO_ATLETA_LABELS,
  STATUS_PRE_CADASTRO_LABELS,
  TIPO_PRE_CADASTRO_LABELS,
  TRANSICOES_STATUS_PERMITIDAS,
  type PreCadastroAdminDetalhe,
  type PreCadastroHistoricoItem,
  type StatusPreCadastro,
} from '../../../types/preCadastro';

interface ListaInteresseDetalheModalProps {
  preCadastroId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updated: PreCadastroAdminDetalhe) => void;
  onUnauthorized: () => void;
}

export function getStatusBadgeVariant(
  status: StatusPreCadastro,
): 'info' | 'warning' | 'purple' | 'success' | 'neutral' {
  switch (status) {
    case 'RECEBIDO':
      return 'info';
    case 'EM_CONTATO':
      return 'warning';
    case 'AGUARDANDO_FICHA':
      return 'purple';
    case 'MATRICULADO':
      return 'success';
    case 'ENCERRADO':
      return 'neutral';
  }
}

export function formatWhatsAppBr(digits: string): string {
  const clean = (digits || '').replace(/\D/g, '');
  if (clean.length === 11) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
  }
  if (clean.length === 10) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
  }
  return digits || '—';
}

export function formatDateBr(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatDateTimeBr(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return '—';
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) return isoDateTime;
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(parsed);
}

export function calcularIdade(isoDate: string | null | undefined): number | null {
  if (!isoDate) return null;
  const parts = isoDate.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

function buildWhatsAppUrl(item: PreCadastroAdminDetalhe): string {
  const digits = item.whatsapp.replace(/\D/g, '');
  const phone = digits.startsWith('55') ? digits : `55${digits}`;
  const tipoLabel = TIPO_PRE_CADASTRO_LABELS[item.tipo].toLowerCase();
  const categoriaLabel = CATEGORIA_PRE_CADASTRO_LABELS[item.categoria];
  const saudacao =
    item.categoria === 'SUB_15_17' && item.nomeResponsavel
      ? `Olá, ${item.nomeResponsavel}! Aqui é a equipe do PORTO FC. Recebemos a solicitação de ${tipoLabel} da atleta ${item.nomeAtleta} para a categoria ${categoriaLabel} e gostaríamos de dar continuidade ao atendimento.`
      : `Olá, ${item.nomeAtleta}! Aqui é a equipe do PORTO FC. Recebemos sua solicitação de ${tipoLabel} para a categoria ${categoriaLabel} e gostaríamos de dar continuidade ao atendimento.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(saudacao)}`;
}

export const ListaInteresseDetalheModal: React.FC<ListaInteresseDetalheModalProps> = ({
  preCadastroId,
  isOpen,
  onClose,
  onUpdated,
  onUnauthorized,
}) => {
  const [detalhe, setDetalhe] = useState<PreCadastroAdminDetalhe | null>(null);
  const [historico, setHistorico] = useState<PreCadastroHistoricoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<StatusPreCadastro | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadDetails = useCallback(async () => {
    if (!preCadastroId) return;
    setLoading(true);
    setLoadError(null);
    setStatusFeedback(null);

    try {
      const [detalheData, historicoData] = await Promise.all([
        preCadastroAdminService.buscarPorId(preCadastroId),
        preCadastroAdminService.listarHistorico(preCadastroId),
      ]);
      setDetalhe(detalheData);
      setHistorico(historicoData);
    } catch (err) {
      if (err instanceof PreCadastroAdminApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os detalhes da solicitação.',
      );
    } finally {
      setLoading(false);
    }
  }, [preCadastroId, onUnauthorized]);

  useEffect(() => {
    if (isOpen && preCadastroId) {
      void loadDetails();
    } else {
      setDetalhe(null);
      setHistorico([]);
      setLoadError(null);
      setStatusFeedback(null);
    }
  }, [isOpen, preCadastroId, loadDetails]);

  const handleAlterarStatus = async (novoStatus: StatusPreCadastro) => {
    if (!detalhe || updatingStatus) return;
    setUpdatingStatus(novoStatus);
    setStatusFeedback(null);

    try {
      const atualizado = await preCadastroAdminService.atualizarStatus(detalhe.id, novoStatus);
      const historicoAtualizado = await preCadastroAdminService.listarHistorico(detalhe.id);
      setDetalhe(atualizado);
      setHistorico(historicoAtualizado);
      onUpdated(atualizado);
      setStatusFeedback({
        type: 'success',
        message: `Status atualizado para "${STATUS_PRE_CADASTRO_LABELS[novoStatus]}" com sucesso.`,
      });
    } catch (err) {
      if (err instanceof PreCadastroAdminApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setStatusFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Não foi possível atualizar o status.',
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const transicoesPermitidas = detalhe ? TRANSICOES_STATUS_PERMITIDAS[detalhe.status] : [];
  const idade = detalhe ? calcularIdade(detalhe.dataNascimento) : null;
  const exibirResponsavel = Boolean(
    detalhe && (detalhe.categoria === 'SUB_15_17' || detalhe.nomeResponsavel),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={detalhe ? detalhe.nomeAtleta : 'Detalhes da Solicitação'}
      description={
        detalhe
          ? `${TIPO_PRE_CADASTRO_LABELS[detalhe.tipo]} · Categoria ${CATEGORIA_PRE_CADASTRO_LABELS[detalhe.categoria]}`
          : 'Consulta de pré-cadastro e histórico de atendimento'
      }
      maxWidth="2xl"
    >
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <div className="w-8 h-8 border-3 border-blue-600/20 border-t-blue-700 rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando detalhes e histórico...</p>
        </div>
      )}

      {!loading && loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-rose-700">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{loadError}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadDetails()}>
            Tentar novamente
          </Button>
        </div>
      )}

      {!loading && !loadError && detalhe && (
        <div className="space-y-6">
          {/* Status atual + Ação explícita WhatsApp */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status atual:
              </span>
              <Badge variant={getStatusBadgeVariant(detalhe.status)}>
                {STATUS_PRE_CADASTRO_LABELS[detalhe.status]}
              </Badge>
              <Badge variant="neutral">{TIPO_PRE_CADASTRO_LABELS[detalhe.tipo]}</Badge>
            </div>

            <a
              href={buildWhatsAppUrl(detalhe)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition-all"
            >
              <MessageCircle size={16} />
              <span>Contatar via WhatsApp</span>
              <ExternalLink size={14} className="opacity-80" />
            </a>
          </div>

          {/* Dados da Atleta */}
          <section aria-labelledby="detalhe-atleta-heading" className="space-y-3">
            <h4
              id="detalhe-atleta-heading"
              className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5"
            >
              <User size={14} />
              Dados da Atleta
            </h4>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white border border-slate-100">
                <dt className="text-xs font-medium text-slate-400">Nome completo</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">{detalhe.nomeAtleta}</dd>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-100">
                <dt className="text-xs font-medium text-slate-400">Data de nascimento</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Calendar size={14} className="text-slate-400" />
                  <span>
                    {formatDateBr(detalhe.dataNascimento)}
                    {idade !== null ? ` (${idade} anos)` : ''}
                  </span>
                </dd>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-100">
                <dt className="text-xs font-medium text-slate-400">
                  {exibirResponsavel ? 'WhatsApp do responsável' : 'WhatsApp'}
                </dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                  {formatWhatsAppBr(detalhe.whatsapp)}
                </dd>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-100">
                <dt className="text-xs font-medium text-slate-400">Categoria</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                  {CATEGORIA_PRE_CADASTRO_LABELS[detalhe.categoria]}
                </dd>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-100">
                <dt className="text-xs font-medium text-slate-400">Experiência no futsal</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                  {detalhe.possuiExperiencia ? 'Sim' : 'Não'}
                </dd>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-100">
                <dt className="text-xs font-medium text-slate-400">Posição em quadra</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                  {detalhe.posicao ? POSICAO_ATLETA_LABELS[detalhe.posicao] : 'Não informada'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Dados do Responsável Legal (quando aplicável) */}
          {exibirResponsavel && (
            <section
              aria-labelledby="detalhe-responsavel-heading"
              className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/70 space-y-3"
            >
              <h4
                id="detalhe-responsavel-heading"
                className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5"
              >
                <UserCheck size={14} />
                Responsável Legal (Atleta menor de idade)
              </h4>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <dt className="text-xs font-medium text-amber-800/80">Nome do responsável</dt>
                  <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                    {detalhe.nomeResponsavel || 'Não informado'}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-amber-800/80">
                    Declaração de responsabilidade
                  </dt>
                  <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                    {detalhe.declaracaoResponsavel ? 'Confirmada no envio' : 'Não confirmada'}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {/* Metadados e Ciência de Privacidade */}
          <section
            aria-label="Informações de registro e privacidade"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600"
          >
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="font-medium text-slate-400 flex items-center gap-1">
                <ShieldCheck size={13} />
                Política de Privacidade
              </div>
              <div className="font-semibold text-slate-800 mt-1">
                Versão {detalhe.versaoPoliticaPrivacidade}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Aceita em {formatDateTimeBr(detalhe.cienciaPrivacidadeEm)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="font-medium text-slate-400 flex items-center gap-1">
                <Clock size={13} />
                Registrado em
              </div>
              <div className="font-semibold text-slate-800 mt-1">
                {formatDateTimeBr(detalhe.criadoEm)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="font-medium text-slate-400 flex items-center gap-1">
                <Clock size={13} />
                Última atualização
              </div>
              <div className="font-semibold text-slate-800 mt-1">
                {formatDateTimeBr(detalhe.atualizadoEm)}
              </div>
            </div>
          </section>

          {/* Alteração de Status */}
          <section
            aria-labelledby="detalhe-status-heading"
            className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-3"
          >
            <div>
              <h4
                id="detalhe-status-heading"
                className="text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Alterar Status do Atendimento
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Apenas as transições permitidas para o status atual ficam disponíveis. A matrícula
                definitiva ocorre em etapa posterior de homologação.
              </p>
            </div>

            {statusFeedback && (
              <div
                role="alert"
                className={`p-3 rounded-xl text-sm flex items-start gap-2 border ${
                  statusFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {statusFeedback.type === 'success' ? (
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                )}
                <span>{statusFeedback.message}</span>
              </div>
            )}

            {transicoesPermitidas.length > 0 ? (
              <div className="flex flex-wrap gap-2.5">
                {transicoesPermitidas.map((proximoStatus) => (
                  <Button
                    key={proximoStatus}
                    variant={proximoStatus === 'ENCERRADO' ? 'outline' : 'primary'}
                    size="sm"
                    loading={updatingStatus === proximoStatus}
                    disabled={updatingStatus !== null}
                    onClick={() => void handleAlterarStatus(proximoStatus)}
                  >
                    Mover para {STATUS_PRE_CADASTRO_LABELS[proximoStatus]}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-xs font-medium text-slate-500 bg-slate-50 px-3 py-2 rounded-lg">
                Este registro está em estado final ({STATUS_PRE_CADASTRO_LABELS[detalhe.status]}) e
                não possui novas transições disponíveis.
              </p>
            )}
          </section>

          {/* Histórico de Atendimento */}
          <section aria-labelledby="detalhe-historico-heading" className="space-y-3">
            <h4
              id="detalhe-historico-heading"
              className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5"
            >
              <History size={14} />
              Histórico de Atendimento ({historico.length})
            </h4>

            {historico.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
                Nenhuma alteração de status registrada até o momento.
              </div>
            ) : (
              <ol className="space-y-2.5">
                {historico.map((entry) => (
                  <li
                    key={entry.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {entry.statusAnterior ? (
                        <>
                          <Badge variant={getStatusBadgeVariant(entry.statusAnterior)}>
                            {STATUS_PRE_CADASTRO_LABELS[entry.statusAnterior]}
                          </Badge>
                          <ArrowRight size={14} className="text-slate-400" />
                        </>
                      ) : null}
                      <Badge variant={getStatusBadgeVariant(entry.novoStatus)}>
                        {STATUS_PRE_CADASTRO_LABELS[entry.novoStatus]}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-500 sm:text-right">
                      <span className="font-medium text-slate-700">{entry.usuarioAutenticado}</span>
                      <span className="mx-1.5">·</span>
                      <span>{formatDateTimeBr(entry.alteradoEm)}</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
};
