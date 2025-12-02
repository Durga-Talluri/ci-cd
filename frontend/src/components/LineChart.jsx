import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './LineChart.css';

function LineChart({ data, title }) {
  if (!data || data.length === 0) {
    return (
      <div className="line-chart">
        <h3>{title}</h3>
        <p className="no-data">No data available for chart</p>
      </div>
    );
  }

  // Transform data for Recharts
  const chartData = data.map(audit => ({
    date: new Date(audit.timestamp).toLocaleDateString(),
    timestamp: audit.timestamp,
    Performance: audit.metrics?.performance || 0,
    Accessibility: audit.metrics?.accessibility || 0,
    SEO: audit.metrics?.seo || 0,
    'Best Practices': audit.metrics?.bestPractices || 0,
  }));

  return (
    <div className="line-chart">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RechartsLineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="date" 
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="Performance" 
            stroke="#3498db" 
            strokeWidth={2}
            dot={{ r: 4 }}
          />
          <Line 
            type="monotone" 
            dataKey="Accessibility" 
            stroke="#27ae60" 
            strokeWidth={2}
            dot={{ r: 4 }}
          />
          <Line 
            type="monotone" 
            dataKey="SEO" 
            stroke="#f39c12" 
            strokeWidth={2}
            dot={{ r: 4 }}
          />
          <Line 
            type="monotone" 
            dataKey="Best Practices" 
            stroke="#9b59b6" 
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default LineChart;

