import React, { useState, useEffect, useCallback } from 'react'; // ✅ ADD useCallback
import { useStudents } from '../hooks/useStudents';
import Card from '../Components/Card';

const TimelineView = () => {
  const { students, getStudentTimeline } = useStudents();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [timelineData, setTimelineData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadTimelineData = useCallback(async () => {
    setLoading(true);
    const data = await getStudentTimeline(selectedStudent);
    setTimelineData(data);
    setLoading(false);
  }, [selectedStudent, getStudentTimeline]); 

  useEffect(() => {
    if (selectedStudent) {
      loadTimelineData();
    }
  }, [selectedStudent, loadTimelineData]); 

  return (
    <div className="timeline-view">
      <h1>📅 Student Emotional Timeline</h1>
      
      <Card title="Select Student">
        <div className="student-selector">
          {students.map(student => (
            <button
              key={student.studentId}
              onClick={() => setSelectedStudent(student.studentId)}
              className={`student-btn ${selectedStudent === student.studentId ? 'active' : ''}`}
            >
              <span>{student.anonymousId}</span>
              <span className={`risk-badge risk-${student.lastChatRisk}`}>
                {student.lastChatRisk}
              </span>
            </button>
          ))}
        </div>
      </Card>

      {selectedStudent && (
        <div className="timeline-content">
          {loading ? (
            <div className="loading">Loading timeline data...</div>
          ) : timelineData ? (
            <>
              <Card title="Student Information">
                <div className="student-profile">
                  <div className="profile-item">
                    <label>Anonymous ID:</label>
                    <span>{timelineData.studentInfo.anonymousId}</span>
                  </div>
                  <div className="profile-item">
                    <label>Current Score:</label>
                    <span>{timelineData.studentInfo.weeklyScore}/100</span>
                  </div>
                  <div className="profile-item">
                    <label>Risk History:</label>
                    <span>{timelineData.studentInfo.riskHistory.join(' → ')}</span>
                  </div>
                </div>
              </Card>

              <Card title="Activity Timeline">
                <div className="timeline">
                  {timelineData.activityTimeline.map((event, index) => (
                    <div key={index} className={`timeline-event ${event.type}`}>
                      <div className="event-marker"></div>
                      <div className="event-content">
                        <div className="event-header">
                          <strong>{event.description}</strong>
                          <span className="event-time">
                            {new Date(event.timestamp).toLocaleString()}
                          </span>
                        </div>
                        {event.score && (
                          <div className="event-score">Score: {event.score}</div>
                        )}
                        {event.riskLevel && (
                          <div className={`event-risk risk-${event.riskLevel}`}>
                            {event.riskLevel} Risk
                          </div>
                        )}
                        {event.message && (
                          <div className="event-message">"{event.message}"</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="Recent Chat History">
                <div className="chat-history">
                  {timelineData.chatHistory.map((chat, index) => (
                    <div key={index} className={`chat-message ${chat.sender}`}>
                      <div className="chat-content">
                        <p>{chat.text}</p>
                        {chat.analysis && (
                          <div className="chat-analysis">
                            <span className={`risk-${chat.analysis.risk_level}`}>
                              {chat.analysis.risk_level} risk
                            </span>
                            • {chat.analysis.primary_emotion}
                          </div>
                        )}
                      </div>
                      <small className="chat-time">
                        {new Date(chat.timestamp).toLocaleTimeString()}
                      </small>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          ) : (
            <div className="error">No timeline data available</div>
          )}
        </div>
      )}
    </div>
  );
};

export default TimelineView;