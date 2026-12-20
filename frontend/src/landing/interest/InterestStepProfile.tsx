import type { FormEvent } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import {
  COURT_POSITIONS,
  type InterestFormValues,
  type InterestFutsalExperience,
} from './interest-form-config';
import type { InterestFormErrors } from './interest-form-validation';

export function InterestStepProfile({
  titleId,
  values,
  errors,
  onChangePlayedFutsal,
  onChangeCourtPosition,
  onBack,
  onContinue,
}: {
  titleId: string;
  values: InterestFormValues;
  errors: InterestFormErrors;
  onChangePlayedFutsal: (value: InterestFutsalExperience) => void;
  onChangeCourtPosition: (value: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onContinue();
  }

  return (
    <form className="interest-step-content" onSubmit={handleSubmit} noValidate>
      <h2 id={titleId} className="interest-title">
        PERFIL ESPORTIVO.
      </h2>
      <p className="interest-category-summary">
        Conte um pouco sobre sua experiência.
      </p>

      <div className="interest-fields">
        <div className="interest-field">
          <label className="interest-label" htmlFor="interest-played-futsal">
            Já praticou futsal?
          </label>
          <div className="interest-select-wrap">
            <select
              id="interest-played-futsal"
              name="playedFutsal"
              required
              className="interest-select"
              data-placeholder={!values.playedFutsal ? 'true' : 'false'}
              value={values.playedFutsal}
              aria-invalid={Boolean(errors.playedFutsal)}
              aria-describedby={
                errors.playedFutsal ? 'interest-played-futsal-error' : undefined
              }
              onChange={e =>
                onChangePlayedFutsal(e.target.value as InterestFutsalExperience)
              }
            >
              <option value="">Selecione Sim ou Não</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </select>
            <ChevronDown
              size={18}
              className="interest-select-icon"
              aria-hidden="true"
            />
          </div>
          {errors.playedFutsal && (
            <p
              id="interest-played-futsal-error"
              className="interest-field-error"
              role="alert"
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errors.playedFutsal}</span>
            </p>
          )}
        </div>

        <div className="interest-field">
          <label className="interest-label" htmlFor="interest-court-position">
            Posição em quadra (opcional)
          </label>
          <div className="interest-select-wrap">
            <select
              id="interest-court-position"
              name="courtPosition"
              className="interest-select"
              data-placeholder={!values.courtPosition ? 'true' : 'false'}
              value={values.courtPosition}
              aria-invalid={Boolean(errors.courtPosition)}
              aria-describedby={
                errors.courtPosition ? 'interest-court-position-error' : undefined
              }
              onChange={e => onChangeCourtPosition(e.target.value)}
            >
              <option value="">Selecione sua posição</option>
              {COURT_POSITIONS.map(position => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              className="interest-select-icon"
              aria-hidden="true"
            />
          </div>
          {errors.courtPosition && (
            <p
              id="interest-court-position-error"
              className="interest-field-error"
              role="alert"
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errors.courtPosition}</span>
            </p>
          )}
        </div>
      </div>

      <div className="interest-actions interest-actions--split">
        <button
          type="button"
          className="interest-btn interest-btn--secondary"
          onClick={onBack}
        >
          <span>VOLTAR</span>
        </button>

        <button type="submit" className="interest-btn interest-btn--primary">
          <span>CONTINUAR</span>
        </button>
      </div>
    </form>
  );
}
