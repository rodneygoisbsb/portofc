import { INTEREST_FORM_COPY } from './interest-form-config';

export function InterestStepConfirmation({
  titleId,
  message,
  onClose,
}: {
  titleId: string;
  message?: string | null;
  onClose: () => void;
}) {
  return (
    <div className="interest-step-content" role="status" aria-live="polite">
      <h2 id={titleId} className="interest-title">
        INTERESSE REGISTRADO!
      </h2>

      <p className="interest-subtitle">
        {message || INTEREST_FORM_COPY.confirmationDescription}
      </p>

      <p className="interest-footnote">
        {INTEREST_FORM_COPY.confirmationNotice}
      </p>

      <div className="interest-actions interest-actions--single">
        <button
          type="button"
          className="interest-btn interest-btn--primary"
          onClick={onClose}
        >
          <span>VOLTAR AO SITE</span>
        </button>
      </div>
    </div>
  );
}
