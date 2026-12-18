import type { FormEvent } from 'react';
import { AlertCircle, Check, Info, Loader2 } from 'lucide-react';
import {
  INTEREST_FORM_COPY,
  type InterestCategoryOption,
  type InterestFormValues,
  type InterestSubmitStatus,
} from './interest-form-config';
import type { InterestFormErrors } from './interest-form-validation';

export function InterestStepReview({
  titleId,
  categoryOption,
  values,
  errors,
  submitStatus,
  submitNoticeMessage,
  submitErrorMessage,
  canSubmit,
  onChangePrivacy,
  onBack,
  onSubmit,
}: {
  titleId: string;
  categoryOption: InterestCategoryOption;
  values: InterestFormValues;
  errors: InterestFormErrors;
  submitStatus: InterestSubmitStatus;
  submitNoticeMessage: string | null;
  submitErrorMessage: string | null;
  canSubmit: boolean;
  onChangePrivacy: (checked: boolean) => void;
  onBack: () => void;
  onSubmit: () => void;
}) {
  const isSubmitting = submitStatus === 'submitting';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="interest-step-content" onSubmit={handleSubmit} noValidate>
      <h2 id={titleId} className="interest-title">
        CONFIRA SEUS DADOS.
      </h2>
      <p className="interest-subtitle">Revise as informações antes de enviar.</p>

      <dl className="interest-review-card">
        <div className="interest-review-row">
          <dt className="interest-review-label">Categoria</dt>
          <dd className="interest-review-value">{categoryOption.displayName}</dd>
        </div>

        <div className="interest-review-row">
          <dt className="interest-review-label">Nome da atleta</dt>
          <dd className="interest-review-value">{values.athleteName.trim()}</dd>
        </div>

        <div className="interest-review-row">
          <dt className="interest-review-label">Nascimento</dt>
          <dd className="interest-review-value">{values.birthDate}</dd>
        </div>

        {categoryOption.requiresGuardian && (
          <div className="interest-review-row">
            <dt className="interest-review-label">Responsável legal</dt>
            <dd className="interest-review-value">{values.guardianName.trim()}</dd>
          </div>
        )}

        <div className="interest-review-row">
          <dt className="interest-review-label">
            {categoryOption.reviewWhatsappLabel}
          </dt>
          <dd className="interest-review-value">{values.whatsapp}</dd>
        </div>

        <div className="interest-review-row">
          <dt className="interest-review-label">Experiência no futsal</dt>
          <dd className="interest-review-value">
            {values.playedFutsal === 'sim' ? 'Sim' : 'Não'}
          </dd>
        </div>

        <div className="interest-review-row">
          <dt className="interest-review-label">Posição</dt>
          <dd className="interest-review-value">
            {values.courtPosition || 'Não informada'}
          </dd>
        </div>
      </dl>

      <div className="interest-field">
        <label
          className="interest-checkbox-label"
          htmlFor="interest-privacy-consent"
        >
          <input
            id="interest-privacy-consent"
            name="acceptedPrivacy"
            type="checkbox"
            className="interest-checkbox-input"
            checked={values.acceptedPrivacy}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.acceptedPrivacy)}
            aria-describedby={
              errors.acceptedPrivacy
                ? 'interest-privacy-consent-error'
                : undefined
            }
            onChange={e => onChangePrivacy(e.target.checked)}
          />
          <span className="interest-checkbox-box" aria-hidden="true">
            {values.acceptedPrivacy && <Check size={13} strokeWidth={3} />}
          </span>
          <span className="interest-checkbox-text">
            Li a{' '}
            <a
              href={INTEREST_FORM_COPY.privacyPolicyPath}
              target="_blank"
              rel="noopener noreferrer"
              className="interest-inline-link"
            >
              Política de Privacidade
            </a>{' '}
            e estou ciente do contato sobre a pré-inscrição.
          </span>
        </label>

        {errors.acceptedPrivacy && (
          <p
            id="interest-privacy-consent-error"
            className="interest-field-error"
            role="alert"
          >
            <AlertCircle size={15} aria-hidden="true" />
            <span>{errors.acceptedPrivacy}</span>
          </p>
        )}
      </div>

      {submitNoticeMessage && (
        <div className="interest-notice" role="status" aria-live="polite">
          <Info size={16} className="interest-notice-icon" aria-hidden="true" />
          <span>{submitNoticeMessage}</span>
        </div>
      )}

      {submitErrorMessage && (
        <div className="interest-submit-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{submitErrorMessage}</span>
        </div>
      )}

      <div className="interest-actions interest-actions--split">
        <button
          type="button"
          className="interest-btn interest-btn--secondary"
          disabled={isSubmitting}
          onClick={onBack}
        >
          <span>VOLTAR</span>
        </button>

        <button
          type="submit"
          className="interest-btn interest-btn--primary"
          disabled={!canSubmit || isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="interest-spinner" aria-hidden="true" />
              <span>ENVIANDO...</span>
            </>
          ) : (
            <span>ENVIAR INTERESSE</span>
          )}
        </button>
      </div>
    </form>
  );
}
