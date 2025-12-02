/**
 * Export audit data to CSV
 */
export function exportToCSV(audits, filename = 'audit-results.csv') {
  if (!audits || audits.length === 0) {
    alert('No data to export');
    return;
  }

  const headers = ['Date', 'URL', 'Performance', 'Accessibility', 'SEO', 'Best Practices', 'Alerts'];
  const rows = audits.map(audit => [
    new Date(audit.timestamp).toLocaleString(),
    audit.url,
    audit.metrics?.performance || 'N/A',
    audit.metrics?.accessibility || 'N/A',
    audit.metrics?.seo || 'N/A',
    audit.metrics?.bestPractices || 'N/A',
    audit.alerts?.length || 0
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export audit data to JSON
 */
export function exportToJSON(audits, filename = 'audit-results.json') {
  if (!audits || audits.length === 0) {
    alert('No data to export');
    return;
  }

  const jsonContent = JSON.stringify(audits, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

