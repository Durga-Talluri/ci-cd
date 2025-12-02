import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAllProjects, compareProjects, getProjectAudits } from '../services/api';
import RadarChart from '../components/RadarChart';
import LineChart from '../components/LineChart';
import LoginModal from '../components/LoginModal';
import SignupModal from '../components/SignupModal';
import './Comparison.css';

function Comparison() {
  const { isAuthenticated } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadProjects();
    }
  }, [isAuthenticated]);

  const loadProjects = async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const handleCompare = async () => {
    if (selectedProjects.length < 2) {
      alert('Please select at least 2 projects to compare');
      return;
    }

    setLoading(true);
    try {
      const data = await compareProjects(selectedProjects);
      setComparisonData(data);

      // Load historical data for all selected projects
      const historyPromises = selectedProjects.map(async (projectId) => {
        const audits = await getProjectAudits(projectId);
        const project = projects.find(p => p._id === projectId);
        return {
          projectId,
          projectName: project?.name || 'Unknown',
          audits
        };
      });

      const histories = await Promise.all(historyPromises);
      setHistoricalData(histories);
    } catch (error) {
      console.error('Failed to compare projects:', error);
      alert('Failed to compare projects');
    } finally {
      setLoading(false);
    }
  };

  const toggleProject = (projectId) => {
    setSelectedProjects(prev => 
      prev.includes(projectId)
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    );
  };

  // Prepare data for multi-line chart
  const allAuditsForChart = historicalData.flatMap(history => 
    history.audits.map(audit => ({
      ...audit,
      projectName: history.projectName
    }))
  ).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  if (!isAuthenticated) {
    return (
      <div className="comparison">
        <div className="comparison-container">
          <h1>Compare Projects</h1>
          <div className="login-required">
            <div className="login-required-content">
              <h2>Login Required</h2>
              <p>You need to be logged in to compare projects.</p>
              <button onClick={() => setShowLoginModal(true)} className="login-button">
                Login
              </button>
              <p className="signup-hint">
                Don't have an account?{' '}
                <button 
                  type="button" 
                  className="link-button" 
                  onClick={() => {
                    setShowLoginModal(false);
                    setShowSignupModal(true);
                  }}
                >
                  Sign up
                </button>
              </p>
            </div>
          </div>
          
          {showLoginModal && (
            <LoginModal
              onClose={() => setShowLoginModal(false)}
              onSwitchToSignup={() => {
                setShowLoginModal(false);
                setShowSignupModal(true);
              }}
            />
          )}
          
          {showSignupModal && (
            <SignupModal
              onClose={() => setShowSignupModal(false)}
              onSwitchToLogin={() => {
                setShowSignupModal(false);
                setShowLoginModal(true);
              }}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="comparison">
      <div className="comparison-container">
        <h1>Compare Projects</h1>
        
        <div className="project-selection">
          <h2>Select Projects to Compare</h2>
          {projects.length === 0 ? (
            <p>No projects registered yet. Create projects from the dashboard first.</p>
          ) : (
            <>
              <div className="project-checkboxes">
                {projects.map(project => (
                  <label key={project._id} className="project-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedProjects.includes(project._id)}
                      onChange={() => toggleProject(project._id)}
                    />
                    <span>{project.name} ({project.url})</span>
                  </label>
                ))}
              </div>
              <button 
                onClick={handleCompare} 
                disabled={loading || selectedProjects.length < 2}
                className="compare-button"
              >
                {loading ? 'Comparing...' : 'Compare Projects'}
              </button>
            </>
          )}
        </div>

        {comparisonData && comparisonData.length > 0 && (
          <>
            <RadarChart 
              data={comparisonData} 
              title="Metric Comparison (Radar Chart)"
            />
            
            {historicalData.length > 0 && (
              <div className="comparison-trends">
                <h2>Historical Trends Comparison</h2>
                {historicalData.map((history, index) => (
                  <LineChart
                    key={history.projectId}
                    data={history.audits}
                    title={`${history.projectName} - Trends`}
                  />
                ))}
              </div>
            )}

            <div className="comparison-results">
              <h2>Comparison Summary</h2>
              {comparisonData.map((item, index) => (
                <div key={index} className="comparison-item">
                  <h3>{item.projectName}</h3>
                  {item.latestAudit ? (
                    <div className="comparison-metrics">
                      <div>Performance: {item.latestAudit.metrics?.performance || 'N/A'}</div>
                      <div>Accessibility: {item.latestAudit.metrics?.accessibility || 'N/A'}</div>
                      <div>SEO: {item.latestAudit.metrics?.seo || 'N/A'}</div>
                      <div>Best Practices: {item.latestAudit.metrics?.bestPractices || 'N/A'}</div>
                      {item.latestAudit.alerts && item.latestAudit.alerts.length > 0 && (
                        <div className="alerts-summary">
                          <strong>Alerts: {item.latestAudit.alerts.length}</strong>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p>No audits available for this project</p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onSwitchToSignup={() => {
            setShowLoginModal(false);
            setShowSignupModal(true);
          }}
        />
      )}
      
      {showSignupModal && (
        <SignupModal
          onClose={() => setShowSignupModal(false)}
          onSwitchToLogin={() => {
            setShowSignupModal(false);
            setShowLoginModal(true);
          }}
        />
      )}
    </div>
  );
}

export default Comparison;

