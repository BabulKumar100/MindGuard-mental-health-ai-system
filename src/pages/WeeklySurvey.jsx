import React, { useState, useEffect } from 'react';
import { mockAPI } from '../mock/api';
import { useData } from '../context/DataContext';
import { databaseService } from '../backend/services/databaseService'; // ✅ ADD THIS

const WeeklySurvey = () => {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { setStudents } = useData();

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        console.log('📋 Loading survey questions...');
        const surveyQuestions = await mockAPI.getSurveyQuestions();
        setQuestions(surveyQuestions);
        console.log('✅ Questions loaded:', surveyQuestions.length);
      } catch (error) {
        console.error('❌ Error loading questions:', error);
        // Fallback questions
        setQuestions([
          {
            id: 1,
            text: "How have you been feeling overall this week?",
            type: "scale",
            options: ["Excellent", "Good", "Fair", "Poor", "Very Poor"]
          },
          {
            id: 2,
            text: "How would you rate your sleep quality?",
            type: "scale", 
            options: ["Excellent", "Good", "Fair", "Poor", "Very Poor"]
          },
          {
            id: 3,
            text: "Have you been able to focus on your studies?",
            type: "scale", 
            options: ["Excellent", "Good", "Fair", "Poor", "Very Poor"]
          },
          {
            id: 4,
            text: "How connected do you feel to others?",
            type: "scale",
            options: ["Very Connected", "Connected", "Neutral", "Isolated", "Very Isolated"]
          },
          {
            id: 5,
            text: "Have you experienced overwhelming stress?",
            type: "scale",
            options: ["Never", "Rarely", "Sometimes", "Often", "Always"]
          }
        ]);
      }
    };
    
    loadQuestions();
  }, []);

  const handleAnswerChange = (questionId, value) => {
    console.log(`📝 Answer for Q${questionId}:`, value);
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = async () => {
    const unanswered = questions.filter(q => !answers[q.id]);
    if (unanswered.length > 0) {
      alert(`Please answer all questions. ${unanswered.length} remaining.`);
      return;
    }

    setSubmitting(true);
    console.log('📤 Submitting survey answers:', answers);

    try {
      // 🔥 FIXED: Use databaseService directly instead of mockAPI.submitSurvey
      const emotionalScore = calculateEmotionalScore(answers);
      const riskAssessment = calculateRiskAssessment(emotionalScore);
      
      console.log('📊 Survey Results:', {
        emotionalScore,
        riskAssessment,
        answers
      });

      // Save survey response to database
      const surveyResponse = await databaseService.saveSurveyResponse({
        studentId: "AID-2025-001",
        answers: answers,
        emotionalScore: emotionalScore,
        riskAssessment: riskAssessment,
        timestamp: new Date().toISOString()
      });

      console.log('✅ Survey response saved:', surveyResponse);

     // In handleSubmit function, replace the student update section:
setStudents(prev => prev.map(s => {
  if (s.studentId === "AID-2025-001") {
    const isFirstSurvey = s.weeklyScore === null;
    const currentTrend = s.trend || [];
    const newTrend = isFirstSurvey ? 
      [emotionalScore, emotionalScore, emotionalScore, emotionalScore, emotionalScore] : // Initialize trend
      [...currentTrend.slice(1), emotionalScore]; // Update existing trend
    
    return {
      ...s,
      weeklyScore: emotionalScore,
      trend: newTrend,
      lastActivity: new Date().toISOString(),
      surveyCompletion: (s.surveyCompletion || 0) + 1,
      lastChatRisk: riskAssessment,
      emotionalState: getEmotionalStateFromScore(emotionalScore)
    };
  }
  return s;
}));

// 🔥 ADD: Helper function to get emotional state from score
const getEmotionalStateFromScore = (score) => {
  if (score >= 80) return "excellent";
  if (score >= 70) return "good";
  if (score >= 60) return "fair";
  if (score >= 50) return "poor";
  return "very poor";
};
      // Also update student in database
      const currentStudent = await databaseService.getStudent("AID-2025-001");
      if (currentStudent) {
        const currentTrend = currentStudent.trend || [50, 50, 50, 50, 50];
        const newTrend = [...currentTrend.slice(1), emotionalScore];
        
        await databaseService.updateStudent("AID-2025-001", {
          weeklyScore: emotionalScore,
          trend: newTrend,
          lastActivity: new Date().toISOString(),
          surveyCompletion: (currentStudent.surveyCompletion || 0) + 1,
          lastChatRisk: riskAssessment
        });
        console.log('✅ Student updated in database');
      }

      alert(`✅ Survey submitted successfully!\nYour emotional score: ${emotionalScore}/100\nRisk level: ${riskAssessment}`);
      
      // Reset form
      setAnswers({});
      
    } catch (error) {
      console.error('❌ Survey submission error:', error);
      alert("Error submitting survey. Please try again. Check console for details.");
    } finally {
      setSubmitting(false);
    }
  };

  // 🔥 ADD: Calculate emotional score from answers
  const calculateEmotionalScore = (answers) => {
    const scoringMatrix = {
      "Excellent": 90,
      "Good": 75,
      "Fair": 60, 
      "Poor": 45,
      "Very Poor": 30,
      "Very Connected": 85,
      "Connected": 70,
      "Neutral": 55,
      "Isolated": 40,
      "Very Isolated": 25,
      "Never": 90,
      "Rarely": 70,
      "Sometimes": 50,
      "Often": 30,
      "Always": 10
    };

    let totalScore = 0;
    let questionCount = 0;
    
    Object.values(answers).forEach(answer => {
      if (scoringMatrix[answer]) {
        totalScore += scoringMatrix[answer];
        questionCount++;
      }
    });
    
    return questionCount > 0 ? Math.floor(totalScore / questionCount) : 65;
  };

  // 🔥 ADD: Calculate risk assessment from score
  const calculateRiskAssessment = (score) => {
    if (score < 40) return "high";
    if (score < 60) return "moderate";
    if (score < 75) return "mild";
    return "low";
  };

  const isSubmitDisabled = questions.length > 0 && 
    Object.keys(answers).length !== questions.length;

  return (
    <div className="survey-page">
      <h1>📊 Weekly Emotional Check-in</h1>
      <p className="survey-description">
        Take a moment to reflect on your emotional well-being this week. 
        Your responses help us provide better support.
      </p>
      
      <div className="survey-questions">
        {questions.length === 0 ? (
          <div className="loading">Loading questions...</div>
        ) : (
          questions.map((question) => (
            <div key={question.id} className="question-card">
              <label className="question-label">
                {question.id}. {question.text}
              </label>
              <select 
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                className="question-select"
                disabled={submitting}
              >
                <option value="">Select your response...</option>
                {question.options.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              
              {answers[question.id] && (
                <div className="selected-answer">
                  Selected: <strong>{answers[question.id]}</strong>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="survey-footer">
        <button 
          onClick={handleSubmit} 
          className={`submit-btn ${isSubmitDisabled || submitting ? 'disabled' : ''}`}
          disabled={isSubmitDisabled || submitting}
        >
          {submitting ? 'Submitting...' : 
            isSubmitDisabled ? 
            `Complete all questions (${Object.keys(answers).length}/${questions.length})` : 
            'Submit Survey'
          }
        </button>
        
        <div className="progress">
          Progress: {Object.keys(answers).length} / {questions.length} questions answered
          {Object.keys(answers).length > 0 && (
            <span className="estimated-score">
              Estimated score: ~{calculateEmotionalScore(answers)}/100
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeeklySurvey;