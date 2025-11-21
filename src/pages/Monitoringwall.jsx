import React, { useState, useEffect } from 'react';
import { databaseService } from '../backend/services/databaseService';
import { useAlerts } from '../hooks/useAlerts';
import { useStudents } from '../hooks/useStudents';
import Card from '../Components/Card';

const MonitoringWall = () => {
  const { alerts } = useAlerts();
  const { students } = useStudents();
  const [systemMetrics, setSystemMetrics] = useState({});
  const [activeChats, setActiveChats] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    loadSystemMetrics();
    loadActiveChats();
    loadRecentActivity();

    const interval = setInterval(() => {
      loadSystemMetrics();
      loadRecentActivity();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadSystemMetrics = () => {
    setSystemMetrics({
      activeUsers: students.length,
      totalChats: Array.from(databaseService.chatLogs.values()).length,
      aiAnalyses: Array.from(databaseService.chatLogs.values()).filter(chat => chat.analysis).length,
      surveysCompleted: students.reduce((sum, student) => sum + student.surveyCompletion, 0),
      systemUptime: '99.98%',
      avgResponseTime: '1.2s'
    });
  };

  const loadActiveChats = () => {
    const mockChats = [
      { studentId: 'STU-7X9B2', status: 'In Conversation', risk: 'low', duration: '5m' },
      { studentId: 'STU-3Y8C1', status: 'AI Responding', risk: 'moderate', duration: '2m' },
      { studentId: 'STU-2Z4D9', status: 'Waiting Input', risk: 'low', duration: '1m' }
    ];
    setActiveChats(mockChats);
  };

  const loadRecentActivity = () => {
    const activities = [
      { type: 'chat', studentId: 'STU-7X9B2', action: 'High risk detected', timestamp: new Date(), risk: 'high' },
      { type: 'survey', studentId: 'STU-3Y8C1', action: 'Completed weekly survey', timestamp: new Date(Date.now() - 300000), risk: 'low' },
      { type: 'alert', studentId: 'STU-2Z4D9', action: 'Counselor assigned', timestamp: new Date(Date.now() - 600000), risk: 'moderate' },
      { type: 'system', studentId: 'SYSTEM', action: 'AI model updated', timestamp: new Date(Date.now() - 1200000), risk: 'none' }
    ];
    setRecentActivity(activities);
  };

  const getRiskDistribution = () => {
    const distribution = { high: 0, moderate: 0, low: 0 };
    students.forEach(student => {
      distribution[student.lastChatRisk] = (distribution[student.lastChatRisk] || 0) + 1;
    });
    return distribution;
  };

  const riskDistribution = getRiskDistribution();

  return (
    <div className="monitoring-wall">
      <div className="wall-header">
        <h1>📊 Real-time Monitoring Wall</h1>
        <div className="live-indicator">
          <span className="pulse-dot"></span>
          LIVE SYSTEM STATUS
        </div>
      </div>

      <div className="metrics-row">
        <Card title="👥 Active Users" className="metric-card">
          <div className="metric-value">{systemMetrics.activeUsers}</div>
          <div className="metric-label">Students Currently Monitored</div>
        </Card>

        <Card title="💬 Total Chats" className="metric-card">
          <div className="metric-value">{systemMetrics.totalChats}</div>
          <div className="metric-label">AI Conversations Today</div>
        </Card>

        <Card title="🤖 AI Analyses" className="metric-card">
          <div className="metric-value">{systemMetrics.aiAnalyses}</div>
          <div className="metric-label">Emotional Assessments</div>
        </Card>

        <Card title="📝 Surveys" className="metric-card">
          <div className="metric-value">{systemMetrics.surveysCompleted}</div>
          <div className="metric-label">Weekly Check-ins</div>
        </Card>

        <Card title="🟢 Uptime" className="metric-card">
          <div className="metric-value">{systemMetrics.systemUptime}</div>
          <div className="metric-label">System Reliability</div>
        </Card>

        <Card title="⚡ Response Time" className="metric-card">
          <div className="metric-value">{systemMetrics.avgResponseTime}</div>
          <div className="metric-label">AI Analysis Speed</div>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="🚨 Active Alerts" className="alerts-panel">
          <div className="alerts-list">
            {alerts.slice(0, 5).map(alert => (
              <div key={alert.alertId} className={`alert-item risk-${alert.riskLevel}`}>
                <div className="alert-header">
                  <strong>{alert.studentId}</strong>
                  <span className={`risk-badge risk-${alert.riskLevel}`}>
                    {alert.riskLevel}
                  </span>
                </div>
                <p className="alert-message">{alert.message}</p>
                <div className="alert-footer">
                  <small>{new Date(alert.timestamp).toLocaleTimeString()}</small>
                  <span className="alert-source">{alert.trigger}</span>
                </div>
              </div>
            ))}
            {alerts.length === 0 && (
              <div className="no-alerts">
                <p>🎉 No active alerts</p>
                <small>System operating normally</small>
              </div>
            )}
          </div>
        </Card>

        <Card title="📈 Risk Distribution" className="risk-panel">
          <div className="risk-distribution">
            <div className="risk-item">
              <div className="risk-bar-container">
                <div 
                  className="risk-bar high-risk" 
                  style={{ width: `${(riskDistribution.high / students.length) * 100}%` }}
                ></div>
              </div>
              <div className="risk-info">
                <span className="risk-label">High Risk</span>
                <span className="risk-count">{riskDistribution.high}</span>
              </div>
            </div>
            
            <div className="risk-item">
              <div className="risk-bar-container">
                <div 
                  className="risk-bar moderate-risk" 
                  style={{ width: `${(riskDistribution.moderate / students.length) * 100}%` }}
                ></div>
              </div>
              <div className="risk-info">
                <span className="risk-label">Moderate Risk</span>
                <span className="risk-count">{riskDistribution.moderate}</span>
              </div>
            </div>
            
            <div className="risk-item">
              <div className="risk-bar-container">
                <div 
                  className="risk-bar low-risk" 
                  style={{ width: `${(riskDistribution.low / students.length) * 100}%` }}
                ></div>
              </div>
              <div className="risk-info">
                <span className="risk-label">Low Risk</span>
                <span className="risk-count">{riskDistribution.low}</span>
              </div>
            </div>
          </div>
          
          <div className="risk-summary">
            <div className="summary-item">
              <span>Total Students:</span>
              <strong>{students.length}</strong>
            </div>
            <div className="summary-item">
              <span>Requiring Attention:</span>
              <strong className="attention-count">
                {riskDistribution.high + riskDistribution.moderate}
              </strong>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="💬 Active Conversations" className="chats-panel">
          <div className="chats-list">
            {activeChats.map((chat, index) => (
              <div key={index} className="chat-session">
                <div className="chat-header">
                  <span className="student-id">{chat.studentId}</span>
                  <span className={`chat-status ${chat.status.toLowerCase().replace(' ', '-')}`}>
                    {chat.status}
                  </span>
                </div>
                <div className="chat-details">
                  <span className={`risk-indicator risk-${chat.risk}`}>
                    {chat.risk} risk
                  </span>
                  <span className="chat-duration">{chat.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="🕐 Recent Activity Stream" className="activity-panel">
          <div className="activity-stream">
            {recentActivity.map((activity, index) => (
              <div key={index} className={`activity-item ${activity.type}`}>
                <div className="activity-icon">
                  {activity.type === 'chat' && '💬'}
                  {activity.type === 'survey' && '📊'}
                  {activity.type === 'alert' && '🚨'}
                  {activity.type === 'system' && '⚙️'}
                </div>
                <div className="activity-content">
                  <div className="activity-message">
                    <strong>{activity.studentId}</strong> - {activity.action}
                  </div>
                  <div className="activity-meta">
                    <span className="activity-time">
                      {activity.timestamp.toLocaleTimeString()}
                    </span>
                    {activity.risk !== 'none' && (
                      <span className={`activity-risk risk-${activity.risk}`}>
                        {activity.risk}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="🌐 System Health" className="health-panel">
        <div className="health-metrics">
          <div className="health-item">
            <div className="health-label">AI Service</div>
            <div className="health-status healthy">Operational</div>
            <div className="health-value">100%</div>
          </div>
          <div className="health-item">
            <div className="health-label">Database</div>
            <div className="health-status healthy">Connected</div>
            <div className="health-value">100%</div>
          </div>
          <div className="health-item">
            <div className="health-label">Alert System</div>
            <div className="health-status healthy">Active</div>
            <div className="health-value">100%</div>
          </div>
          <div className="health-item">
            <div className="health-label">API Gateway</div>
            <div className="health-status healthy">Running</div>
            <div className="health-value">100%</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MonitoringWall;