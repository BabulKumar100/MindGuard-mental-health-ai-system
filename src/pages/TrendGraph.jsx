import React from 'react';
import { useData } from '../context/DataContext';
import { useTrends } from '../hooks/useTrends';
import Card from '../Components/Card';
import ChartComponent from '../Components/ChartComponent';

const TrendGraph = () => {
  const { students } = useData();
  const student = students[0]; 
  const { trendData, loading, error } = useTrends(student?.studentId);

  if (loading) return <div className="loading">Loading trend data...</div>;
  if (error) return <div className="error">Error loading trends: {error}</div>;
  if (!trendData) return <div className="error">No trend data available</div>;

  // 🔥 FIX: Use emotionalScores instead of weeklyScores
  const emotionalScores = trendData.emotionalScores || [50, 55, 60, 65, 70, 65, 60];
  
  // 🔥 ENHANCED: Better fallbacks for all data
  const riskTrend = trendData.riskTrend || Array(7).fill('low');
  const dates = trendData.dates || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const insights = trendData.insights || ['No insights available'];
  const recommendations = trendData.recommendations || ['Continue monitoring'];
  
  // 🔥 ADD: Calculate current score safely
  const currentScore = emotionalScores.length > 0 
    ? emotionalScores[emotionalScores.length - 1] 
    : 50;

  // 🔥 ADD: Calculate average safely
  const averageScore = emotionalScores.length > 0
    ? Math.round(emotionalScores.reduce((a, b) => a + b, 0) / emotionalScores.length)
    : 50;

  return (
    <div className="trend-page">
      <h1>📈 Emotional Trend Analysis</h1>
      
      {/* 🔥 ADD: Student info header */}
      <div className="student-header">
        <h3>Student: {student?.anonymousId || 'Unknown'}</h3>
        <span className="last-updated">
          Last updated: {new Date().toLocaleDateString()}
        </span>
      </div>
      
      <div className="grid-2">
        <Card title="Weekly Emotional Score Trend">
          <ChartComponent 
            data={emotionalScores} 
            labels={dates}
            title="Emotional Score Over Time"
          />
          <div className="trend-stats">
            <p>Current Score: <strong>{currentScore}/100</strong></p>
            <p>7-Day Average: <strong>{averageScore}/100</strong></p>
            <p>Trend: <strong className={`trend-${trendData.trendDirection || 'stable'}`}>
              {trendData.trendDirection || 'stable'}
            </strong></p>
            {/* 🔥 ADD: Data points count */}
            <p>Data Points: <strong>{emotionalScores.length}</strong></p>
          </div>
        </Card>

        <Card title="Risk Level Timeline">
          <div className="risk-timeline">
            {riskTrend.slice(0, 7).map((risk, index) => (
              <div key={index} className={`risk-timeline-item risk-${risk}`}>
                <div className="risk-dot"></div>
                <div className="risk-info">
                  <strong>{risk.toUpperCase()} RISK</strong>
                  <small>{dates[index] || `Day ${index + 1}`}</small>
                  <p>Score: {emotionalScores[index] || 'N/A'}/100</p>
                </div>
              </div>
            ))}
          </div>
          <div className="current-risk">
            <h4>Current Risk Level:</h4>
            <span className={`risk-badge risk-${trendData.currentRisk || 'low'}`}>
              {trendData.currentRisk || 'low'} risk
            </span>
            {/* 🔥 ADD: Risk trend indicator */}
            {trendData.trendDirection && (
              <div className="risk-trend-indicator">
                Trend: <span className={`trend-${trendData.trendDirection}`}>
                  {trendData.trendDirection}
                </span>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card title="AI Insights & Recommendations">
        <div className="insights-grid">
          <div className="insights-section">
            <h4>📋 Insights</h4>
            <div className="insights-list">
              {insights.map((insight, index) => (
                <div key={index} className="insight-item">
                  • {insight}
                </div>
              ))}
            </div>
          </div>
          
          <div className="recommendations-section">
            <h4>💡 Recommendations</h4>
            <div className="recommendations-list">
              {recommendations.map((recommendation, index) => (
                <div key={index} className="recommendation-item">
                  • {recommendation}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card title="Trend Overview">
        <div className="trend-overview">
          <div className="overview-item">
            <h4>Confidence Level</h4>
            <div className="confidence-meter">
              <div 
                className="confidence-fill"
                style={{ width: `${(trendData.confidence || 0.7) * 100}%` }}
              ></div>
            </div>
            <span>{(trendData.confidence || 0.7) * 100}%</span>
          </div>
          
          <div className="overview-item">
            <h4>Data Points Analyzed</h4>
            <div className="data-points">
              <span>Chats: {trendData.chatCount || '0'}</span>
              <span>Surveys: {trendData.surveyCount || '0'}</span>
              <span>Total: {emotionalScores.length}</span>
            </div>
          </div>

          {/* 🔥 ADD: Risk distribution */}
          <div className="overview-item">
            <h4>Risk Distribution</h4>
            <div className="risk-distribution">
              <span className="risk-high">High: {riskTrend.filter(r => r === 'high').length}</span>
              <span className="risk-moderate">Moderate: {riskTrend.filter(r => r === 'moderate').length}</span>
              <span className="risk-low">Low: {riskTrend.filter(r => r === 'low').length}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 🔥 ADD: Debug info for development */}
      {process.env.NODE_ENV === 'development' && (
        <Card title="🛠️ Debug Info (Development Only)">
          <details>
            <summary>Raw Trend Data</summary>
            <pre>{JSON.stringify(trendData, null, 2)}</pre>
          </details>
        </Card>
      )}
    </div>
  );
};

export default TrendGraph;