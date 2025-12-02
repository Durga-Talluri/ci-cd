const cron = require('node-cron');
const Project = require('../models/Project');
const auditRunner = require('./auditRunner');
const alertsEngine = require('./alertsEngine');
const AuditResult = require('../models/AuditResult');

// Store scheduled jobs
const scheduledJobs = new Map();

/**
 * Schedule automatic audits for a project
 * @param {string} projectId - Project ID
 * @param {string} cronExpression - Cron expression (e.g., '0 0 * * *' for daily at midnight)
 */
function scheduleProjectAudit(projectId, cronExpression = '0 0 * * *') {
  // Remove existing job if any
  if (scheduledJobs.has(projectId)) {
    scheduledJobs.get(projectId).stop();
  }

  // Create new scheduled job
  const job = cron.schedule(cronExpression, async () => {
    try {
      console.log(`Running scheduled audit for project ${projectId}`);
      
      const project = await Project.findById(projectId);
      if (!project) {
        console.error(`Project ${projectId} not found`);
        return;
      }

      // Run audit
      const auditResult = await auditRunner.runAudit(project.url, projectId);
      
      // Check thresholds
      const alerts = alertsEngine.checkThresholds(auditResult.metrics);
      auditResult.alerts = alerts;

      // Save to database
      const savedAudit = new AuditResult(auditResult);
      await savedAudit.save();

      console.log(`Scheduled audit completed for project ${projectId}`);
    } catch (error) {
      console.error(`Error running scheduled audit for project ${projectId}:`, error);
    }
  });

  scheduledJobs.set(projectId, job);
  console.log(`Scheduled audit for project ${projectId} with expression: ${cronExpression}`);
}

/**
 * Stop scheduled audits for a project
 * @param {string} projectId - Project ID
 */
function stopScheduledAudit(projectId) {
  if (scheduledJobs.has(projectId)) {
    scheduledJobs.get(projectId).stop();
    scheduledJobs.delete(projectId);
    console.log(`Stopped scheduled audit for project ${projectId}`);
  }
}

/**
 * Get schedule status for a project
 * @param {string} projectId - Project ID
 * @returns {boolean} Whether the project has a scheduled audit
 */
function isScheduled(projectId) {
  return scheduledJobs.has(projectId);
}

/**
 * Initialize scheduled audits for all projects with schedules
 * This would typically load from database
 */
async function initializeSchedules() {
  // In a full implementation, you'd load schedule preferences from database
  // For now, this is a placeholder
  console.log('Scheduler initialized');
}

module.exports = {
  scheduleProjectAudit,
  stopScheduledAudit,
  isScheduled,
  initializeSchedules
};

