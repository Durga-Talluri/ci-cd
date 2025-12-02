const Schedule = require('../models/Schedule');
const scheduler = require('../services/scheduler');

/**
 * Create or update schedule for a project
 * POST /api/schedules
 */
async function createSchedule(req, res) {
  try {
    const { projectId, cronExpression, enabled } = req.body;

    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    // Default to daily at midnight if not provided
    const expression = cronExpression || '0 0 * * *';

    // Create or update schedule
    let schedule = await Schedule.findOne({ projectId });
    
    if (schedule) {
      schedule.cronExpression = expression;
      schedule.enabled = enabled !== undefined ? enabled : true;
    } else {
      schedule = new Schedule({
        projectId,
        cronExpression: expression,
        enabled: enabled !== undefined ? enabled : true
      });
    }

    await schedule.save();

    // Update scheduler
    if (schedule.enabled) {
      scheduler.scheduleProjectAudit(projectId, expression);
    } else {
      scheduler.stopScheduledAudit(projectId);
    }

    res.json(schedule);
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ error: 'Failed to create schedule', message: error.message });
  }
}

/**
 * Get schedule for a project
 * GET /api/schedules/:projectId
 */
async function getSchedule(req, res) {
  try {
    const schedule = await Schedule.findOne({ projectId: req.params.projectId });
    
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json(schedule);
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ error: 'Failed to fetch schedule', message: error.message });
  }
}

/**
 * Update schedule
 * PUT /api/schedules/:projectId
 */
async function updateSchedule(req, res) {
  try {
    const { cronExpression, enabled } = req.body;
    const schedule = await Schedule.findOne({ projectId: req.params.projectId });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    if (cronExpression) {
      schedule.cronExpression = cronExpression;
    }
    if (enabled !== undefined) {
      schedule.enabled = enabled;
    }

    await schedule.save();

    // Update scheduler
    if (schedule.enabled) {
      scheduler.scheduleProjectAudit(req.params.projectId, schedule.cronExpression);
    } else {
      scheduler.stopScheduledAudit(req.params.projectId);
    }

    res.json(schedule);
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({ error: 'Failed to update schedule', message: error.message });
  }
}

/**
 * Delete schedule
 * DELETE /api/schedules/:projectId
 */
async function deleteSchedule(req, res) {
  try {
    const schedule = await Schedule.findOneAndDelete({ projectId: req.params.projectId });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    // Stop scheduler
    scheduler.stopScheduledAudit(req.params.projectId);

    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(500).json({ error: 'Failed to delete schedule', message: error.message });
  }
}

/**
 * Get schedule status
 * GET /api/schedules/:projectId/status
 */
async function getScheduleStatus(req, res) {
  try {
    const schedule = await Schedule.findOne({ projectId: req.params.projectId });
    const isActive = scheduler.isScheduled(req.params.projectId);

    res.json({
      exists: !!schedule,
      enabled: schedule?.enabled || false,
      active: isActive,
      cronExpression: schedule?.cronExpression,
      lastRun: schedule?.lastRun,
      nextRun: schedule?.nextRun
    });
  } catch (error) {
    console.error('Get schedule status error:', error);
    res.status(500).json({ error: 'Failed to get schedule status', message: error.message });
  }
}

module.exports = {
  createSchedule,
  getSchedule,
  updateSchedule,
  deleteSchedule,
  getScheduleStatus
};

