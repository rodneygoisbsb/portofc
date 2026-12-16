import { useCallback, useMemo, useState } from 'react';
import {
  submitInterestApplication,
  type InterestCategoryId,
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

export function useInterestForm() {
  const [step, setStep] = useState<InterestStepId>('category');
  const [direction, setDirection] = useState<StepTransitionDirection>('forward');
  const [values, setValues] = useState<InterestFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<InterestFormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<InterestSubmitStatus>('idle');
  const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(null);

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
    if (!values.category) {
      setErrors({ category: 'Selecione uma categoria para continuar.' });
      return false;
    }
    setErrors({});
    setDirection('forward');
    setStep('details');
    return true;
  }, [values.category]);

  const goFromDetailsToProfile = useCallback(() => {
    const nextErrors = validateDetailsStep(values);
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return false;
    }
    setErrors({});
    setDirection('forward');
    setStep('profile');
    return true;
  }, [values]);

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
    if (submitStatus === 'submitting') return false;
    return !hasErrors(validateReviewStep(values));
  }, [submitStatus, values]);

  const submit = useCallback(async () => {
    if (submitStatus === 'submitting') return false;

    const nextErrors = validateReviewStep(values);
    const parsedDate = parseBrazilianDate(values.birthDate);
    if (hasErrors(nextErrors) || !values.category || !parsedDate) {
      setErrors(nextErrors);
      return false;
    }

    setErrors({});
    setSubmitErrorMessage(null);
    setSubmitStatus('submitting');

    try {
      await submitInterestApplication({
        category: values.category,
        athleteName: values.athleteName.trim(),
        birthDateIso: parsedDate.iso,
        guardianName:
          values.category === 'sub-15-17' ? values.guardianName.trim() : null,
        whatsappDigits: extractPhoneDigits(values.whatsapp),
        isLegalGuardian: values.isLegalGuardian,
        playedFutsal: values.playedFutsal === 'sim',
        courtPosition: values.courtPosition || null,
        acceptedPrivacy: values.acceptedPrivacy,
      });

      setSubmitStatus('success');
      setDirection('forward');
      setStep('confirmation');
      return true;
    } catch {
      setSubmitStatus('error');
      setSubmitErrorMessage(
        'Não foi possível concluir o envio agora. Tente novamente em instantes.',
      );
      return false;
    }
  }, [submitStatus, values]);

  return {
    step,
    direction,
    values,
    errors,
    submitStatus,
    submitErrorMessage,
    isDirty,
    canSubmit,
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
