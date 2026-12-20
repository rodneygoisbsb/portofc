import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ensureBackendReadyForSubmit,
  getBackendAvailabilityState,
} from './backend-warmup';
import {
  InterestApiError,
  fetchPublicInscricoesConfig,
  generateIdempotencyKey,
  mapCategoryToApi,
  mapPositionToApi,
  mergeBackendCategories,
  postPreCadastro,
  type ApiTipoPreCadastro,
} from './interest-api';
import {
  INTEREST_CATEGORIES,
  INTEREST_FORM_COPY,
  PUBLISHED_PRIVACY_POLICY_VERSION,
  type InterestCategoryId,
  type InterestCategoryOption,
  type InterestFormValues,
  type InterestFutsalExperience,
  type InterestStepId,
  type InterestSubmitStatus,
} from './interest-form-config';
import {
  extractPhoneDigits,
  formatBrazilianDate,
  formatBrazilianPhone,
  hasErrors,
  parseBrazilianDate,
  validateDetailsStep,
  validateProfileStep,
  validateReviewStep,
  type InterestFieldName,
  type InterestFormErrors,
} from './interest-form-validation';

const INITIAL_VALUES: InterestFormValues = {
  category: null,
  athleteName: '',
  birthDate: '',
  guardianName: '',
  whatsapp: '',
  isLegalGuardian: false,
  playedFutsal: '',
  courtPosition: '',
  acceptedPrivacy: false,
};

export type StepTransitionDirection = 'forward' | 'backward';
export type ConfigLoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PublicInscricoesConfigState {
  status: ConfigLoadStatus;
  habilitado: boolean;
  modo: ApiTipoPreCadastro;
  versaoPoliticaPrivacidade: string;
  categories: readonly InterestCategoryOption[];
  errorMessage: string | null;
}

const DEFAULT_CONFIG_STATE: PublicInscricoesConfigState = {
  status: 'idle',
  habilitado: true,
  modo: 'LISTA_INTERESSE',
  versaoPoliticaPrivacidade: PUBLISHED_PRIVACY_POLICY_VERSION,
  categories: INTEREST_CATEGORIES,
  errorMessage: null,
};

const DETAILS_FIELDS: ReadonlySet<InterestFieldName> = new Set([
  'athleteName',
  'birthDate',
  'guardianName',
  'whatsapp',
  'isLegalGuardian',
]);

const PROFILE_FIELDS: ReadonlySet<InterestFieldName> = new Set([
  'playedFutsal',
  'courtPosition',
]);

export function useInterestForm() {
  const [step, setStep] = useState<InterestStepId>('category');
  const [direction, setDirection] = useState<StepTransitionDirection>('forward');
  const [values, setValues] = useState<InterestFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<InterestFormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<InterestSubmitStatus>('idle');
  const [submitNoticeMessage, setSubmitNoticeMessage] = useState<string | null>(null);
  const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [config, setConfig] = useState<PublicInscricoesConfigState>(DEFAULT_CONFIG_STATE);

  // Mantem chave de idempotencia somente em memoria por operacao (nunca em storage)
  const idempotencyRef = useRef<{ key: string; fingerprint: string } | null>(null);
  const isSubmittingRef = useRef(false);
  // Versao exata da Politica de Privacidade sobre a qual a usuaria marcou ciencia
  const acceptedPolicyVersionRef = useRef<string | null>(null);
  const acceptedPrivacyRef = useRef(false);

  const loadConfig = useCallback(async (signal?: AbortSignal) => {
    setConfig(prev => ({ ...prev, status: 'loading', errorMessage: null }));
    try {
      const data = await fetchPublicInscricoesConfig(signal);
      const mergedCategories = mergeBackendCategories(
        INTEREST_CATEGORIES,
        data.categorias,
      );
      setConfig({
        status: 'ready',
        habilitado: data.habilitado,
        modo: data.modo,
        versaoPoliticaPrivacidade: data.versaoPoliticaPrivacidade,
        categories: mergedCategories,
        errorMessage: null,
      });

      // Se a usuaria ja havia marcado ciencia sobre outra versao,
      // exige nova confirmacao sem substituir silenciosamente.
      if (
        acceptedPrivacyRef.current &&
        acceptedPolicyVersionRef.current !== data.versaoPoliticaPrivacidade
      ) {
        acceptedPrivacyRef.current = false;
        acceptedPolicyVersionRef.current = null;
        setValues(prev => ({ ...prev, acceptedPrivacy: false }));
        const versionMismatchWithPublished =
          data.versaoPoliticaPrivacidade !== PUBLISHED_PRIVACY_POLICY_VERSION;
        setErrors(prev => ({
          ...prev,
          acceptedPrivacy: versionMismatchWithPublished
            ? `A Política de Privacidade foi atualizada (${data.versaoPoliticaPrivacidade}), mas o documento exibido nesta página ainda corresponde à versão ${PUBLISHED_PRIVACY_POLICY_VERSION}. Recarregue a página para ler o texto atualizado.`
            : `A Política de Privacidade foi atualizada (versão ${data.versaoPoliticaPrivacidade}). Leia novamente e confirme sua ciência para enviar.`,
        }));
      }

      return data;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return null;
      }
      const isWarming = getBackendAvailabilityState() === 'warming';
      const message =
        err instanceof InterestApiError
          ? err.message
          : 'Não foi possível verificar a disponibilidade das inscrições.';
      // Durante cold start / inicialização, permite o preenchimento normalmente sem travar a usuária
      setConfig(prev => ({
        ...prev,
        status: 'error',
        errorMessage: isWarming ? null : message,
      }));
      return null;
    }
  }, []);

  const isDirty = useMemo(() => {
    if (step === 'confirmation') return false;
    return Boolean(
      values.category ||
        values.athleteName.trim() ||
        values.birthDate.trim() ||
        values.guardianName.trim() ||
        values.whatsapp.trim() ||
        values.isLegalGuardian ||
        values.playedFutsal ||
        values.courtPosition ||
        values.acceptedPrivacy,
    );
  }, [step, values]);

  const reset = useCallback(() => {
    setStep('category');
    setDirection('forward');
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitStatus('idle');
    setSubmitNoticeMessage(null);
    setSubmitErrorMessage(null);
    setConfirmationMessage(null);
    idempotencyRef.current = null;
    isSubmittingRef.current = false;
    acceptedPolicyVersionRef.current = null;
    acceptedPrivacyRef.current = false;
  }, []);

  const clearFieldError = useCallback((field: InterestFieldName) => {
    setErrors(prev => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const selectCategory = useCallback((nextCategory: InterestCategoryId) => {
    setValues(prev => {
      if (prev.category === nextCategory) return prev;
      // Limpa somente campos exclusivos de categoria incompatível (responsável legal)
      return {
        ...prev,
        category: nextCategory,
        guardianName: nextCategory === 'sub-15-17' ? prev.guardianName : '',
        isLegalGuardian: false,
      };
    });
    setErrors({});
    setSubmitErrorMessage(null);
  }, []);

  const setAthleteName = useCallback(
    (raw: string) => {
      setValues(prev => ({ ...prev, athleteName: raw }));
      clearFieldError('athleteName');
    },
    [clearFieldError],
  );

  const setBirthDate = useCallback(
    (raw: string) => {
      setValues(prev => ({ ...prev, birthDate: formatBrazilianDate(raw) }));
      clearFieldError('birthDate');
    },
    [clearFieldError],
  );

  const setGuardianName = useCallback(
    (raw: string) => {
      setValues(prev => ({ ...prev, guardianName: raw }));
      clearFieldError('guardianName');
    },
    [clearFieldError],
  );

  const setWhatsapp = useCallback(
    (raw: string) => {
      setValues(prev => ({ ...prev, whatsapp: formatBrazilianPhone(raw) }));
      clearFieldError('whatsapp');
    },
    [clearFieldError],
  );

  const setIsLegalGuardian = useCallback(
    (checked: boolean) => {
      setValues(prev => ({ ...prev, isLegalGuardian: checked }));
      clearFieldError('isLegalGuardian');
    },
    [clearFieldError],
  );

  const setPlayedFutsal = useCallback(
    (value: InterestFutsalExperience) => {
      setValues(prev => ({ ...prev, playedFutsal: value }));
      clearFieldError('playedFutsal');
    },
    [clearFieldError],
  );

  const setCourtPosition = useCallback(
    (value: string) => {
      setValues(prev => ({ ...prev, courtPosition: value }));
      clearFieldError('courtPosition');
    },
    [clearFieldError],
  );

  const setAcceptedPrivacy = useCallback(
    (checked: boolean) => {
      acceptedPrivacyRef.current = checked;
      acceptedPolicyVersionRef.current = checked
        ? PUBLISHED_PRIVACY_POLICY_VERSION
        : null;
      setValues(prev => ({ ...prev, acceptedPrivacy: checked }));
      clearFieldError('acceptedPrivacy');
    },
    [clearFieldError],
  );

  const goFromCategoryToDetails = useCallback(() => {
    if (!config.habilitado) {
      setErrors({ category: INTEREST_FORM_COPY.disabledNotice });
      return false;
    }
    if (!values.category) {
      setErrors({ category: 'Selecione uma categoria para continuar.' });
      return false;
    }
    setErrors({});
    setDirection('forward');
    setStep('details');
    return true;
  }, [config.habilitado, values.category]);

  const goFromDetailsToProfile = useCallback(() => {
    const nextErrors = validateDetailsStep(values, config.categories);
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return false;
    }
    setErrors({});
    setDirection('forward');
    setStep('profile');
    return true;
  }, [config.categories, values]);

  const goFromProfileToReview = useCallback(() => {
    const nextErrors = validateProfileStep(values);
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return false;
    }
    setErrors({});
    setDirection('forward');
    setStep('review');
    return true;
  }, [values]);

  const goBack = useCallback(() => {
    setErrors({});
    setSubmitErrorMessage(null);
    setDirection('backward');
    setStep(prev => {
      if (prev === 'review') return 'profile';
      if (prev === 'profile') return 'details';
      if (prev === 'details') return 'category';
      return prev;
    });
  }, []);

  const canSubmit = useMemo(() => {
    if (submitStatus === 'submitting' || !config.habilitado) return false;
    return !hasErrors(validateReviewStep(values, config.categories));
  }, [config.categories, config.habilitado, submitStatus, values]);

  const submit = useCallback(async () => {
    if (isSubmittingRef.current || submitStatus === 'submitting') return false;

    if (!config.habilitado) {
      setSubmitStatus('error');
      setSubmitErrorMessage(INTEREST_FORM_COPY.disabledNotice);
      return false;
    }

    const nextErrors = validateReviewStep(values, config.categories);
    const parsedDate = parseBrazilianDate(values.birthDate);
    if (hasErrors(nextErrors) || !values.category || !parsedDate) {
      setErrors(nextErrors);
      return false;
    }

    isSubmittingRef.current = true;
    setErrors({});
    setSubmitErrorMessage(null);
    setSubmitNoticeMessage(null);
    setSubmitStatus('submitting');

    try {
      // Verifica disponibilidade do backend antes do envio (tolerando cold start do Render)
      const health = await ensureBackendReadyForSubmit({
        onWarming: () => {
          setSubmitNoticeMessage('Estamos preparando tudo para registrar seu interesse.');
        },
      });

      if (!health.ok) {
        setSubmitNoticeMessage(null);
        setSubmitStatus('error');
        setSubmitErrorMessage(
          'O sistema está temporariamente indisponível no momento. Seus dados foram mantidos; tente enviar novamente em instantes.',
        );
        return false;
      }

      let activePolicyVersion = config.versaoPoliticaPrivacidade;
      if (config.status !== 'ready') {
        const refreshed = await loadConfig();
        if (!refreshed) {
          // Interrompe o envio se nao houver configuracao publica valida (nao usa fallback/padrao)
          setSubmitNoticeMessage(null);
          setSubmitStatus('error');
          setSubmitErrorMessage(
            'Não foi possível validar as configurações atuais de inscrição. Seus dados foram mantidos; tente enviar novamente em instantes.',
          );
          return false;
        }
        activePolicyVersion = refreshed.versaoPoliticaPrivacidade;
        if (!refreshed.habilitado) {
          setSubmitNoticeMessage(null);
          setSubmitStatus('error');
          setSubmitErrorMessage(INTEREST_FORM_COPY.disabledNotice);
          return false;
        }
      }

      // Se a API exigir uma versão cujo documento ainda não está publicado no site,
      // bloqueia consentimento viciado sobre texto desatualizado.
      if (activePolicyVersion !== PUBLISHED_PRIVACY_POLICY_VERSION) {
        acceptedPrivacyRef.current = false;
        acceptedPolicyVersionRef.current = null;
        setValues(prev => ({ ...prev, acceptedPrivacy: false }));
        setErrors({
          acceptedPrivacy: `A Política de Privacidade foi atualizada (${activePolicyVersion}), mas o documento exibido nesta página ainda corresponde à versão ${PUBLISHED_PRIVACY_POLICY_VERSION}. Recarregue a página para ler o texto atualizado.`,
        });
        setSubmitNoticeMessage(null);
        setSubmitStatus('error');
        setSubmitErrorMessage(
          'A Política de Privacidade foi atualizada. Recarregue a página para ler o documento vigente antes de confirmar sua ciência.',
        );
        return false;
      }

      // Nunca substitui silenciosamente a versao da Politica de Privacidade no payload:
      // exige nova confirmacao caso a versao vigente difira da versao aceita pela usuaria.
      if (acceptedPolicyVersionRef.current !== activePolicyVersion) {
        acceptedPrivacyRef.current = false;
        acceptedPolicyVersionRef.current = null;
        setValues(prev => ({ ...prev, acceptedPrivacy: false }));
        setErrors({
          acceptedPrivacy: `A Política de Privacidade foi atualizada (versão ${activePolicyVersion}). Leia novamente e confirme sua ciência para enviar.`,
        });
        setSubmitNoticeMessage(null);
        setSubmitStatus('error');
        setSubmitErrorMessage(
          `A Política de Privacidade foi atualizada para a versão ${activePolicyVersion}. Confirme novamente sua ciência para concluir o envio.`,
        );
        return false;
      }

      const apiPayload = {
        categoria: mapCategoryToApi(values.category),
        nomeAtleta: values.athleteName.trim(),
        dataNascimento: parsedDate.iso,
        whatsapp: extractPhoneDigits(values.whatsapp),
        nomeResponsavel:
          values.category === 'sub-15-17' ? values.guardianName.trim() : null,
        declaracaoResponsavel:
          values.category === 'sub-15-17' ? values.isLegalGuardian : null,
        possuiExperiencia: values.playedFutsal === 'sim',
        posicao: mapPositionToApi(values.courtPosition || null),
        cienciaPrivacidade: values.acceptedPrivacy,
        versaoPoliticaPrivacidade: activePolicyVersion,
      };

      const fingerprint = JSON.stringify(apiPayload);
      if (!idempotencyRef.current || idempotencyRef.current.fingerprint !== fingerprint) {
        idempotencyRef.current = {
          key: generateIdempotencyKey(),
          fingerprint,
        };
      }

      setSubmitNoticeMessage(null);
      const result = await postPreCadastro(idempotencyRef.current.key, apiPayload);
      setConfirmationMessage(result.data.mensagem || null);
      setSubmitStatus('success');
      setDirection('forward');
      setStep('confirmation');
      return true;
    } catch (err) {
      setSubmitNoticeMessage(null);
      setSubmitStatus('error');

      if (err instanceof InterestApiError) {
        if (err.status === 400) {
          if (hasErrors(err.fieldErrors)) {
            setErrors(err.fieldErrors);
            const errorFields = Object.keys(err.fieldErrors) as InterestFieldName[];
            if (errorFields.some(f => DETAILS_FIELDS.has(f))) {
              setDirection('backward');
              setStep('details');
            } else if (errorFields.some(f => PROFILE_FIELDS.has(f))) {
              setDirection('backward');
              setStep('profile');
            } else if (errorFields.includes('category')) {
              setDirection('backward');
              setStep('category');
            }
          }
          setSubmitErrorMessage(err.message);
          return false;
        }

        if (err.status === 409) {
          if (err.code === 'VERSAO_POLITICA_DESATUALIZADA') {
            idempotencyRef.current = null;
            acceptedPrivacyRef.current = false;
            acceptedPolicyVersionRef.current = null;
            const refreshed = await loadConfig();
            setValues(prev => ({ ...prev, acceptedPrivacy: false }));
            const nextVersion = refreshed?.versaoPoliticaPrivacidade;
            const versionMismatchWithPublished =
              Boolean(nextVersion) && nextVersion !== PUBLISHED_PRIVACY_POLICY_VERSION;

            if (versionMismatchWithPublished) {
              setErrors({
                acceptedPrivacy: `A Política de Privacidade foi atualizada (${nextVersion}), mas o documento exibido nesta página ainda corresponde à versão ${PUBLISHED_PRIVACY_POLICY_VERSION}. Recarregue a página para ler o texto atualizado.`,
              });
              setSubmitErrorMessage(
                'A Política de Privacidade foi atualizada. Recarregue a página para ler o documento vigente antes de confirmar sua ciência.',
              );
              return false;
            }

            const versionHint = nextVersion ? ` (versão ${nextVersion})` : '';
            setErrors({
              acceptedPrivacy: `A Política de Privacidade foi atualizada${versionHint}. Leia novamente e confirme sua ciência para enviar.`,
            });
            setSubmitErrorMessage(
              `A versão da Política de Privacidade foi atualizada${versionHint}. Confirme novamente sua ciência para concluir o envio.`,
            );
            return false;
          }

          idempotencyRef.current = null;
          setSubmitErrorMessage(
            'Esta tentativa entrou em conflito com um envio anterior. Revise os dados e tente enviar novamente.',
          );
          return false;
        }

        if (err.status === 429) {
          const waitText = err.retryAfterSeconds
            ? ` Aguarde cerca de ${err.retryAfterSeconds} segundos antes de tentar novamente.`
            : ' Aguarde alguns instantes antes de tentar novamente.';
          setSubmitErrorMessage(
            `Muitas tentativas em um curto intervalo.${waitText}`,
          );
          return false;
        }

        if (err.status === 503) {
          if (err.code === 'COLETA_DESABILITADA') {
            setConfig(prev => ({ ...prev, habilitado: false }));
            setSubmitErrorMessage(
              err.message || INTEREST_FORM_COPY.disabledNotice,
            );
            return false;
          }
          setSubmitErrorMessage(
            'O sistema está temporariamente indisponível. Seus dados foram preservados; tente enviar novamente em alguns instantes.',
          );
          return false;
        }

        setSubmitErrorMessage(err.message);
        return false;
      }

      setSubmitErrorMessage(INTEREST_FORM_COPY.submitErrorFallback);
      return false;
    } finally {
      isSubmittingRef.current = false;
    }
  }, [
    config.categories,
    config.habilitado,
    config.status,
    config.versaoPoliticaPrivacidade,
    loadConfig,
    submitStatus,
    values,
  ]);

  return {
    step,
    direction,
    values,
    errors,
    config,
    submitStatus,
    submitNoticeMessage,
    submitErrorMessage,
    confirmationMessage,
    isDirty,
    canSubmit,
    loadConfig,
    reset,
    selectCategory,
    setAthleteName,
    setBirthDate,
    setGuardianName,
    setWhatsapp,
    setIsLegalGuardian,
    setPlayedFutsal,
    setCourtPosition,
    setAcceptedPrivacy,
    goFromCategoryToDetails,
    goFromDetailsToProfile,
    goFromProfileToReview,
    goBack,
    submit,
  };
}
