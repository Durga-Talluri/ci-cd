const auditRunner = require('../services/auditRunner');
const alertsEngine = require('../services/alertsEngine');

/**
 * Run manual audit for a URL
 * POST /api/audits/manual-audit
 * Body: { url: string, email?: string }
 */
async function runManualAudit(req, res) {
  try {
    const { url, email } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Run the audit
    const auditResult = await auditRunner.runAudit(url);

    // Check thresholds and generate alerts
    const alerts = alertsEngine.checkThresholds(auditResult.metrics);
    auditResult.alerts = alerts;

    // For manual audits, we don't save to database
    // Just return the results immediately

    res.json(auditResult);
  } catch (error) {
    console.error('Manual audit error:', error);
    res.status(500).json({ 
      error: 'Failed to run audit', 
      message: error.message 
    });
  }
}

module.exports = {
  runManualAudit
};

