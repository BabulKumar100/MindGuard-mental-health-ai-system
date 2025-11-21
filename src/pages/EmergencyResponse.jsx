import React, { useState, useEffect } from 'react';
import Card from '../Components/Card';

const EmergencyResponse = () => {
  const [activeEmergency, setActiveEmergency] = useState(null);
  const [location, setLocation] = useState('');
  const [contactPreference, setContactPreference] = useState('call');

  useEffect(() => {
    const mockEmergency = {
      studentId: "STU-7X9B2",
      riskLevel: "high",
      message: "I can't take this anymore. I want to end it all.",
      timestamp: new Date().toISOString(),
      location: "Campus Library - Floor 3",
      emotionalState: "hopeless"
    };
    setActiveEmergency(mockEmergency);
  }, []);

  const emergencyContacts = [
    {
      name: "National Suicide Prevention Lifeline",
      number: "988",
      description: "24/7 free and confidential support",
      type: "national"
    },
    {
      name: "Crisis Text Line",
      number: "Text HOME to 741741",
      description: "Free 24/7 crisis counseling via text",
      type: "national"
    },
    {
      name: "Campus Emergency Services",
      number: "(555) 123-HELP",
      description: "On-campus immediate response team",
      type: "campus"
    },
    {
      name: "University Counseling Center",
      number: "(555) 123-TALK",
      description: "Urgent mental health support",
      type: "campus"
    }
  ];

  const safetyPlanSteps = [
    "Identify warning signs that crisis is developing",
    "Use internal coping strategies",
    "Contact people for distraction/support",
    "Contact mental health professionals",
    "Reduce access to lethal means"
  ];

  if (!activeEmergency) {
    return (
      <div className="emergency-response">
        <Card title="🚨 Emergency Response System">
          <div className="no-emergency">
            <h3>No Active Emergencies</h3>
            <p>System is monitoring for high-risk situations</p>
            <div className="safety-resources">
              <h4>Always Available Resources:</h4>
              <ul>
                <li>National Suicide Prevention Lifeline: <strong>988</strong></li>
                <li>Crisis Text Line: <strong>Text HOME to 741741</strong></li>
                <li>Emergency Services: <strong>911</strong></li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="emergency-response">
      <div className="emergency-header">
        <h1>🚨 CRISIS RESPONSE ACTIVATED</h1>
        <div className="emergency-alert-status">
          <span className="pulse-alert">HIGH RISK SITUATION</span>
        </div>
      </div>

      <div className="grid-2">
        <Card title="Emergency Details" className="emergency-details">
          <div className="emergency-info">
            <div className="info-item">
              <label>Student:</label>
              <span className="student-id">{activeEmergency.studentId}</span>
            </div>
            <div className="info-item">
              <label>Risk Level:</label>
              <span className="risk-high">HIGH RISK</span>
            </div>
            <div className="info-item">
              <label>Time Detected:</label>
              <span>{new Date(activeEmergency.timestamp).toLocaleString()}</span>
            </div>
            <div className="info-item">
              <label>Emotional State:</label>
              <span>{activeEmergency.emotionalState}</span>
            </div>
          </div>
          
          <div className="emergency-message">
            <h4>Message Content:</h4>
            <blockquote>"{activeEmergency.message}"</blockquote>
          </div>
        </Card>

        <Card title="🆘 Immediate Action Required">
          <div className="action-steps">
            <div className="step">
              <span className="step-number">1</span>
              <div className="step-content">
                <strong>Contact Emergency Services</strong>
                <p>Immediate professional intervention needed</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <div className="step-content">
                <strong>Activate Campus Response</strong>
                <p>Alert campus security and counseling</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <div className="step-content">
                <strong>Student Location</strong>
                <input
                  type="text"
                  placeholder="Enter student location if known..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="location-input"
                />
              </div>
            </div>
          </div>

          <div className="contact-preferences">
            <label>Preferred Contact Method:</label>
            <div className="preference-options">
              <button 
                className={contactPreference === 'call' ? 'active' : ''}
                onClick={() => setContactPreference('call')}
              >
                📞 Voice Call
              </button>
              <button 
                className={contactPreference === 'text' ? 'active' : ''}
                onClick={() => setContactPreference('text')}
              >
                💬 Text Message
              </button>
              <button 
                className={contactPreference === 'inperson' ? 'active' : ''}
                onClick={() => setContactPreference('inperson')}
              >
                👤 In-Person
              </button>
            </div>
          </div>
        </Card>
      </div>

      <Card title="📞 Emergency Contacts">
        <div className="contacts-grid">
          {emergencyContacts.map((contact, index) => (
            <div key={index} className="contact-card">
              <div className="contact-header">
                <h4>{contact.name}</h4>
                <span className={`contact-type ${contact.type}`}>
                  {contact.type}
                </span>
              </div>
              <div className="contact-number">{contact.number}</div>
              <p className="contact-description">{contact.description}</p>
              <button className="contact-btn">
                {contact.type === 'national' ? 'Call Now' : 'Alert Campus'}
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card title="🛡️ Safety Planning">
        <div className="safety-plan">
          <p><strong>Immediate safety measures to implement:</strong></p>
          <ol className="safety-steps">
            {safetyPlanSteps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
          <div className="safety-actions">
            <button className="btn-primary">Download Safety Plan PDF</button>
            <button className="btn-secondary">Share with Response Team</button>
          </div>
        </div>
      </Card>

      <div className="emergency-footer">
        <p>
          <strong>Remember:</strong> Your quick action saves lives. 
          Never hesitate to use emergency services when someone's life may be in danger.
        </p>
      </div>
    </div>
  );
};

export default EmergencyResponse;