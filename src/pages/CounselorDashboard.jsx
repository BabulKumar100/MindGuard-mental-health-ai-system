import React, { useEffect } from 'react'; // ✅ ADD useEffect import
import { useStudents } from '../hooks/useStudents';
import { useAlerts } from '../hooks/useAlerts';
import { alertAPI } from '../backend/api/alerts'; // ✅ ADD alertAPI import
import Card from '../Components/Card';

const CounselorDashboard = () => {
  const { students, loading: studentsLoading } = useStudents();
  const { alerts, loading: alertsLoading, resolveAlert, refreshAlerts } = useAlerts(); // ✅ ADD refreshAlerts

  // 🚨 ADD REAL-TIME ALERT SUBSCRIPTION
  useEffect(() => {
    console.log('🔔 Subscribing to real-time alerts...');
    
    const unsubscribe = alertAPI.subscribeToAlerts((newAlert) => {
      console.log('🚨 REAL-TIME ALERT RECEIVED:', newAlert);
      
      // Refresh alerts to trigger re-render with new data
      refreshAlerts();
      
      // Optional: Show browser notification
      if (Notification.permission === 'granted') {
        new Notification('🚨 New High-Risk Alert', {
          body: `Student ${newAlert.studentId} - ${newAlert.riskLevel} risk`,
          icon: '/favicon.ico'
        });
      }
    });

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Cleanup subscription on component unmount
    return () => {
      console.log('🔕 Unsubscribing from alerts');
      unsubscribe();
    };
  }, [refreshAlerts]); // ✅ ADD refreshAlerts as dependency

  if (studentsLoading) return <div className="loading">Loading students...</div>;

  return (
    <div className="counselor-dashboard">
      <h1>👨‍⚕️ Counselor Triage Dashboard</h1>
      
      {/* ✅ ADD REAL-TIME INDICATOR */}
      <div className="real-time-indicator">
        <span className="pulse-dot"></span>
        LIVE ALERTS ACTIVE
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Students</h3>
          <div className="stat-number">{students.length}</div>
        </div>
        <div className="stat-card">
          <h3>Active Alerts</h3>
          <div className="stat-number alert-count">
            {alerts.length}
            {alerts.length > 0 && ' 🚨'}
          </div>
        </div>
        <div className="stat-card">
          <h3>High Risk</h3>
          <div className="stat-number high-risk">
            {students.filter(s => s.lastChatRisk === 'high').length}
          </div>
        </div>
        {/* ✅ ADD REAL-TIME STAT CARD */}
        <div className="stat-card real-time-stat">
          <h3>System Status</h3>
          <div className="stat-number system-status">LIVE</div>
        </div>
      </div>

      <div className="grid-2">
        <Card title="🚨 Active Alerts" className="alert-panel">
          {alertsLoading ? (
            <div className="loading">Loading alerts...</div>
          ) : alerts.length > 0 ? (
            <div className="alerts-list">
              {alerts.map(alert => (
                <div key={alert.alertId} className={`alert-item risk-${alert.riskLevel}`}>
                  <div className="alert-header">
                    <strong>Student: {alert.studentId}</strong>
                    <span className={`risk-badge risk-${alert.riskLevel}`}>
                      {alert.riskLevel.toUpperCase()} RISK
                    </span>
                  </div>
                  <p className="alert-message">{alert.message}</p>
                  <div className="alert-meta">
                    <span>Trigger: {alert.trigger}</span>
                    {alert.autoEscalated && <span className="auto-flag">Auto-Escalated</span>}
                  </div>
                  <div className="alert-footer">
                    <small>{new Date(alert.timestamp).toLocaleString()}</small>
                    <button 
                      onClick={() => resolveAlert(alert.alertId, 'Counselor reviewed')}
                      className="resolve-btn"
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-alerts">
              <p>No active alerts 🎉</p>
              <small>Monitoring system is active and ready</small>
            </div>
          )}
        </Card>

        <Card title="📊 Student Overview">
          <div className="students-list">
            {students.map(student => (
              <div key={student.studentId} className="student-card">
                <div className="student-info">
                  <div className="student-header">
                    <strong>ID: {student.anonymousId}</strong>
                    <span className={`risk-indicator risk-${student.lastChatRisk}`}>
                      {student.lastChatRisk}
                    </span>
                  </div>
                  <div className="student-details">
                    <span>Score: {student.weeklyScore}/100</span>
                    <span>State: {student.emotionalState}</span>
                    <span>Last Active: {new Date(student.lastActivity).toLocaleDateString()}</span>
                  </div>
                </div>
                <button className="view-timeline-btn">
                  View Timeline
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CounselorDashboard;