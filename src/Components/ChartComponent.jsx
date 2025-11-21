import React from 'react';

const ChartComponent = ({ data = [] }) => {
  const maxValue = Math.max(...data, 100);
  
  return (
    <div className="chart">
      <div className="chart-bars">
        {data.map((value, index) => (
          <div key={index} className="bar-container">
            <div 
              className="bar" 
              style={{ height: `${(value / maxValue) * 100}%` }}
            ></div>
            <span className="bar-label">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartComponent;