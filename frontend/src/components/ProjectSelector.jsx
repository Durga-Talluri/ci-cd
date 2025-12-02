import { useState, useEffect } from 'react';
import { getAllProjects, runProjectAudit } from '../services/api';
import './ProjectSelector.css';

function ProjectSelector({ onProjectSelect, onAuditComplete }) {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [auditing, setAuditing] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const handleProjectChange = (e) => {
    const projectId = e.target.value;
    const project = projects.find(p => p._id === projectId);
    setSelectedProject(project);
    if (onProjectSelect) {
      onProjectSelect(project);
    }
  };

  const handleRunAudit = async () => {
    if (!selectedProject) return;

    setAuditing(true);
    try {
      const result = await runProjectAudit(selectedProject._id);
      if (onAuditComplete) {
        onAuditComplete(result);
      }
    } catch (error) {
      console.error('Failed to run audit:', error);
      alert('Failed to run audit: ' + (error.response?.data?.error || error.message));
    } finally {
      setAuditing(false);
    }
  };

  if (projects.length === 0) {
    return (
      <div className="project-selector">
        <p>No projects registered yet. Register a project to track audits over time.</p>
      </div>
    );
  }

  return (
    <div className="project-selector">
      <div className="selector-controls">
        <select
          value={selectedProject?._id || ''}
          onChange={handleProjectChange}
          className="project-select"
        >
          <option value="">Select a project...</option>
          {projects.map(project => (
            <option key={project._id} value={project._id}>
              {project.name} ({project.url})
            </option>
          ))}
        </select>
        {selectedProject && (
          <button
            onClick={handleRunAudit}
            disabled={auditing}
            className="run-audit-button"
          >
            {auditing ? 'Running Audit...' : 'Run Audit'}
          </button>
        )}
      </div>
    </div>
  );
}

export default ProjectSelector;

