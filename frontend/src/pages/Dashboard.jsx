import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ManualAuditForm from '../components/ManualAuditForm';
import ProjectForm from '../components/ProjectForm';
import ProjectSelector from '../components/ProjectSelector';
import SummaryCards from '../components/SummaryCards';
import FunctionalTestsTable from '../components/FunctionalTestsTable';
import AlertsCard from '../components/AlertsCard';
import LineChart from '../components/LineChart';
import ScheduleManager from '../components/ScheduleManager';
import ExportButton from '../components/ExportButton';
import LoginModal from '../components/LoginModal';
import SignupModal from '../components/SignupModal';
import { getProjectAudits } from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const { isAuthenticated } = useAuth();
  const [auditResult, setAuditResult] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [auditHistory, setAuditHistory] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  const handleAuditComplete = (result) => {
    setAuditResult(result);
    // If it's a project audit, reload history
    if (result.projectId && selectedProject) {
      loadAuditHistory(selectedProject._id);
    }
  };

  const handleProjectSelect = async (project) => {
    setSelectedProject(project);
    if (project) {
      await loadAuditHistory(project._id);
    } else {
      setAuditHistory([]);
      setAuditResult(null);
    }
  };

  const handleProjectCreated = (project) => {
    setProjects([...projects, project]);
    setSelectedProject(project);
    loadAuditHistory(project._id);
  };

  const handleRegisterProjectClick = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    }
  };

  const loadAuditHistory = async (projectId) => {
    try {
      const audits = await getProjectAudits(projectId);
      setAuditHistory(audits);
      // Set latest audit as current result
      if (audits.length > 0) {
        setAuditResult(audits[0]);
      }
    } catch (error) {
      console.error('Failed to load audit history:', error);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <h1>Performance Audit Dashboard</h1>
        
        <div className="dashboard-sections">
          <div className="section">
            <h2>Manual URL Audit</h2>
            <ManualAuditForm onAuditComplete={handleAuditComplete} />
            {!isAuthenticated && (
              <div className="guest-message">
                <p>💡 <strong>Login to save audit history and register projects</strong></p>
                <p>Guest users can run audits, but results are not saved.</p>
              </div>
            )}
          </div>

          {isAuthenticated ? (
            <div className="section">
              <h2>Project Management</h2>
              <ProjectForm onProjectCreated={handleProjectCreated} />
              <ProjectSelector 
                onProjectSelect={handleProjectSelect}
                onAuditComplete={handleAuditComplete}
              />
            </div>
          ) : (
            <div className="section">
              <h2>Project Management</h2>
              <div className="login-prompt">
                <p>Register projects to track historical trends and schedule automatic audits.</p>
                <button onClick={handleRegisterProjectClick} className="register-button">
                  Register Project
                </button>
                <p className="login-hint">Requires login</p>
              </div>
            </div>
          )}
        </div>

        {auditResult && (
          <div className="audit-results">
            <div className="results-header">
              <h2>Audit Results</h2>
              <ExportButton data={auditResult} filename="audit-result" />
            </div>
            <SummaryCards metrics={auditResult.metrics} alerts={auditResult.alerts} />
            <AlertsCard alerts={auditResult.alerts} />
            <FunctionalTestsTable functionalTests={auditResult.functionalTests} />
          </div>
        )}

        {isAuthenticated && selectedProject && (
          <>
            <ScheduleManager projectId={selectedProject._id} />
            {auditHistory.length > 0 && (
              <div className="trends-section">
                <div className="trends-header">
                  <h2>Historical Trends - {selectedProject.name}</h2>
                  <ExportButton data={auditHistory} filename={`${selectedProject.name}-history`} />
                </div>
                <LineChart 
                  data={auditHistory} 
                  title={`Historical Trends - ${selectedProject.name}`}
                />
              </div>
            )}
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

export default Dashboard;

