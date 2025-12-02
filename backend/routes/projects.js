const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate } = require('../middleware/auth');

// All project endpoints require authentication
router.post('/', authenticate, projectController.createProject);
router.get('/', authenticate, projectController.getAllProjects);
router.get('/:id', authenticate, projectController.getProject);
router.get('/:id/audits', authenticate, projectController.getProjectAudits);
router.post('/:id/audits', authenticate, projectController.runProjectAudit);
router.get('/comparison/compare', authenticate, projectController.compareProjects);

module.exports = router;

