import React, { useState, useEffect, useCallback } from 'react';
import { alertAPI } from '../backend/api/alerts';
import Card from '../Components/Card';

const AdminAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('active'); 

  const loadAlerts = useCallback(async () => {
    try {
      setLoading(true);
      const alertData = view === 'active' 
        ? await alertAPI.getActiveAlerts()
        : await alertAPI.getAlertHistory(50);
      setAlerts(alertData);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  }, [view]); 

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]); 

  const getPriorityColor = (priority) => {
    const colors = {
      'low': '#2ecc71',
      'medium': '#f39c12',
      'high': '#e67e22',
      'urgent': '#e74c3c',
      'emergency': '#c0392b'
    };
    return colors[priority] || '#95a5a6';
  };

  return (
    <div className="admin-alerts">
      <h1>📋 Alert Log System</h1>
      
      <div className="admin-controls">
        <div className="view-toggle">
          <button 
            onClick={() => setView('active')}
            className={view === 'active' ? 'active' : ''}
          >
            Active Alerts
          </button>
          <button 
            onClick={() => setView('history')}
            className={view === 'history' ? 'active' : ''}
          >
            Alert History
          </button>
        </div>
        <button onClick={loadAlerts} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      <Card title={view === 'active' ? '🚨 Active Alerts' : '📊 Alert History'}>
        {loading ? (
          <div className="loading">Loading alerts...</div>
        ) : alerts.length > 0 ? (
          <div className="alerts-table">
            <div className="table-header">
              <span>Student ID</span>
              <span>Risk Level</span>
              <span>Priority</span>
              <span>Trigger</span>
              <span>Time</span>
              <span>Status</span>
            </div>
            
            {alerts.map(alert => (
              <div key={alert.alertId} className="table-row">
                <span className="student-id">{alert.studentId}</span>
                <span className={`risk-level risk-${alert.riskLevel}`}>
                  {alert.riskLevel}
                </span>
                <span 
                  className="priority-badge"
                  style={{ backgroundColor: getPriorityColor(alert.priority) }}
                >
                  {alert.priority}
                </span>
                <span className="trigger">{alert.trigger}</span>
                <span className="timestamp">
                  {new Date(alert.timestamp).toLocaleString()}
                </span>
                <span className={`status status-${alert.status}`}>
                  {alert.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-data">
            <p>No {view === 'active' ? 'active' : ''} alerts found</p>
            <small>All alerts are currently managed and resolved</small>
          </div>
        )}
      </Card>

      {view === 'history' && (
        <Card title="Alert Statistics">
          <div className="stats-grid">
            <div className="stat-item">
              <h4>Total Alerts</h4>
              <div className="stat-number">{alerts.length}</div>
            </div>
            <div className="stat-item">
              <h4>High Risk</h4>
              <div className="stat-number high-risk">
                {alerts.filter(a => a.riskLevel === 'high').length}
              </div>
            </div>
            <div className="stat-item">
              <h4>Auto-Escalated</h4>
              <div className="stat-number">
                {alerts.filter(a => a.autoEscalated).length}
              </div>
            </div>
            <div className="stat-item">
              <h4>Resolved</h4>
              <div className="stat-number resolved">
                {alerts.filter(a => a.status === 'resolved').length}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdminAlerts;