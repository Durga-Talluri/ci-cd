import { RadarChart as RechartsRadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer } from 'recharts';
import './RadarChart.css';

function RadarChart({ data, title }) {
  if (!data || data.length === 0) {
    return (
      <div className="radar-chart">
        <h3>{title}</h3>
        <p className="no-data">No data available for comparison</p>
      </div>
    );
  }

  // Transform data for radar chart
  const radarData = [
    {
      metric: 'Performance',
      ...data.reduce((acc, item, index) => {
        acc[item.projectName] = item.latestAudit?.metrics?.performance || 0;
        return acc;
      }, {})
    },
    {
      metric: 'Accessibility',
      ...data.reduce((acc, item, index) => {
        acc[item.projectName] = item.latestAudit?.metrics?.accessibility || 0;
        return acc;
      }, {})
    },
    {
      metric: 'SEO',
      ...data.reduce((acc, item, index) => {
        acc[item.projectName] = item.latestAudit?.metrics?.seo || 0;
        return acc;
      }, {})
    },
    {
      metric: 'Best Practices',
      ...data.reduce((acc, item, index) => {
        acc[item.projectName] = item.latestAudit?.metrics?.bestPractices || 0;
        return acc;
      }, {})
    }
  ];

  const colors = ['#3498db', '#27ae60', '#f39c12', '#9b59b6', '#e74c3c'];
  const projectNames = data.map(item => item.projectName);

  return (
    <div className="radar-chart">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={400}>
        <RechartsRadarChart data={radarData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="metric" />
          <PolarRadiusAxis angle={90} domain={[0, 100]} />
          {projectNames.map((name, index) => (
            <Radar
              key={name}
              name={name}
              dataKey={name}
              stroke={colors[index % colors.length]}
              fill={colors[index % colors.length]}
              fillOpacity={0.6}
            />
          ))}
          <Legend />
        </RechartsRadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RadarChart;

