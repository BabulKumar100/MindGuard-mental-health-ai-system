import React, { useState } from 'react';
import { useAlerts } from '../hooks/useAlerts';
import { identityRequestAPI } from '../backend/api/identityRequests';
import Card from '../Components/Card';

const HighRiskPanel = () => {
  const { alerts, resolveAlert } = useAlerts();
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [requestReason, setRequestReason] = useState('');

  const highRiskAlerts = alerts.filter(alert => 
    alert.riskLevel === 'high' || alert.riskLevel === 'critical'
  );

  const handleIdentityRequest = async (alert) => {
    if (!requestReason.trim()) {
      alert('Please provide a reason for identity reveal');
      return;
    }

    try {
      await identityRequestAPI.createRequest({
        studentId: alert.studentId,
        counselorId: 'COUNSELOR-001', // In real app, get from auth
        reason: requestReason
      });
      
      alert('Identity reveal request submitted for admin approval');
      setSelectedAlert(null);
      setRequestReason('');
    } catch (error) {
      console.error('Error creating identity request:', error);
      alert('Error submitting request');
    }
  };

  return (
    <div className="high-risk-panel">
      <h1>🚨 High Risk Monitoring Panel</h1>
      
      <Card title="Critical Alerts Requiring Immediate Attention">
        {highRiskAlerts.length > 0 ? (
          <div className="critical-alerts">
            {highRiskAlerts.map(alert => (
              <div key={alert.alertId} className="critical-alert">
                <div className="alert-severity">
                  <span className="severity-badge">🚨 {alert.riskLevel.toUpperCase()}</span>
                  <span className="priority">Priority: {alert.priority}</span>
                </div>
                
                <div className="alert-content">
                  <h4>Student: {alert.studentId}</h4>
                  <p>{alert.message}</p>
                  <div className="alert-meta">
                    <span>Trigger: {alert.trigger}</span>
                    <span>Time: {new Date(alert.timestamp).toLocaleString()}</span>
                    <span>Auto-escalated: {alert.autoEscalated ? 'Yes' : 'No'}</span>
                  </div>
                </div>

                <div className="alert-actions">
                  <button 
                    onClick={() => resolveAlert(alert.alertId, 'Immediate intervention completed')}
                    className="action-btn resolve"
                  >
                    ✅ Resolve
                  </button>
                  <button 
                    onClick={() => setSelectedAlert(alert)}
                    className="action-btn request"
                  >
                    🔍 Request Identity
                  </button>
                  <button className="action-btn monitor">
                    👁️ Monitor Closely
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-critical-alerts">
            <p>🎉 No critical alerts at this time</p>
            <small>All high-risk situations are currently managed</small>
          </div>
        )}
      </Card>

      {selectedAlert && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Request Identity Reveal</h3>
            <p>You are requesting to reveal the identity of <strong>{selectedAlert.studentId}</strong></p>
            
            <div className="form-group">
              <label>Justification for Identity Reveal:</label>
              <textarea
                value={requestReason}
                onChange={(e) => setRequestReason(e.target.value)}
                placeholder="Explain why you need to know this student's identity (required for ethical compliance)..."
                rows="4"
              />
            </div>

            <div className="modal-actions">
              <button 
                onClick={() => handleIdentityRequest(selectedAlert)}
                className="btn-primary"
                disabled={!requestReason.trim()}
              >
                Submit Request
              </button>
              <button 
                onClick={() => {
                  setSelectedAlert(null);
                  setRequestReason('');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HighRiskPanel;