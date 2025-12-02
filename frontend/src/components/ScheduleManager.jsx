import { useState, useEffect } from 'react';
import { getScheduleStatus, createSchedule, updateSchedule, deleteSchedule } from '../services/api';
import './ScheduleManager.css';

function ScheduleManager({ projectId }) {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cronExpression, setCronExpression] = useState('0 0 * * *');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (projectId) {
      loadSchedule();
    }
  }, [projectId]);

  const loadSchedule = async () => {
    try {
      const status = await getScheduleStatus(projectId);
      setSchedule(status);
      setEnabled(status.enabled);
      if (status.cronExpression) {
        setCronExpression(status.cronExpression);
      }
    } catch (error) {
      console.error('Failed to load schedule:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (schedule?.exists) {
        await updateSchedule(projectId, cronExpression, enabled);
      } else {
        await createSchedule(projectId, cronExpression, enabled);
      }
      await loadSchedule();
      alert('Schedule saved successfully');
    } catch (error) {
      console.error('Failed to save schedule:', error);
      alert('Failed to save schedule: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this schedule?')) {
      return;
    }

    setLoading(true);
    try {
      await deleteSchedule(projectId);
      setSchedule(null);
      setEnabled(false);
      alert('Schedule deleted successfully');
    } catch (error) {
      console.error('Failed to delete schedule:', error);
      alert('Failed to delete schedule: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (!projectId) {
    return null;
  }

  const cronExamples = [
    { value: '0 0 * * *', label: 'Daily at midnight' },
    { value: '0 0 * * 0', label: 'Weekly on Sunday' },
    { value: '0 0 1 * *', label: 'Monthly on 1st' },
    { value: '0 */6 * * *', label: 'Every 6 hours' }
  ];

  return (
    <div className="schedule-manager">
      <h3>Schedule Automatic Audits</h3>
      <div className="schedule-form">
        <div className="form-group">
          <label htmlFor="cron">Cron Expression</label>
          <input
            type="text"
            id="cron"
            value={cronExpression}
            onChange={(e) => setCronExpression(e.target.value)}
            placeholder="0 0 * * *"
            disabled={loading}
          />
          <small>Format: minute hour day month weekday</small>
        </div>
        <div className="cron-examples">
          <strong>Examples:</strong>
          {cronExamples.map((example, index) => (
            <button
              key={index}
              type="button"
              className="cron-example"
              onClick={() => setCronExpression(example.value)}
            >
              {example.label} ({example.value})
            </button>
          ))}
        </div>
        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              disabled={loading}
            />
            Enable scheduled audits
          </label>
        </div>
        <div className="schedule-actions">
          <button onClick={handleSave} disabled={loading} className="save-button">
            {loading ? 'Saving...' : 'Save Schedule'}
          </button>
          {schedule?.exists && (
            <button onClick={handleDelete} disabled={loading} className="delete-button">
              Delete Schedule
            </button>
          )}
        </div>
        {schedule && (
          <div className="schedule-info">
            <p><strong>Status:</strong> {schedule.active ? 'Active' : 'Inactive'}</p>
            {schedule.lastRun && (
              <p><strong>Last Run:</strong> {new Date(schedule.lastRun).toLocaleString()}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ScheduleManager;

