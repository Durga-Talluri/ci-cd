import { exportToCSV, exportToJSON } from '../utils/export';
import './ExportButton.css';

function ExportButton({ data, filename }) {
  const handleExportCSV = () => {
    if (Array.isArray(data)) {
      exportToCSV(data, filename ? `${filename}.csv` : 'audit-results.csv');
    } else {
      exportToCSV([data], filename ? `${filename}.csv` : 'audit-result.csv');
    }
  };

  const handleExportJSON = () => {
    if (Array.isArray(data)) {
      exportToJSON(data, filename ? `${filename}.json` : 'audit-results.json');
    } else {
      exportToJSON([data], filename ? `${filename}.json` : 'audit-result.json');
    }
  };

  if (!data) {
    return null;
  }

  return (
    <div className="export-buttons">
      <button onClick={handleExportCSV} className="export-button export-csv">
        Export CSV
      </button>
      <button onClick={handleExportJSON} className="export-button export-json">
        Export JSON
      </button>
    </div>
  );
}

export default ExportButton;

