// Default thresholds
const DEFAULT_THRESHOLDS = {
  performance: 80,
  accessibility: 90,
  seo: 80,
  bestPractices: 80
};

/**
 * Check metrics against thresholds and generate alerts
 * @param {Object} metrics - Metrics object with performance, accessibility, seo, bestPractices
 * @param {Object} thresholds - Optional custom thresholds
 * @returns {Array} Array of alert objects
 */
function checkThresholds(metrics, thresholds = DEFAULT_THRESHOLDS) {
  const alerts = [];

  Object.keys(thresholds).forEach(metric => {
    const value = metrics[metric];
    const threshold = thresholds[metric];

    if (value !== undefined && value < threshold) {
      alerts.push({
        metric,
        value,
        threshold
      });
    }
  });

  return alerts;
}

module.exports = {
  checkThresholds,
  DEFAULT_THRESHOLDS
};

