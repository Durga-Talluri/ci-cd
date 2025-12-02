import './FunctionalTestsTable.css';

function FunctionalTestsTable({ functionalTests = [] }) {
  if (!functionalTests || functionalTests.length === 0) {
    return (
      <div className="functional-tests-table">
        <h3>Functional Tests</h3>
        <p className="no-tests">No functional tests available</p>
      </div>
    );
  }

  return (
    <div className="functional-tests-table">
      <h3>Functional Tests</h3>
      <table>
        <thead>
          <tr>
            <th>Test Name</th>
            <th>Status</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {functionalTests.map((test, index) => (
            <tr key={index} className={test.status === 'fail' ? 'test-failed' : 'test-passed'}>
              <td>{test.testName || `Test ${index + 1}`}</td>
              <td>
                <span className={`status-badge status-${test.status}`}>
                  {test.status === 'pass' ? '✓ Pass' : '✗ Fail'}
                </span>
              </td>
              <td>{test.notes || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default FunctionalTestsTable;

