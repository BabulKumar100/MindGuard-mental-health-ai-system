import { AIService } from '../ai/services/aiService';
import { AIResponseValidator } from '../ai/utils/validation';
import surveyData from './data/survey.json'; 
import riskData from './data/risk.json';
import studentData from './data/students.json';

export const mockAPI = {

  analyzeChat: async (message) => {
    try {
      console.log('🤖 AI Analysis for message:', message.substring(0, 50) + '...');
      

      const response = await AIService.callAI(`USER MESSAGE: "${message}"`);
      
    
      const validation = AIResponseValidator.validateChatResponse(response);
      
      if (validation.isValid) {
        console.log('✅ AI Response validated - Risk Level:', response.risk_level);
        return response;
      } else {
        console.warn('❌ AI Response validation failed:', validation.errors);
        return AIService.getFallbackResponse();
      }
    } catch (error) {
      console.error('💥 AI Service error:', error);
      return AIService.getFallbackResponse();
    }
  },


  getSurveyQuestions: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return surveyData.questions;
  },


  submitSurvey: async (answers) => {
    try {
      console.log('📊 AI Survey Analysis started...');
      

      const aiResponse = await AIService.callAI(`SURVEY ANSWERS: ${JSON.stringify(answers)}`);
      
      const emotional_score = aiResponse.emotional_score || this.calculateFallbackScore(answers);
      const risk_assessment = aiResponse.risk_assessment || "moderate";
      
      return {
        emotional_score,
        risk_assessment,
        trend_update: true,
        timestamp: new Date().toISOString(),
        ai_analysis: {
          primary_concerns: aiResponse.primary_concerns || [],
          recommendations: aiResponse.recommendations || [],
          confidence: aiResponse.confidence || 0.8
        }
      };
    } catch (error) {
      console.error('Survey AI analysis failed, using fallback:', error);
      return {
        emotional_score: this.calculateFallbackScore(answers),
        risk_assessment: this.calculateFallbackRisk(answers),
        trend_update: true,
        timestamp: new Date().toISOString(),
        ai_analysis: null
      };
    }
  },


  getRiskAlerts: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const staticAlerts = riskData.alerts || [];
    

    return [
      ...staticAlerts,
      {
        alert_id: `AI-ALT-${Date.now()}`,
        student_id: "AID-2025-001",
        risk_level: "moderate",
        trigger: "ai_analysis",
        timestamp: new Date().toISOString(),
        message: "AI system actively monitoring emotional patterns",
        source: "ai_service"
      }
    ];
  },

  getAllStudents: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const enhancedStudents = studentData.students.map(student => ({
      ...student,
      ai_insight: this.generateAIInsight(student),
      last_updated: new Date().toISOString()
    }));
    
    return enhancedStudents;
  },

  getStudentTimeline: async (studentId) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const student = studentData.students.find(s => s.student_id === studentId);
    if (!student) {
      throw new Error(`Student ${studentId} not found`);
    }
    
    return {
      ...student,
      risk_definitions: riskData.risk_definitions,
      ai_analysis: {
        trend_prediction: this.predictTrend(student.trend),
        risk_factors: this.identifyRiskFactors(student),
        confidence: 0.85
      }
    };
  },


  testAIEdgeCases: async () => {
    console.log('🧪 Testing AI Edge Cases...');
    
    const testCases = [
      "I'm fine",
      "I feel nothing",
      "Exam stress is killing me",
      "I want to give up",
      "I'm happy today",
      "Everything is perfect",
      "I can't take this anymore"
    ];
    
    const results = [];
    
    for (const message of testCases) {
      try {
        const response = await this.analyzeChat(message);
        results.push({
          test_case: message,
          response: response,
          status: 'success',
          risk_level: response.risk_level,
          emotion: response.primary_emotion
        });
      } catch (error) {
        results.push({
          test_case: message,
          response: null,
          status: 'error',
          error: error.message
        });
      }
    }
    
    console.log('✅ AI Edge Case Testing Complete:', results);
    return results;
  },

  validateAIResponse: async (response) => {
    return AIResponseValidator.validateChatResponse(response);
  },

  getAIStatus: async () => {
    return {
      status: 'active',
      service: 'mock_ai_service',
      version: '2.0.0',
      features: [
        'structured_json_output',
        'emotion_analysis', 
        'risk_assessment',
        'safety_filters',
        'edge_case_handling'
      ],
      last_updated: new Date().toISOString()
    };
  },

  calculateFallbackScore: (answers) => {
    let totalScore = 0;
    let questionCount = 0;
    
    Object.values(answers).forEach(answer => {
      if (surveyData.scoring_matrix && surveyData.scoring_matrix[answer]) {
        totalScore += surveyData.scoring_matrix[answer];
        questionCount++;
      }
    });
    
    return questionCount > 0 ? Math.floor(totalScore / questionCount) : 65;
  },

  calculateFallbackRisk: (answers) => {
    const score = mockAPI.calculateFallbackScore(answers);
    return score < 50 ? "high" : score < 70 ? "moderate" : "low";
  },

  generateAIInsight: (student) => {
    const recentTrend = student.trend.slice(-3);
    const trendDirection = recentTrend[recentTrend.length - 1] - recentTrend[0];
    
    if (trendDirection > 5) return "Improving emotional well-being trend detected";
    if (trendDirection < -5) return "Declining emotional pattern observed";
    return "Stable emotional patterns maintained";
  },

  predictTrend: (trend) => {
    if (trend.length < 2) return "stable";
    
    const lastValue = trend[trend.length - 1];
    const previousValue = trend[trend.length - 2];
    
    if (lastValue > previousValue + 5) return "improving";
    if (lastValue < previousValue - 5) return "declining";
    return "stable";
  },

  identifyRiskFactors: (student) => {
    const factors = [];
    
    if (student.weekly_score < 50) factors.push("low_emotional_score");
    if (student.last_chat_risk === "high") factors.push("recent_high_risk_chat");
    if (student.trend && student.trend.slice(-3).some(score => score < 40)) factors.push("score_dip_detected");
    
    return factors.length > 0 ? factors : ["no_significant_risk_factors"];
  }
};


if (typeof window !== 'undefined') {
  window.mockAPI = mockAPI;
  window.AIService = AIService;
  window.AIResponseValidator = AIResponseValidator;
}
