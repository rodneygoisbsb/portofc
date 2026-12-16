import { AlertCircle, Check } from 'lucide-react';
import {
  INTEREST_CATEGORIES,
  INTEREST_FORM_COPY,
  type InterestCategoryId,
} from './interest-form-config';

export function InterestStepCategory({
  titleId,
  selectedCategory,
  error,
  onSelect,
  onContinue,
}: {
  titleId: string;
  selectedCategory: InterestCategoryId | null;
  error?: string;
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

      <div
        className="interest-category-grid"
        role="radiogroup"
        aria-labelledby={titleId}
        aria-invalid={Boolean(error)}
      >
        {INTEREST_CATEGORIES.map(option => {
          const isSelected = selectedCategory === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className="interest-category-card"
              data-selected={isSelected ? 'true' : 'false'}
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
          disabled={!selectedCategory}
          onClick={onContinue}
        >
          <span>CONTINUAR</span>
        </button>
      </div>

      <p className="interest-footnote">{INTEREST_FORM_COPY.freeDisclaimer}</p>
    </div>
  );
}
