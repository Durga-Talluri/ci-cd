import { useState } from 'react';
import { createProject } from '../services/api';
import './ProjectForm.css';

function ProjectForm({ onProjectCreated }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const project = await createProject(name, url);
      onProjectCreated(project);
      setName('');
      setUrl('');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="project-form">
      <h2>Register New Project</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Project Name *</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My Website"
            required
            disabled={loading}
          />
        </div>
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
        {error && <div className="error-message">{error}</div>}
        <button type="submit" disabled={loading || !name || !url}>
          {loading ? 'Creating...' : 'Register Project'}
        </button>
      </form>
    </div>
  );
}

export default ProjectForm;

