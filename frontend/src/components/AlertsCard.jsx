import './AlertsCard.css';

function AlertsCard({ alerts = [] }) {
  if (!alerts || alerts.length === 0) {
    return null;
  }

  return (
    <div className="alerts-card">
      <h3>⚠️ Threshold Alerts</h3>
      <div className="alerts-list">
        {alerts.map((alert, index) => (
          <div key={index} className="alert-item">
            <div className="alert-metric">
              <strong>{alert.metric}</strong>
            </div>
            <div className="alert-details">
              <span className="alert-value">Value: {alert.value}</span>
              <span className="alert-threshold">Threshold: {alert.threshold}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AlertsCard;

