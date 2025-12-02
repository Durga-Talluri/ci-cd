const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');

// Manual audit endpoint
router.post('/manual-audit', auditController.runManualAudit);

module.exports = router;

