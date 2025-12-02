import { useState } from 'react';
import { runManualAudit } from '../services/api';
import './ManualAuditForm.css';

function ManualAuditForm({ onAuditComplete }) {
  const [url, setUrl] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await runManualAudit(url, email);
      onAuditComplete(result);
      setUrl('');
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to run audit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="manual-audit-form">
      <h2>Manual URL Audit</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="url">URL *</label>
          <input
            type="url"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email (optional, for alerts)</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            disabled={loading}
          />
        </div>
        {error && <div className="error-message">{error}</div>}
        <button type="submit" disabled={loading || !url}>
          {loading ? 'Running Audit...' : 'Run Audit'}
        </button>
      </form>
    </div>
  );
}

export default ManualAuditForm;

