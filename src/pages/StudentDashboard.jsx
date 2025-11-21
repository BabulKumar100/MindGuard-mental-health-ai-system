import React from 'react';
import { useData } from '../context/DataContext';
import Card from '../Components/Card';

const StudentDashboard = () => {
  const { students } = useData();
  
  const student = students[0] || {};
  
  // Handle empty/initial state
  const weeklyScore = student.weeklyScore;
  const lastChatRisk = student.lastChatRisk || student.last_chat_risk || 'unknown';
  const emotionalState = student.emotionalState || student.emotional_state || 'not assessed';
  const hasData = weeklyScore !== null && weeklyScore !== undefined;

  return (
    <div className="dashboard">
      <h1>📊 Student Emotional Dashboard</h1>
      
      {!hasData && (
        <div className="welcome-message">
          <h3>🎯 Welcome to Your Mental Health Dashboard!</h3>
          <p>Complete your first emotional check-in to see your personalized insights and trends.</p>
        </div>
      )}

      {hasData && (
        <>
          {/* 🚨 EMERGENCY BANNER FOR HIGH RISK */}
          {lastChatRisk === 'high' && (
            <div className="emergency-banner">
              🚨 EMERGENCY: High suicide risk detected. Immediate attention required.
            </div>
          )}
          
          <div className="grid-3">
            <Card title="Current Emotional State" className={`risk-${lastChatRisk}`}>
              <div className="emotion-display">
                <div className="emotion-info">
                  <span className="emotion">{emotionalState}</span>
                  <div className="score">{weeklyScore}/100</div>
                </div>
              </div>
              <div className={`risk-badge risk-${lastChatRisk}`}>
                {lastChatRisk} risk
                {lastChatRisk === 'high' && ' 🚨'}
              </div>
            </Card>

            <Card title="Activity Status">
              <div className="activity-info">
                <p><strong>Student ID:</strong> {student.anonymousId || student.studentId || "AID-2025-001"}</p>
                <p><strong>Last Updated:</strong> {
                  student.lastActivity 
                    ? new Date(student.lastActivity).toLocaleDateString() 
                    : 'Never'
                }</p>
                <p><strong>Status:</strong> 
                  <span className={
                    lastChatRisk === 'high' ? 'status-emergency' : 
                    hasData ? 'status-active' : 'status-inactive'
                  }>
                    {lastChatRisk === 'high' ? 'EMERGENCY' : 
                     hasData ? 'Active' : 'Inactive'}
                  </span>
                </p>
                <p><strong>Surveys Completed:</strong> {student.surveyCompletion || 0}</p>
              </div>
            </Card>

            <Card title="Quick Actions">
              <div className="quick-actions">
                <button onClick={() => window.location.hash = '#chat'} className="action-btn">
                  💬 Chat with AI
                </button>
                <button onClick={() => window.location.hash = '#survey'} className="action-btn">
                  📝 Weekly Survey
                </button>
                <button onClick={() => window.location.hash = '#trend'} className="action-btn">
                  📈 View Trends
                </button>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;