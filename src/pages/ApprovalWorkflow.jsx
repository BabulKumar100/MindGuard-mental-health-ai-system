import React, { useState, useEffect } from 'react';
import { identityRequestAPI } from '../backend/api/identityRequests';
import Card from '../Components/Card';

const ApprovalWorkflow = () => {
  const [requestHistory, setRequestHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'approved', 'rejected', 'pending'

  useEffect(() => {
    loadRequestHistory();
  }, []);

  const loadRequestHistory = async () => {
    try {
      setLoading(true);
      const history = await identityRequestAPI.getRequestHistory();
      setRequestHistory(history);
    } catch (error) {
      console.error('Error loading request history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requestHistory.filter(request => {
    if (filter === 'all') return true;
    return request.status === filter;
  });

  const getStatusBadge = (status) => {
    const badges = {
      'pending': '🕐 PENDING',
      'approved': '✅ APPROVED',
      'rejected': '❌ REJECTED'
    };
    return badges[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': '#f39c12',
      'approved': '#2ecc71',
      'rejected': '#e74c3c'
    };
    return colors[status];
  };

  return (
    <div className="approval-workflow">
      <h1>⚖️ Approval Workflow & Audit Trail</h1>
      <p className="page-description">
        Complete transparency and audit trail for all identity reveal decisions
      </p>

      <div className="workflow-stats">
        <div className="stat-card">
          <h3>Total Requests</h3>
          <div className="stat-number">{requestHistory.length}</div>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <div className="stat-number approved">
            {requestHistory.filter(r => r.status === 'approved').length}
          </div>
        </div>
        <div className="stat-card">
          <h3>Rejected</h3>
          <div className="stat-number rejected">
            {requestHistory.filter(r => r.status === 'rejected').length}
          </div>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <div className="stat-number pending">
            {requestHistory.filter(r => r.status === 'pending').length}
          </div>
        </div>
      </div>

      <Card title="Request History">
        <div className="filter-controls">
          <button 
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'active' : ''}
          >
            All Requests
          </button>
          <button 
            onClick={() => setFilter('approved')}
            className={filter === 'approved' ? 'active' : ''}
          >
            Approved
          </button>
          <button 
            onClick={() => setFilter('rejected')}
            className={filter === 'rejected' ? 'active' : ''}
          >
            Rejected
          </button>
          <button 
            onClick={() => setFilter('pending')}
            className={filter === 'pending' ? 'active' : ''}
          >
            Pending
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading request history...</div>
        ) : filteredRequests.length > 0 ? (
          <div className="workflow-timeline">
            {filteredRequests.map(request => (
              <div key={request.requestId} className="workflow-item">
                <div className="workflow-header">
                  <div className="request-details">
                    <h4>Student: {request.studentId}</h4>
                    <p>Counselor: {request.counselorId}</p>
                    <small>
                      Requested: {new Date(request.timestamp).toLocaleString()}
                    </small>
                  </div>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(request.status) }}
                  >
                    {getStatusBadge(request.status)}
                  </span>
                </div>

                <div className="workflow-content">
                  <div className="reason-section">
                    <strong>Counselor's Reason:</strong>
                    <p>"{request.reason}"</p>
                  </div>

                  {request.status !== 'pending' && (
                    <div className="approval-section">
                      <strong>Admin Decision:</strong>
                      <p>
                        <strong>{request.status.toUpperCase()}</strong> by Admin {request.adminId}
                        {request.approvalTimestamp && (
                          <span> on {new Date(request.approvalTimestamp).toLocaleString()}</span>
                        )}
                      </p>
                      {request.approvalReason && (
                        <p><strong>Justification:</strong> {request.approvalReason}</p>
                      )}
                    </div>
                  )}
                </div>

                {request.status === 'approved' && (
                  <div className="audit-trail">
                    <small>
                      🔍 <strong>Audit Trail:</strong> Identity revealed to {request.counselorId} with proper ethical oversight
                    </small>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="no-requests">
            <p>No requests found for the selected filter</p>
          </div>
        )}
      </Card>

      <Card title="Ethical Compliance Summary">
        <div className="compliance-grid">
          <div className="compliance-item">
            <h4>🛡️ Privacy Protected</h4>
            <p>All identity reveals require dual-verification</p>
          </div>
          <div className="compliance-item">
            <h4>📝 Full Audit Trail</h4>
            <p>Every decision is logged with justification</p>
          </div>
          <div className="compliance-item">
            <h4>⚖️ Ethical Oversight</h4>
            <p>Admin approval required for all reveals</p>
          </div>
          <div className="compliance-item">
            <h4>🔍 Transparency</h4>
            <p>Complete workflow visibility</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ApprovalWorkflow;