import { useState } from 'react';

const STATUS_OPTIONS = ['Baseline', 'Candidate', 'Production', 'Archived'];

function buildInitialFormState(experiment) {
  if (!experiment) {
    return {
      experimentName: '',
      modelName: '',
      dataset: '',
      hyperparameters: '',
      accuracy: '',
      f1Score: '',
      status: 'Baseline',
      notes: '',
    };
  }

  return {
    experimentName: experiment.experimentName || '',
    modelName: experiment.modelName || '',
    dataset: experiment.dataset || '',
    hyperparameters: experiment.hyperparameters || '',
    accuracy:
      experiment.accuracy !== undefined && experiment.accuracy !== null
        ? String(experiment.accuracy)
        : '',
    f1Score:
      experiment.f1Score !== undefined && experiment.f1Score !== null
        ? String(experiment.f1Score)
        : '',
    status: experiment.status || 'Baseline',
    notes: experiment.notes || '',
  };
}

const EMPTY_FORM_STATE = buildInitialFormState(null);

/**
 * Form component used both for logging new experiments and editing existing ones.
 * Validates required fields and ensures accuracy / F1 score fall within 0 to 1.
 */
export default function ExperimentForm({
  editingExperiment,
  onSubmit,
  onCancelEdit,
  isSubmitting,
}) {
  const [formData, setFormData] = useState(() =>
    buildInitialFormState(editingExperiment)
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear the inline error for this field as the user edits it
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  /**
   * Validate all fields before sending the request to the backend.
   */
  const validateForm = () => {
    const nextErrors = {};

    const trimmedName = formData.experimentName.trim();
    if (!trimmedName) {
      nextErrors.experimentName = 'Experiment name is required.';
    } else if (trimmedName.length > 100) {
      nextErrors.experimentName = 'Experiment name cannot exceed 100 characters.';
    }

    if (!formData.modelName.trim()) {
      nextErrors.modelName = 'Model name is required.';
    }

    if (!formData.dataset.trim()) {
      nextErrors.dataset = 'Dataset name is required.';
    }

    // Accuracy is required and must be between 0 and 1 inclusive
    if (formData.accuracy === '') {
      nextErrors.accuracy = 'Accuracy is required.';
    } else {
      const parsedAccuracy = Number(formData.accuracy);
      if (Number.isNaN(parsedAccuracy) || parsedAccuracy < 0 || parsedAccuracy > 1) {
        nextErrors.accuracy = 'Accuracy must be a number between 0 and 1.';
      }
    }

    // F1 score is optional, but if provided it must be between 0 and 1 inclusive
    if (formData.f1Score !== '') {
      const parsedF1 = Number(formData.f1Score);
      if (Number.isNaN(parsedF1) || parsedF1 < 0 || parsedF1 > 1) {
        nextErrors.f1Score = 'F1 score must be a number between 0 and 1.';
      }
    }

    if (formData.notes.trim().length > 500) {
      nextErrors.notes = 'Notes cannot exceed 500 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    const payload = {
      experimentName: formData.experimentName.trim(),
      modelName: formData.modelName.trim(),
      dataset: formData.dataset.trim(),
      hyperparameters: formData.hyperparameters.trim() || 'Default parameters',
      accuracy: Number(formData.accuracy),
      f1Score: formData.f1Score === '' ? null : Number(formData.f1Score),
      status: formData.status,
      notes: formData.notes.trim(),
    };

    try {
      await onSubmit(payload);
      // Reset the form only after a successful creation; edit cleanup is handled by parent
      if (!editingExperiment) {
        setFormData(EMPTY_FORM_STATE);
        setErrors({});
      }
    } catch (error) {
      setServerError(error.message || 'Unable to save experiment.');
    }
  };

  const isEditing = Boolean(editingExperiment);

  return (
    <section className="panel form-panel" aria-labelledby="form-heading">
      <div className="panel-header">
        <div>
          <h2 id="form-heading">
            {isEditing ? 'Edit Experiment' : 'Log New Experiment'}
          </h2>
          <p className="panel-subtitle">
            {isEditing
              ? `Updating "${editingExperiment.experimentName}"`
              : 'Record a model training run, metrics, and hyperparameters.'}
          </p>
        </div>
        {isEditing && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancelEdit}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
      </div>

      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <form className="experiment-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="experimentName">
            Experiment Name <span className="required-mark">*</span>
          </label>
          <input
            id="experimentName"
            name="experimentName"
            type="text"
            maxLength={100}
            placeholder="e.g., Churn Tuned Gradient Boosting"
            value={formData.experimentName}
            onChange={handleChange}
            className={errors.experimentName ? 'input-error' : ''}
          />
          {errors.experimentName && (
            <span className="field-error">{errors.experimentName}</span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="modelName">
              Model <span className="required-mark">*</span>
            </label>
            <input
              id="modelName"
              name="modelName"
              type="text"
              placeholder="e.g., XGBoost, RandomForest"
              value={formData.modelName}
              onChange={handleChange}
              className={errors.modelName ? 'input-error' : ''}
            />
            {errors.modelName && (
              <span className="field-error">{errors.modelName}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="dataset">
              Dataset <span className="required-mark">*</span>
            </label>
            <input
              id="dataset"
              name="dataset"
              type="text"
              placeholder="e.g., Telco-Customer-Churn-v2"
              value={formData.dataset}
              onChange={handleChange}
              className={errors.dataset ? 'input-error' : ''}
            />
            {errors.dataset && (
              <span className="field-error">{errors.dataset}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="hyperparameters">Hyperparameters</label>
          <input
            id="hyperparameters"
            name="hyperparameters"
            type="text"
            placeholder="Default parameters"
            value={formData.hyperparameters}
            onChange={handleChange}
          />
        </div>

        <div className="form-row form-row-3">
          <div className="form-group">
            <label htmlFor="accuracy">
              Accuracy (0–1) <span className="required-mark">*</span>
            </label>
            <input
              id="accuracy"
              name="accuracy"
              type="number"
              step="0.001"
              min="0"
              max="1"
              placeholder="0.892"
              value={formData.accuracy}
              onChange={handleChange}
              className={errors.accuracy ? 'input-error' : ''}
            />
            {errors.accuracy && (
              <span className="field-error">{errors.accuracy}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="f1Score">F1 Score (0–1)</label>
            <input
              id="f1Score"
              name="f1Score"
              type="number"
              step="0.001"
              min="0"
              max="1"
              placeholder="0.876"
              value={formData.f1Score}
              onChange={handleChange}
              className={errors.f1Score ? 'input-error' : ''}
            />
            {errors.f1Score && (
              <span className="field-error">{errors.f1Score}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="notes">Notes</label>
            <span className="char-count">{formData.notes.length}/500</span>
          </div>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={500}
            placeholder="Observations, feature engineering changes, or validation notes..."
            value={formData.notes}
            onChange={handleChange}
            className={errors.notes ? 'input-error' : ''}
          />
          {errors.notes && <span className="field-error">{errors.notes}</span>}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Add Experiment'}
          </button>
        </div>
      </form>
    </section>
  );
}
