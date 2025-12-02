const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { authenticate } = require('../middleware/auth');

// All schedule endpoints require authentication
router.post('/', authenticate, scheduleController.createSchedule);
router.get('/:projectId', authenticate, scheduleController.getSchedule);
router.put('/:projectId', authenticate, scheduleController.updateSchedule);
router.delete('/:projectId', authenticate, scheduleController.deleteSchedule);
router.get('/:projectId/status', authenticate, scheduleController.getScheduleStatus);

module.exports = router;

