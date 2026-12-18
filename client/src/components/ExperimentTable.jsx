const STATUS_OPTIONS = ['Baseline', 'Candidate', 'Production', 'Archived'];
const SORT_OPTIONS = {
  newest: 'Newest First',
  accuracy_desc: 'Accuracy: High → Low',
  f1_desc: 'F1 Score: High → Low',
};

/**
 * Format a numeric metric (0-1) into a readable string such as "0.892 (89.2%)".
 */
function formatMetric(value) {
  if (value === null || value === undefined) {
    return '—';
  }
  return `${value.toFixed(3)} (${(value * 100).toFixed(1)}%)`;
}

/**
 * Format an ISO timestamp into a concise local date string.
 */
function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Displays the searchable, filterable table of ML experiments with
 * inline status switching, Edit, and Delete actions.
 */
export default function ExperimentTable({
  experiments,
  loading,
  searchTerm,
  statusFilter,
  sortBy,
  onSearchChange,
  onStatusFilterChange,
  onInlineStatusChange,
  onEdit,
  onDelete,
  editingId,
  updatingId,
  onSortChange,
}) {
  const hasFilters = Boolean(searchTerm.trim()) || statusFilter !== 'All';

  return (
    <section className="panel table-panel" aria-labelledby="table-heading">
      <div className="panel-header table-header">
        <div>
          <h2 id="table-heading">Experiment Runs</h2>
          <p className="panel-subtitle">
            Compare model metrics, filter by stage, or promote candidates.
          </p>
        </div>

        <div className="table-controls">
          <div className="search-box">
            <input
              type="search"
              aria-label="Search experiments"
              placeholder="Search name, model, or dataset..."
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
            className="filter-select"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort experiments"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
            className="filter-select"
          >
            {Object.keys(SORT_OPTIONS).map((value) => (
              <option key={value} value={value}>
                {SORT_OPTIONS[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="state-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading experiments...</p>
        </div>
      ) : experiments.length === 0 ? (
        <div className="state-box">
          <h3>{hasFilters ? 'No matching experiments' : 'No experiments logged yet'}</h3>
          <p>
            {hasFilters
              ? 'Try clearing your search term or switching the status filter.'
              : 'Use the form on the left to record your first ML experiment run.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                onSearchChange('');
                onStatusFilterChange('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="experiment-table">
            <thead>
              <tr>
                <th>Experiment</th>
                <th>Model &amp; Dataset</th>
                <th>Accuracy</th>
                <th>F1 Score</th>
                <th>Status</th>
                <th>Logged</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {experiments.map((exp) => {
                const isEditingRow = editingId === exp._id;
                const isUpdatingRow = updatingId === exp._id;

                return (
                  <tr key={exp._id} className={isEditingRow ? 'row-editing' : ''}>
                    <td>
                      <div className="exp-title">{exp.experimentName}</div>
                      <div className="exp-params" title={exp.hyperparameters}>
                        {exp.hyperparameters || 'Default parameters'}
                      </div>
                      {exp.notes && <div className="exp-notes">{exp.notes}</div>}
                    </td>

                    <td>
                      <span className="model-chip">{exp.modelName}</span>
                      <div className="dataset-name">{exp.dataset}</div>
                    </td>

                    <td className="metric-cell">{formatMetric(exp.accuracy)}</td>
                    <td className="metric-cell">{formatMetric(exp.f1Score)}</td>

                    <td>
                      <div className="status-cell">
                        <span
                          className={`status-badge status-${exp.status.toLowerCase()}`}
                        >
                          {exp.status}
                        </span>
                        <select
                          aria-label={`Change status for ${exp.experimentName}`}
                          value={exp.status}
                          disabled={isUpdatingRow}
                          onChange={(event) =>
                            onInlineStatusChange(exp._id, event.target.value)
                          }
                          className="inline-status-select"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="date-cell">{formatDate(exp.createdAt)}</td>

                    <td className="actions-cell">
                      <button
                        type="button"
                        className="btn btn-small btn-secondary"
                        onClick={() => onEdit(exp)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => onDelete(exp)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
