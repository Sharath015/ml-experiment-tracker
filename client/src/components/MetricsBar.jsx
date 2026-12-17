/**
 * Format a 0-1 accuracy score as a percentage string (e.g., 0.892 -> "89.2%").
 */
function formatPercent(value, hasExperiments) {
  if (!hasExperiments || value === null || value === undefined) {
    return '—';
  }
  return `${(value * 100).toFixed(1)}%`;
}

/**
 * Displays 4 summary KPI cards for the ML Experiment Tracker dashboard.
 */
export default function MetricsBar({ summary, loading }) {
  const hasExperiments = summary.totalExperiments > 0;

  const cards = [
    {
      label: 'Total Runs',
      value: loading ? '...' : summary.totalExperiments,
      detail: 'Logged experiments',
      accent: 'accent-indigo',
    },
    {
      label: 'Production Models',
      value: loading ? '...' : summary.productionCount,
      detail: 'Active in production',
      accent: 'accent-emerald',
    },
    {
      label: 'Best Accuracy',
      value: loading ? '...' : formatPercent(summary.bestAccuracy, hasExperiments),
      detail: hasExperiments ? `Score: ${summary.bestAccuracy.toFixed(3)}` : 'No runs yet',
      accent: 'accent-amber',
    },
    {
      label: 'Average Accuracy',
      value: loading ? '...' : formatPercent(summary.averageAccuracy, hasExperiments),
      detail: hasExperiments ? `Mean: ${summary.averageAccuracy.toFixed(3)}` : 'No runs yet',
      accent: 'accent-sky',
    },
  ];

  return (
    <section className="metrics-grid" aria-label="Experiment summary metrics">
      {cards.map((card) => (
        <article key={card.label} className={`metric-card ${card.accent}`}>
          <span className="metric-label">{card.label}</span>
          <strong className="metric-value">{card.value}</strong>
          <span className="metric-detail">{card.detail}</span>
        </article>
      ))}
    </section>
  );
}
