import React, { useState, useEffect } from 'react';
import { identityRequestAPI } from '../backend/api/identityRequests';
import Card from '../Components/Card';

const RevealRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [approvalReason, setApprovalReason] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const pendingRequests = await identityRequestAPI.getPendingRequests();
      setRequests(pendingRequests);
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (request) => {
    if (!approvalReason.trim()) {
      alert('Please provide a reason for approval');
      return;
    }

    try {
      await identityRequestAPI.approveRequest(request.requestId, {
        adminId: 'ADMIN-001', 
        reason: approvalReason
      });
      
      alert(`Identity reveal approved for student ${request.studentId}`);
      setSelectedRequest(null);
      setApprovalReason('');
      loadRequests(); 
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Error approving request');
    }
  };

  const handleReject = async (request) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      await identityRequestAPI.rejectRequest(
        request.requestId,
        'ADMIN-001', 
        rejectionReason
      );
      
      alert(`Identity reveal request rejected`);
      setSelectedRequest(null);
      setRejectionReason('');
      loadRequests(); 
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Error rejecting request');
    }
  };

  return (
    <div className="reveal-requests">
      <h1>🔍 Identity Reveal Request Panel</h1>
      <p className="page-description">
        Manage counselor requests for student identity revelation with ethical oversight
      </p>

      <Card title="🕐 Pending Identity Reveal Requests">
        {loading ? (
          <div className="loading">Loading requests...</div>
        ) : requests.length > 0 ? (
          <div className="requests-list">
            {requests.map(request => (
              <div key={request.requestId} className="request-item">
                <div className="request-header">
                  <div className="request-info">
                    <h4>Student: {request.studentId}</h4>
                    <p>Requested by Counselor: {request.counselorId}</p>
                    <small>Submitted: {new Date(request.timestamp).toLocaleString()}</small>
                  </div>
                  <span className="status-badge pending">PENDING</span>
                </div>
                
                <div className="request-reason">
                  <strong>Counselor's Justification:</strong>
                  <p>"{request.reason}"</p>
                </div>

                <div className="request-actions">
                  <button 
                    onClick={() => setSelectedRequest({...request, action: 'approve'})}
                    className="btn-approve"
                  >
                    ✅ Approve Reveal
                  </button>
                  <button 
                    onClick={() => setSelectedRequest({...request, action: 'reject'})}
                    className="btn-reject"
                  >
                    ❌ Reject Request
                  </button>
                  <button className="btn-info">
                    ℹ️ More Info
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-requests">
            <p>🎉 No pending identity reveal requests</p>
            <small>All requests have been processed</small>
          </div>
        )}
      </Card>

      {selectedRequest && (
        <div className="modal-overlay">
          <div className="modal">
            {selectedRequest.action === 'approve' ? (
              <>
                <h3>Approve Identity Reveal</h3>
                <p>
                  You are about to reveal the identity of <strong>{selectedRequest.studentId}</strong> 
                  to Counselor <strong>{selectedRequest.counselorId}</strong>
                </p>
                
                <div className="form-group">
                  <label>Administrative Justification (Required for Audit):</label>
                  <textarea
                    value={approvalReason}
                    onChange={(e) => setApprovalReason(e.target.value)}
                    placeholder="Explain the ethical and administrative reasons for approving this identity reveal..."
                    rows="4"
                  />
                  <small>This justification will be logged for compliance and audit purposes.</small>
                </div>

                <div className="modal-actions">
                  <button 
                    onClick={() => handleApprove(selectedRequest)}
                    className="btn-primary"
                    disabled={!approvalReason.trim()}
                  >
                    ✅ Confirm Approval
                  </button>
                  <button 
                    onClick={() => {
                      setSelectedRequest(null);
                      setApprovalReason('');
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Reject Identity Reveal Request</h3>
                <p>
                  Rejecting request for student <strong>{selectedRequest.studentId}</strong>
                </p>
                
                <div className="form-group">
                  <label>Reason for Rejection (Required):</label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Explain why this identity reveal request is being rejected..."
                    rows="4"
                  />
                </div>

                <div className="modal-actions">
                  <button 
                    onClick={() => handleReject(selectedRequest)}
                    className="btn-danger"
                    disabled={!rejectionReason.trim()}
                  >
                    ❌ Confirm Rejection
                  </button>
                  <button 
                    onClick={() => {
                      setSelectedRequest(null);
                      setRejectionReason('');
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RevealRequests;