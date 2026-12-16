import type { FormEvent } from 'react';
import { AlertCircle, Check, Info } from 'lucide-react';
import {
  INTEREST_FORM_COPY,
  type InterestCategoryOption,
  type InterestFormValues,
} from './interest-form-config';
import type { InterestFormErrors } from './interest-form-validation';

export function InterestStepDetails({
  titleId,
  categoryOption,
  values,
  errors,
  onChangeAthleteName,
  onChangeBirthDate,
  onChangeGuardianName,
  onChangeWhatsapp,
  onChangeGuardian,
  onBack,
  onContinue,
}: {
  titleId: string;
  categoryOption: InterestCategoryOption;
  values: InterestFormValues;
  errors: InterestFormErrors;
  onChangeAthleteName: (value: string) => void;
  onChangeBirthDate: (value: string) => void;
  onChangeGuardianName: (value: string) => void;
  onChangeWhatsapp: (value: string) => void;
  onChangeGuardian: (checked: boolean) => void;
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
        {categoryOption.detailsTitle}
      </h2>
      <p className="interest-category-summary">{categoryOption.summaryLine}</p>

      {categoryOption.requiresGuardian && (
        <div className="interest-notice-box" role="note">
          <Info size={16} className="interest-notice-icon" aria-hidden="true" />
          <p>{INTEREST_FORM_COPY.guardianNotice}</p>
        </div>
      )}

      <div className="interest-fields">
        <div className="interest-field">
          <label className="interest-label" htmlFor="interest-athlete-name">
            Nome completo da atleta
          </label>
          <input
            id="interest-athlete-name"
            name="athleteName"
            type="text"
            autoComplete="name"
            required
            className="interest-input"
            placeholder={categoryOption.athleteNamePlaceholder}
            value={values.athleteName}
            aria-invalid={Boolean(errors.athleteName)}
            aria-describedby={
              errors.athleteName ? 'interest-athlete-name-error' : undefined
            }
            onChange={e => onChangeAthleteName(e.target.value)}
          />
          {errors.athleteName && (
            <p
              id="interest-athlete-name-error"
              className="interest-field-error"
              role="alert"
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errors.athleteName}</span>
            </p>
          )}
        </div>

        <div className="interest-field">
          <label className="interest-label" htmlFor="interest-birth-date">
            {categoryOption.birthDateLabel}
          </label>
          <input
            id="interest-birth-date"
            name="birthDate"
            type="text"
            inputMode="numeric"
            autoComplete="bday"
            required
            maxLength={10}
            className="interest-input"
            placeholder="DD/MM/AAAA"
            value={values.birthDate}
            aria-invalid={Boolean(errors.birthDate)}
            aria-describedby={
              errors.birthDate ? 'interest-birth-date-error' : undefined
            }
            onChange={e => onChangeBirthDate(e.target.value)}
          />
          {errors.birthDate && (
            <p
              id="interest-birth-date-error"
              className="interest-field-error"
              role="alert"
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errors.birthDate}</span>
            </p>
          )}
        </div>

        {categoryOption.requiresGuardian && (
          <div className="interest-field">
            <label className="interest-label" htmlFor="interest-guardian-name">
              Nome do responsável legal
            </label>
            <input
              id="interest-guardian-name"
              name="guardianName"
              type="text"
              autoComplete="name"
              required
              className="interest-input"
              placeholder="Digite o nome do responsável"
              value={values.guardianName}
              aria-invalid={Boolean(errors.guardianName)}
              aria-describedby={
                errors.guardianName ? 'interest-guardian-name-error' : undefined
              }
              onChange={e => onChangeGuardianName(e.target.value)}
            />
            {errors.guardianName && (
              <p
                id="interest-guardian-name-error"
                className="interest-field-error"
                role="alert"
              >
                <AlertCircle size={15} aria-hidden="true" />
                <span>{errors.guardianName}</span>
              </p>
            )}
          </div>
        )}

        <div className="interest-field">
          <label className="interest-label" htmlFor="interest-whatsapp">
            {categoryOption.whatsappLabel}
          </label>
          <input
            id="interest-whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            maxLength={15}
            className="interest-input"
            placeholder="(61) 00000-0000"
            value={values.whatsapp}
            aria-invalid={Boolean(errors.whatsapp)}
            aria-describedby={
              errors.whatsapp ? 'interest-whatsapp-error' : undefined
            }
            onChange={e => onChangeWhatsapp(e.target.value)}
          />
          {errors.whatsapp && (
            <p
              id="interest-whatsapp-error"
              className="interest-field-error"
              role="alert"
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errors.whatsapp}</span>
            </p>
          )}
        </div>

        {categoryOption.requiresGuardian && (
          <div className="interest-field">
            <label
              className="interest-checkbox-label"
              htmlFor="interest-legal-guardian"
            >
              <input
                id="interest-legal-guardian"
                name="isLegalGuardian"
                type="checkbox"
                className="interest-checkbox-input"
                checked={values.isLegalGuardian}
                aria-invalid={Boolean(errors.isLegalGuardian)}
                aria-describedby={
                  errors.isLegalGuardian
                    ? 'interest-legal-guardian-error'
                    : undefined
                }
                onChange={e => onChangeGuardian(e.target.checked)}
              />
              <span className="interest-checkbox-box" aria-hidden="true">
                {values.isLegalGuardian && <Check size={13} strokeWidth={3} />}
              </span>
              <span className="interest-checkbox-text">
                {INTEREST_FORM_COPY.guardianDeclaration}
              </span>
            </label>
            {errors.isLegalGuardian && (
              <p
                id="interest-legal-guardian-error"
                className="interest-field-error"
                role="alert"
              >
                <AlertCircle size={15} aria-hidden="true" />
                <span>{errors.isLegalGuardian}</span>
              </p>
            )}
          </div>
        )}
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
