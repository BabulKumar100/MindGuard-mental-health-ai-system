// src/pages/ChatPage.jsx - FIXED VERSION WITH REAL-TIME UPDATES
import React, { useState } from 'react';
import { AIService } from '../ai/services/aiService.js';
import { useData } from '../context/DataContext';
import { databaseService } from '../backend/services/databaseService'; // ✅ ADD DATABASE SERVICE

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { setStudents, setAlerts } = useData();

  const handleSend = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage = { 
      text: input, 
      sender: 'user', 
      timestamp: new Date() 
    };
    setMessages(prev => [...prev, userMessage]);
    
    const currentInput = input;
    setInput('');
    setLoading(true);

    try {
      console.log('💬 Sending message:', currentInput);
      
      // 🔥 USE AIService which has suicide detection
      const analysis = await AIService.callAI(`USER MESSAGE: "${currentInput}"`);
      
      console.log('✅ AI Analysis received:', {
        risk_level: analysis.risk_level,
        emotion: analysis.primary_emotion,
        emergency: analysis.risk_level === 'high'
      });

      // Add AI response WITH analysis
      const aiMessage = { 
        text: analysis.ai_response, 
        sender: 'ai', 
        analysis: {
          risk_level: analysis.risk_level,
          primary_emotion: analysis.primary_emotion,
          confidence: analysis.confidence,
          emergency_flag: analysis.risk_level === 'high'
        },
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);

      // 🔥 ENHANCED: Update student risk level with camelCase and score adjustment
      setStudents(prev => prev.map(s => {
        if (s.studentId === "AID-2025-001") { // Or your current student ID
          return {
            ...s,
            lastChatRisk: analysis.risk_level, // ✅ Use camelCase
            emotionalState: analysis.primary_emotion, // ✅ Use camelCase
            weeklyScore: analysis.risk_level === 'high' ? 20 : s.weeklyScore, // ✅ Update score for high risk
            lastActivity: new Date().toISOString()
          };
        }
        return s;
      }));

      // 🔥 ENHANCED: Trigger alert if high risk with database integration
      if (analysis.risk_level === 'high') {
        // Update UI state
        const newAlert = {
          alert_id: `ALT-${Date.now()}`,
          student_id: "AID-2025-001",
          risk_level: "high",
          trigger: "chat_analysis",
          timestamp: new Date().toISOString(),
          message: `🚨 SUICIDE RISK DETECTED: "${currentInput.substring(0, 100)}..."`
        };
        setAlerts(prev => [...prev, newAlert]);
        
        // 🚨 ALSO CREATE DATABASE ALERT for real-time updates
        try {
          await databaseService.createAlert({
            studentId: "AID-2025-001",
            riskLevel: "high",
            trigger: "suicide_risk_detected",
            message: `Emergency: Suicide risk detected in chat - "${currentInput.substring(0, 50)}..."`,
            priority: "emergency",
            autoEscalated: true
          });
          console.log('🚨 DATABASE ALERT CREATED for suicide risk');
        } catch (error) {
          console.error('Error creating database alert:', error);
        }

        console.log('🚨 HIGH RISK ALERT CREATED');
      }

      // 🔥 ADD: Also update the student in the database for persistence
      try {
        await databaseService.updateStudent("AID-2025-001", {
          lastChatRisk: analysis.risk_level,
          emotionalState: analysis.primary_emotion,
          weeklyScore: analysis.risk_level === 'high' ? 20 : undefined, // Only update score for high risk
          lastActivity: new Date().toISOString()
        });
        console.log('📝 Student updated in database');
      } catch (error) {
        console.error('Error updating student in database:', error);
      }

    } catch (error) {
      console.error("❌ Chat error:", error);
      // Add error message
      const errorMessage = { 
        text: "Sorry, I'm having trouble responding. Please try again.", 
        sender: 'ai', 
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      handleSend();
    }
  };

  return (
    <div className="chat-page">
      <h1>💬 AI Emotion Support Chat</h1>
      
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="welcome-message">
            <p>Hello! I'm here to listen and support you. How are you feeling today?</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender}`}>
              <div className="message-content">
                <p>{msg.text}</p>
                {/* 🔥 DISPLAY RISK ANALYSIS */}
                {msg.analysis && (
                  <div className="analysis-badge">
                    <span className={`risk-badge risk-${msg.analysis.risk_level}`}>
                      {msg.analysis.risk_level} risk
                    </span>
                    • {msg.analysis.primary_emotion}
                    {msg.analysis.emergency_flag && ' • 🚨 EMERGENCY'}
                  </div>
                )}
              </div>
              <small className="message-time">
                {msg.timestamp.toLocaleTimeString()}
              </small>
            </div>
          ))
        )}
        {loading && (
          <div className="message ai">
            <div className="message-content">
              <p>Thinking...</p>
            </div>
          </div>
        )}
      </div>

      <div className="chat-input-container">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Share how you're feeling..."
          className="chat-input"
          disabled={loading}
        />
        <button 
          onClick={handleSend} 
          disabled={!input.trim() || loading}
          className="send-button"
        >
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
};

export default ChatPage;