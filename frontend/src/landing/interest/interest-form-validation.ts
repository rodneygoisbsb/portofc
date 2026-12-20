import {
  COURT_POSITIONS,
  INTEREST_CATEGORIES,
  getInterestCategoryOption,
  type InterestCategoryId,
  type InterestCategoryOption,
  type InterestFormValues,
} from './interest-form-config';

export type InterestFieldName =
  | 'category'
  | 'athleteName'
  | 'birthDate'
  | 'guardianName'
  | 'whatsapp'
  | 'isLegalGuardian'
  | 'playedFutsal'
  | 'courtPosition'
  | 'acceptedPrivacy';

export type InterestFormErrors = Partial<Record<InterestFieldName, string>>;

/** Extrai somente dígitos do telefone (máximo 11: DDD + 9 dígitos). */
export function extractPhoneDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 11);
}

/** Aplica máscara brasileira de telefone/WhatsApp: (DD) 99999-9999 ou (DD) 9999-9999. */
export function formatBrazilianPhone(value: string): string {
  const digits = extractPhoneDigits(value);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** Aplica máscara brasileira de data de nascimento: DD/MM/AAAA. */
export function formatBrazilianDate(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export interface ParsedBirthDate {
  day: number;
  month: number;
  year: number;
  iso: string;
}

/** Interpreta e valida uma data real do calendário no formato DD/MM/AAAA. */
export function parseBrazilianDate(value: string): ParsedBirthDate | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1920) {
    return null;
  }

  const probe = new Date(year, month - 1, day);
  if (
    probe.getFullYear() !== year ||
    probe.getMonth() !== month - 1 ||
    probe.getDate() !== day
  ) {
    return null;
  }

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return { day, month, year, iso: `${year}-${mm}-${dd}` };
}

/** Calcula a idade completa em anos na data de referência. */
export function calculateAgeYears(
  parsed: ParsedBirthDate,
  today: Date = new Date(),
): number {
  let age = today.getFullYear() - parsed.year;
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();
  if (
    currentMonth < parsed.month ||
    (currentMonth === parsed.month && currentDay < parsed.day)
  ) {
    age -= 1;
  }
  return age;
}

/**
 * Valida nome completo permitindo acentos, hífens, apóstrofos e espaços internos,
 * rejeitando valores vazios, somente espaços ou sem letras.
 */
export function validateFullName(
  value: string,
  emptyMessage = 'Informe o nome completo.',
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return emptyMessage;
  }
  if (trimmed.length < 3) {
    return 'Digite pelo menos 3 caracteres para o nome.';
  }
  if (!/\p{L}/u.test(trimmed)) {
    return 'Informe um nome válido.';
  }
  return undefined;
}

/** Valida data de nascimento e compatibilidade etária com a categoria escolhida. */
export function validateBirthDateForCategory(
  value: string,
  category: InterestCategoryId,
  categories: readonly InterestCategoryOption[] = INTEREST_CATEGORIES,
): string | undefined {
  if (!value.trim()) {
    return 'Informe a data de nascimento.';
  }
  const parsed = parseBrazilianDate(value);
  if (!parsed) {
    return 'Informe uma data válida no formato DD/MM/AAAA.';
  }

  const today = new Date();
  const birth = new Date(parsed.year, parsed.month - 1, parsed.day);
  if (birth > today) {
    return 'A data de nascimento não pode ser futura.';
  }

  const age = calculateAgeYears(parsed, today);
  const categoryConfig = getInterestCategoryOption(category, categories);
  if (!categoryConfig) return undefined;

  if (category === 'adulto' && age < categoryConfig.minAge) {
    return `A categoria Adulto é destinada a atletas a partir de ${categoryConfig.minAge} anos.`;
  }

  if (
    category === 'sub-15-17' &&
    (age < categoryConfig.minAge || age > categoryConfig.maxAge)
  ) {
    return `A categoria Sub-15/17 é destinada a atletas de ${categoryConfig.minAge} a ${categoryConfig.maxAge} anos.`;
  }

  if (age > categoryConfig.maxAge) {
    return 'Verifique o ano de nascimento informado.';
  }

  return undefined;
}

/** Valida telefone brasileiro (10 ou 11 dígitos, DDD entre 11 e 99). */
export function validateBrazilianPhone(value: string): string | undefined {
  const digits = extractPhoneDigits(value);
  if (!digits) {
    return 'Informe um número de WhatsApp com DDD.';
  }
  if (digits.length < 10 || digits.length > 11) {
    return 'Informe um WhatsApp válido com DDD (10 ou 11 dígitos).';
  }
  const ddd = Number(digits.slice(0, 2));
  if (ddd < 11 || ddd > 99) {
    return 'Informe um DDD válido.';
  }
  if (/^(\d)\1+$/.test(digits) || /^(\d)\1+$/.test(digits.slice(2))) {
    return 'Informe um número de WhatsApp válido.';
  }
  return undefined;
}

export function validateDetailsStep(
  values: InterestFormValues,
  categories: readonly InterestCategoryOption[] = INTEREST_CATEGORIES,
): InterestFormErrors {
  const errors: InterestFormErrors = {};
  const categoryConfig = getInterestCategoryOption(values.category, categories);

  if (!categoryConfig || !values.category) {
    errors.category = 'Selecione uma categoria para continuar.';
    return errors;
  }

  const athleteNameError = validateFullName(
    values.athleteName,
    'Informe o nome completo da atleta.',
  );
  if (athleteNameError) errors.athleteName = athleteNameError;

  const birthDateError = validateBirthDateForCategory(
    values.birthDate,
    values.category,
    categories,
  );
  if (birthDateError) errors.birthDate = birthDateError;

  if (categoryConfig.requiresGuardian) {
    const guardianNameError = validateFullName(
      values.guardianName,
      'Informe o nome completo do responsável legal.',
    );
    if (guardianNameError) errors.guardianName = guardianNameError;
  }

  const phoneError = validateBrazilianPhone(values.whatsapp);
  if (phoneError) errors.whatsapp = phoneError;

  if (categoryConfig.requiresGuardian && !values.isLegalGuardian) {
    errors.isLegalGuardian =
      'Confirme a declaração de responsável legal para continuar.';
  }

  return errors;
}

export function validateProfileStep(values: InterestFormValues): InterestFormErrors {
  const errors: InterestFormErrors = {};

  if (values.playedFutsal !== 'sim' && values.playedFutsal !== 'nao') {
    errors.playedFutsal = 'Informe se já praticou futsal.';
  }

  if (
    values.courtPosition &&
    !(COURT_POSITIONS as readonly string[]).includes(values.courtPosition)
  ) {
    errors.courtPosition = 'Selecione uma posição válida.';
  }

  return errors;
}

export function validateReviewStep(
  values: InterestFormValues,
  categories: readonly InterestCategoryOption[] = INTEREST_CATEGORIES,
): InterestFormErrors {
  const errors: InterestFormErrors = {
    ...validateDetailsStep(values, categories),
    ...validateProfileStep(values),
  };

  if (!values.acceptedPrivacy) {
    errors.acceptedPrivacy =
      'Confirme a ciência da Política de Privacidade para enviar.';
  }

  return errors;
}

export function hasErrors(errors: InterestFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}
