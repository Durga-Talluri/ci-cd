import './SummaryCards.css';

function SummaryCards({ metrics, alerts = [] }) {
  const getScoreColor = (score) => {
    if (score >= 90) return '#27ae60';
    if (score >= 50) return '#f39c12';
    return '#e74c3c';
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Good';
    if (score >= 50) return 'Needs Improvement';
    return 'Poor';
  };

  const hasAlert = (metric) => {
    return alerts.some(alert => alert.metric === metric);
  };

  const metricData = [
    { key: 'performance', label: 'Performance' },
    { key: 'accessibility', label: 'Accessibility' },
    { key: 'seo', label: 'SEO' },
    { key: 'bestPractices', label: 'Best Practices' }
  ];

  if (!metrics) {
    return null;
  }

  return (
    <div className="summary-cards">
      {metricData.map(({ key, label }) => {
        const score = metrics[key];
        const color = getScoreColor(score);
        const labelText = getScoreLabel(score);
        const alert = hasAlert(key);

        return (
          <div key={key} className={`summary-card ${alert ? 'has-alert' : ''}`}>
            <div className="card-header">
              <h3>{label}</h3>
              {alert && <span className="alert-badge">⚠️</span>}
            </div>
            <div className="card-score" style={{ color }}>
              {score}
            </div>
            <div className="card-label">{labelText}</div>
            {alert && (
              <div className="card-alert">
                Below threshold
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default SummaryCards;

