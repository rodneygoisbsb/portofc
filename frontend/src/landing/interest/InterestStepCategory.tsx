import { AlertCircle, Check, Info } from 'lucide-react';
import {
  INTEREST_FORM_COPY,
  type InterestCategoryId,
  type InterestCategoryOption,
} from './interest-form-config';

export function InterestStepCategory({
  titleId,
  categories,
  habilitado,
  configErrorMessage,
  selectedCategory,
  error,
  onRetryConfig,
  onSelect,
  onContinue,
}: {
  titleId: string;
  categories: readonly InterestCategoryOption[];
  habilitado: boolean;
  configErrorMessage: string | null;
  selectedCategory: InterestCategoryId | null;
  error?: string;
  onRetryConfig: () => void;
  onSelect: (category: InterestCategoryId) => void;
  onContinue: () => void;
}) {
  return (
    <div className="interest-step-content">
      <h2 id={titleId} className="interest-title">
        ESCOLHA SUA CATEGORIA.
      </h2>
      <p className="interest-subtitle">
        Selecione a categoria que deseja integrar.
      </p>

      {!habilitado && (
        <div className="interest-notice" role="status" aria-live="polite">
          <Info size={16} className="interest-notice-icon" aria-hidden="true" />
          <span>{INTEREST_FORM_COPY.disabledNotice}</span>
        </div>
      )}

      {habilitado && configErrorMessage && (
        <div className="interest-submit-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>
            {configErrorMessage}{' '}
            <button
              type="button"
              className="interest-inline-link"
              onClick={onRetryConfig}
            >
              Tentar novamente
            </button>
          </span>
        </div>
      )}

      <div
        className="interest-category-grid"
        role="radiogroup"
        aria-labelledby={titleId}
        aria-invalid={Boolean(error)}
      >
        {categories.map(option => {
          const isSelected = selectedCategory === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className="interest-category-card"
              data-selected={isSelected ? 'true' : 'false'}
              disabled={!habilitado}
              onClick={() => onSelect(option.id)}
            >
              <span className="interest-category-card-top">
                <span className="interest-category-card-title">{option.title}</span>
                <span
                  className="interest-category-check"
                  aria-hidden="true"
                  data-selected={isSelected ? 'true' : 'false'}
                >
                  {isSelected && <Check size={14} strokeWidth={3} />}
                </span>
              </span>
              <span className="interest-category-card-day">{option.day}</span>
              <span className="interest-category-card-time">{option.time}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <p className="interest-field-error" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      <div className="interest-actions interest-actions--single">
        <button
          type="button"
          className="interest-btn interest-btn--primary"
          disabled={!habilitado || !selectedCategory}
          onClick={onContinue}
        >
          <span>CONTINUAR</span>
        </button>
      </div>

      <p className="interest-footnote">{INTEREST_FORM_COPY.freeDisclaimer}</p>
    </div>
  );
}
