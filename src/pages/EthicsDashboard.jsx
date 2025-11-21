import React, { useState, useEffect } from 'react';
import { identityRequestAPI } from '../backend/api/identityRequests';
import { alertAPI } from '../backend/api/alerts';
import Card from '../Components/Card';

const EthicsDashboard = () => {
  const [complianceData, setComplianceData] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  const [privacyMetrics, setPrivacyMetrics] = useState({});

  useEffect(() => {
    loadComplianceData();
    loadAuditLogs();
  }, []);

  const loadComplianceData = async () => {
    setComplianceData({
      totalRequests: 47,
      approvedRequests: 12,
      rejectedRequests: 5,
      pendingRequests: 2,
      avgApprovalTime: '2.3 hours',
      complianceScore: 98.5
    });

    setPrivacyMetrics({
      anonymousInteractions: 1250,
      identityReveals: 12,
      revealPercentage: 0.96,
      dataRetentionDays: 30,
      encryptionStatus: 'Active'
    });
  };

  const loadAuditLogs = async () => {
    const logs = [
      {
        id: 1,
        action: 'Identity Reveal Approved',
        user: 'Admin-001',
        target: 'Student-STU7X9',
        timestamp: '2024-01-15T14:30:00Z',
        justification: 'Emergency suicide risk detected',
        compliance: 'Compliant'
      },
      {
        id: 2,
        action: 'Data Access Request',
        user: 'Counselor-003',
        target: 'Trend Data',
        timestamp: '2024-01-15T10:15:00Z',
        justification: 'Routine student check-in',
        compliance: 'Compliant'
      },
      {
        id: 3,
        action: 'Identity Request Rejected',
        user: 'Admin-001',
        target: 'Student-STU8Y2',
        timestamp: '2024-01-14T16:45:00Z',
        justification: 'Insufficient emergency justification',
        compliance: 'Compliant'
      }
    ];
    setAuditLogs(logs);
  };

  const ethicalPrinciples = [
    {
      principle: 'Privacy First',
      description: 'Student identities protected by default',
      status: 'Active',
      icon: '🔒'
    },
    {
      principle: 'Informed Consent',
      description: 'Students aware of monitoring and safeguards',
      status: 'Active',
      icon: '📝'
    },
    {
      principle: 'Minimal Necessary Data',
      description: 'Only collect essential mental health data',
      status: 'Active',
      icon: '📊'
    },
    {
      principle: 'Dual Verification',
      description: 'Two-level approval for identity reveals',
      status: 'Active',
      icon: '⚖️'
    },
    {
      principle: 'Complete Audit Trail',
      description: 'Every action logged and justified',
      status: 'Active',
      icon: '📋'
    },
    {
      principle: 'Bias Mitigation',
      description: 'Regular AI model fairness reviews',
      status: 'Active',
      icon: '🎯'
    }
  ];

  return (
    <div className="ethics-dashboard">
      <h1>🛡️ Ethics & Compliance Dashboard</h1>
      <p className="page-description">
        Ensuring responsible AI implementation and student privacy protection
      </p>

      <div className="compliance-overview">
        <Card title="📈 Compliance Overview">
          <div className="compliance-stats">
            <div className="stat">
              <div className="stat-value">{complianceData.complianceScore}%</div>
              <div className="stat-label">Overall Compliance Score</div>
            </div>
            <div className="stat">
              <div className="stat-value">{complianceData.totalRequests}</div>
              <div className="stat-label">Total Identity Requests</div>
            </div>
            <div className="stat">
              <div className="stat-value">{complianceData.approvedRequests}</div>
              <div className="stat-label">Approved Reveals</div>
            </div>
            <div className="stat">
              <div className="stat-value">{complianceData.avgApprovalTime}</div>
              <div className="stat-label">Avg. Approval Time</div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="🔒 Privacy Protection Metrics">
          <div className="privacy-metrics">
            <div className="metric-item">
              <label>Anonymous Interactions:</label>
              <span className="metric-value">
                {privacyMetrics.anonymousInteractions?.toLocaleString()}
              </span>
            </div>
            <div className="metric-item">
              <label>Identity Reveals:</label>
              <span className="metric-value">
                {privacyMetrics.identityReveals}
              </span>
            </div>
            <div className="metric-item">
              <label>Reveal Percentage:</label>
              <span className="metric-value">
                {privacyMetrics.revealPercentage}%
              </span>
            </div>
            <div className="metric-item">
              <label>Data Retention:</label>
              <span className="metric-value">
                {privacyMetrics.dataRetentionDays} days
              </span>
            </div>
            <div className="metric-item">
              <label>Encryption Status:</label>
              <span className="metric-value status-active">
                {privacyMetrics.encryptionStatus}
              </span>
            </div>
          </div>
          
          <div className="privacy-guarantee">
            <h4>🛡️ Privacy Guarantee</h4>
            <p>
              Student identities remain protected unless there is immediate 
              risk to life. All identity reveals require dual verification 
              and ethical justification.
            </p>
          </div>
        </Card>

        <Card title="⚖️ Ethical Principles Compliance">
          <div className="principles-grid">
            {ethicalPrinciples.map((principle, index) => (
              <div key={index} className="principle-card">
                <div className="principle-icon">{principle.icon}</div>
                <div className="principle-content">
                  <h4>{principle.principle}</h4>
                  <p>{principle.description}</p>
                  <span className={`status status-${principle.status.toLowerCase()}`}>
                    {principle.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="📋 Audit Trail & Governance">
        <div className="audit-controls">
          <div className="filter-controls">
            <button className="active">All Actions</button>
            <button>Identity Reveals</button>
            <button>Data Access</button>
            <button>Admin Actions</button>
          </div>
          
          <div className="audit-log">
            <div className="log-header">
              <span>Action</span>
              <span>User</span>
              <span>Target</span>
              <span>Time</span>
              <span>Compliance</span>
            </div>
            
            {auditLogs.map(log => (
              <div key={log.id} className="log-entry">
                <span className="action">{log.action}</span>
                <span className="user">{log.user}</span>
                <span className="target">{log.target}</span>
                <span className="time">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
                <span className={`compliance ${log.compliance.toLowerCase()}`}>
                  {log.compliance}
                </span>
                
                <div className="justification">
                  <strong>Justification:</strong> {log.justification}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card title="🎯 AI Ethics & Bias Monitoring">
        <div className="ai-ethics">
          <div className="ethics-metrics">
            <div className="ethics-metric">
              <h4>Fairness Score</h4>
              <div className="score">96.2%</div>
              <p>Across demographic groups</p>
            </div>
            <div className="ethics-metric">
              <h4>Bias Detection</h4>
              <div className="score">0.3%</div>
              <p>Minimal demographic bias</p>
            </div>
            <div className="ethics-metric">
              <h4>Transparency</h4>
              <div className="score">94.8%</div>
              <p>Explainable AI decisions</p>
            </div>
          </div>
          
          <div className="ethics-actions">
            <h4>Regular Compliance Activities</h4>
            <ul>
              <li>✅ Monthly bias audits completed</li>
              <li>✅ Quarterly ethics review conducted</li>
              <li>✅ Student privacy impact assessment</li>
              <li>🔲 Next review: February 15, 2024</li>
            </ul>
          </div>
        </div>
      </Card>

      <div className="compliance-footer">
        <Card title="🔄 Continuous Improvement">
          <div className="improvement-plan">
            <p>
              <strong>Ethical AI Commitment:</strong> We continuously monitor and 
              improve our systems to ensure they remain fair, transparent, and 
              protective of student wellbeing and privacy.
            </p>
            <div className="improvement-actions">
              <button className="btn-primary">Generate Compliance Report</button>
              <button className="btn-secondary">Schedule Ethics Review</button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EthicsDashboard;