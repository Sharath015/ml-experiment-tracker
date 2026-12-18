import { useCallback, useEffect, useState } from 'react';
import {
  createExperiment,
  deleteExperiment,
  fetchExperiments,
  fetchSummary,
  updateExperiment,
} from './api/experimentsApi';
import MetricsBar from './components/MetricsBar';
import ExperimentForm from './components/ExperimentForm';
import ExperimentTable from './components/ExperimentTable';

const EMPTY_SUMMARY = {
  totalExperiments: 0,
  productionCount: 0,
  bestAccuracy: 0,
  averageAccuracy: 0,
};

/**
 * Root dashboard component managing experiment state, filters, and API interactions.
 */
export default function App() {
  const [experiments, setExperiments] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [editingExperiment, setEditingExperiment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [bannerError, setBannerError] = useState('');

  // Load both the filtered experiment list and overall summary metrics
  const fetchDashboardData = useCallback(async () => {
    const [experimentsData, summaryData] = await Promise.all([
      fetchExperiments({ status: statusFilter, search: searchTerm, sortBy: sortBy }),
      fetchSummary(),
    ]);
    return { experimentsData, summaryData };
  }, [statusFilter, searchTerm, sortBy]);

  const refreshDashboard = useCallback(async () => {
    setLoading(true);
    setBannerError('');
    try {
      const { experimentsData, summaryData } = await fetchDashboardData();
      setExperiments(experimentsData);
      setSummary(summaryData);
    } catch (error) {
      setBannerError(
        error.message || 'Failed to connect to the backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let ignore = false;

    fetchDashboardData()
      .then(({ experimentsData, summaryData }) => {
        if (ignore) return;
        setExperiments(experimentsData);
        setSummary(summaryData);
        setBannerError('');
      })
      .catch((error) => {
        if (ignore) return;
        setBannerError(
          error.message || 'Failed to connect to the backend server.'
        );
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [fetchDashboardData]);

  // Handle creating a new experiment or saving edits to an existing one
  const handleFormSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingExperiment) {
        await updateExperiment(editingExperiment._id, payload);
        setEditingExperiment(null);
      } else {
        await createExperiment(payload);
      }
      await refreshDashboard();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle inline status changes directly from the table row
  const handleInlineStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    setBannerError('');

    try {
      await updateExperiment(id, { status: nextStatus });
      await refreshDashboard();
    } catch (error) {
      setBannerError(error.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSortChange = (nextSortBy) => {
    setSortBy(nextSortBy);
    refreshDashboard();
  };

  // Handle deleting an experiment after user confirmation
  const handleDelete = async (experiment) => {
    const confirmed = window.confirm(
      `Delete "${experiment.experimentName}" (${experiment.modelName})?`
    );
    if (!confirmed) {
      return;
    }

    setBannerError('');
    try {
      await deleteExperiment(experiment._id);
      if (editingExperiment && editingExperiment._id === experiment._id) {
        setEditingExperiment(null);
      }
      await refreshDashboard();
    } catch (error) {
      setBannerError(error.message || 'Failed to delete experiment.');
    }
  };

  const handleSelectEdit = (experiment) => {
    setEditingExperiment(experiment);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <span className="app-eyebrow">MERN Experiment Registry</span>
          <h1>ML Experiment &amp; Model Tracker</h1>
          <p className="app-description">
            Log model training runs, compare accuracy and F1 scores, and manage
            promotion from Baseline to Production.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={refreshDashboard}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </header>

      <main className="app-main">
        {bannerError && (
          <div className="alert alert-error" role="alert">
            <span>{bannerError}</span>
          </div>
        )}

        <MetricsBar summary={summary} loading={loading} />

        <div className="dashboard-grid">
          <ExperimentForm
            key={editingExperiment?._id || 'new'}
            editingExperiment={editingExperiment}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => setEditingExperiment(null)}
            isSubmitting={isSubmitting}
          />

          <ExperimentTable
            experiments={experiments}
            loading={loading}
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            sortBy={sortBy}
            onSearchChange={setSearchTerm}
            onStatusFilterChange={setStatusFilter}
            onSortChange={handleSortChange}
            onInlineStatusChange={handleInlineStatusChange}
            onEdit={handleSelectEdit}
            onDelete={handleDelete}
            editingId={editingExperiment?._id || null}
            updatingId={updatingId}
          />
        </div>
      </main>
    </div>
  );
}
