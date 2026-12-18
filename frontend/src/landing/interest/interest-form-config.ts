export type InterestCategoryId = 'sub-15-17' | 'adulto';

export type InterestStepId =
  | 'category'
  | 'details'
  | 'profile'
  | 'review'
  | 'confirmation';

export type InterestSubmitStatus = 'idle' | 'submitting' | 'error' | 'success';

export type InterestFutsalExperience = '' | 'sim' | 'nao';

export const COURT_POSITIONS = [
  'Goleira',
  'Fixa',
  'Ala',
  'Pivô',
  'Não tenho posição definida',
] as const;

export interface InterestCategoryOption {
  id: InterestCategoryId;
  title: string;
  displayName: string;
  day: string;
  time: string;
  location: string;
  summaryLine: string;
  minAge: number;
  maxAge: number;
  requiresGuardian: boolean;
  detailsTitle: string;
  athleteNamePlaceholder: string;
  birthDateLabel: string;
  whatsappLabel: string;
  reviewWhatsappLabel: string;
}

export interface InterestFormValues {
  category: InterestCategoryId | null;
  athleteName: string;
  birthDate: string;
  guardianName: string;
  whatsapp: string;
  isLegalGuardian: boolean;
  playedFutsal: InterestFutsalExperience;
  courtPosition: string;
  acceptedPrivacy: boolean;
}

export interface InterestSubmissionPayload {
  category: InterestCategoryId;
  athleteName: string;
  birthDateIso: string;
  guardianName: string | null;
  whatsappDigits: string;
  isLegalGuardian: boolean;
  playedFutsal: boolean;
  courtPosition: string | null;
  acceptedPrivacy: boolean;
}

/**
 * Configuração centralizada das categorias, regras etárias e textos do formulário
 * de lista de interesse / pré-inscrição (reutilizado nos dois momentos).
 */
export const INTEREST_CATEGORIES: readonly InterestCategoryOption[] = [
  {
    id: 'sub-15-17',
    title: 'SUB-15/17',
    displayName: 'Sub-15/17',
    day: 'Segunda-feira',
    time: '20h às 22h',
    location: 'Escola São José',
    summaryLine: 'SUB-15/17 · Segunda-feira, 20h às 22h',
    minAge: 14,
    maxAge: 17,
    requiresGuardian: true,
    detailsTitle: 'DADOS DA ATLETA.',
    athleteNamePlaceholder: 'Digite o nome da atleta',
    birthDateLabel: 'Data de nascimento da atleta',
    whatsappLabel: 'WhatsApp do responsável',
    reviewWhatsappLabel: 'WhatsApp do responsável',
  },
  {
    id: 'adulto',
    title: 'ADULTO',
    displayName: 'Adulto',
    day: 'Quinta-feira',
    time: '21h às 22h30',
    location: 'Escola Centrão',
    summaryLine: 'ADULTO · Quinta-feira, 21h às 22h30',
    minAge: 18,
    maxAge: 95,
    requiresGuardian: false,
    detailsTitle: 'SEUS DADOS.',
    athleteNamePlaceholder: 'Digite o nome completo',
    birthDateLabel: 'Data de nascimento',
    whatsappLabel: 'WhatsApp',
    reviewWhatsappLabel: 'WhatsApp',
  },
] as const;

export function getInterestCategoryOption(
  category: InterestCategoryId | null,
  categories: readonly InterestCategoryOption[] = INTEREST_CATEGORIES,
): InterestCategoryOption | undefined {
  if (!category) return undefined;
  return categories.find(item => item.id === category);
}

/**
 * Versão da Política de Privacidade efetivamente publicada no documento /politica-de-privacidade.
 * Deve permanecer sincronizada com o texto em landing-content.ts e com a API.
 */
export const PUBLISHED_PRIVACY_POLICY_VERSION = '1.0-minuta';

export const INTEREST_FORM_COPY = {
  freeDisclaimer: '100% gratuito · A lista não garante uma vaga.',
  guardianNotice:
    'O preenchimento deve ser feito pelo responsável legal da atleta menor de idade.',
  guardianDeclaration: 'Declaro ser responsável legal pela atleta.',
  privacyPolicyPath: '/politica-de-privacidade',
  disabledNotice:
    'As inscrições e a lista de interesse estão temporariamente indisponíveis no momento.',
  confirmationDescription:
    'Recebemos seu interesse. A equipe do Porto poderá entrar em contato pelo WhatsApp informado.',
  confirmationNotice:
    'A ficha oficial e a matrícula serão realizadas em outra etapa.',
  submitErrorFallback:
    'Não foi possível concluir o envio agora. Verifique sua conexão e tente novamente.',
} as const;
