import { useCallback, useMemo, useRef, useState } from 'react';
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
  versaoPoliticaPrivacidade: '1.0-minuta',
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
  const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [config, setConfig] = useState<PublicInscricoesConfigState>(DEFAULT_CONFIG_STATE);

  // Mantem chave de idempotencia somente em memoria por operacao (nunca em storage)
  const idempotencyRef = useRef<{ key: string; fingerprint: string } | null>(null);
  const isSubmittingRef = useRef(false);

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
      return data;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return null;
      }
      const message =
        err instanceof InterestApiError
          ? err.message
          : 'Não foi possível verificar a disponibilidade das inscrições.';
      setConfig(prev => ({
        ...prev,
        status: 'error',
        errorMessage: message,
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
    setSubmitErrorMessage(null);
    setConfirmationMessage(null);
    idempotencyRef.current = null;
    isSubmittingRef.current = false;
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
      versaoPoliticaPrivacidade: config.versaoPoliticaPrivacidade,
    };

    const fingerprint = JSON.stringify(apiPayload);
    if (!idempotencyRef.current || idempotencyRef.current.fingerprint !== fingerprint) {
      idempotencyRef.current = {
        key: generateIdempotencyKey(),
        fingerprint,
      };
    }

    isSubmittingRef.current = true;
    setErrors({});
    setSubmitErrorMessage(null);
    setSubmitStatus('submitting');

    try {
      const result = await postPreCadastro(idempotencyRef.current.key, apiPayload);
      setConfirmationMessage(result.data.mensagem || null);
      setSubmitStatus('success');
      setDirection('forward');
      setStep('confirmation');
      return true;
    } catch (err) {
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
          idempotencyRef.current = null;
          if (err.code === 'VERSAO_POLITICA_DESATUALIZADA') {
            await loadConfig();
            setValues(prev => ({ ...prev, acceptedPrivacy: false }));
            setErrors({
              acceptedPrivacy:
                'A Política de Privacidade foi atualizada. Leia novamente e confirme sua ciência para enviar.',
            });
            setSubmitErrorMessage(
              'A versão da Política de Privacidade foi atualizada. Confirme novamente sua ciência para concluir o envio.',
            );
            return false;
          }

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
          setConfig(prev => ({ ...prev, habilitado: false }));
          setSubmitErrorMessage(
            err.message || INTEREST_FORM_COPY.disabledNotice,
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
  }, [config.categories, config.habilitado, config.versaoPoliticaPrivacidade, loadConfig, submitStatus, values]);

  return {
    step,
    direction,
    values,
    errors,
    config,
    submitStatus,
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
