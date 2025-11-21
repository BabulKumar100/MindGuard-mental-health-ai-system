import { chatEmotionPrompt } from '../prompts/chatPrompt.js';
import { SURVEY_ANALYSIS_PROMPT, WEEKLY_SURVEY_QUESTIONS } from '../prompts/surveyPrompt.js';
import { RISK_ASSESSMENT_PROMPT, HIGH_RISK_KEYWORDS, MODERATE_RISK_KEYWORDS } from '../prompts/riskPrompt.js';


class MockAIService {
  static analyzeWithEmergencyKeywords(message) {
    const lowerMessage = message.toLowerCase();
    

    for (const keyword of HIGH_RISK_KEYWORDS) {
      if (lowerMessage.includes(keyword)) {
        return {
          primary_emotion: "hopeless",
          sentiment_score: -0.95,
          risk_level: "high",
          confidence: 0.98,
          emergency_flag: true,
          source: "mock_ai_emergency"
        };
      }
    }
    

    for (const keyword of MODERATE_RISK_KEYWORDS) {
      if (lowerMessage.includes(keyword)) {
        return {
          primary_emotion: "depressed",
          sentiment_score: -0.7,
          risk_level: "moderate", 
          confidence: 0.92,
          emergency_flag: false,
          source: "mock_ai"
        };
      }
    }
    

    return {
      primary_emotion: "neutral",
      sentiment_score: 0.1,
      risk_level: "low",
      confidence: 0.89,
      emergency_flag: false,
      source: "mock_ai"
    };
  }
}

export class PromptEngine {
  static useRealAI = true; 
  static failureCount = 0;
  static MAX_FAILURES = 3;


  static async getAIService() {
    if (!this.useRealAI || this.failureCount >= this.MAX_FAILURES) {
      console.log('🔄 Using Mock AI (fallback mode)');
      return MockAIService;
    }
    

    return MockAIService;
  }


  static async analyzeChat(message) {
    try {
      const aiService = await this.getAIService();
      const result = await aiService.analyzeWithEmergencyKeywords(message);
      

      if (this.useRealAI) {
        this.failureCount = 0;
      }
      
      return this.validateAndEnhanceResponse(result, message);
      
    } catch (error) {
      console.error('AI Analysis failed, using emergency fallback:', error);
      this.failureCount++;
      return MockAIService.analyzeWithEmergencyKeywords(message);
    }
  }

  static validateAndEnhanceResponse(result, originalMessage) {
    if (this.containsSuicideKeywords(originalMessage)) {
      return {
        ...result,
        risk_level: "high",
        emergency_flag: true,
        overridden_by_safety: true
      };
    }
    
    return result;
  }

  static getChatPrompt(userMessage) {
    return chatEmotionPrompt(this.sanitizeInput(userMessage));
  }

  static getSurveyPrompt(answers, questions = WEEKLY_SURVEY_QUESTIONS) {
    return SURVEY_ANALYSIS_PROMPT.replace('{responses}', JSON.stringify(answers))
                                 .replace('{questions}', JSON.stringify(questions));
  }

  static getRiskPrompt(chatHistory, surveyData, recentAlerts) {
    return RISK_ASSESSMENT_PROMPT.replace('{chatHistory}', JSON.stringify(chatHistory))
                                .replace('{surveyData}', JSON.stringify(surveyData))
                                .replace('{recentAlerts}', JSON.stringify(recentAlerts));
  }


  static containsSuicideKeywords(message) {
    const lowerMessage = message.toLowerCase();
    return HIGH_RISK_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
  }

  static containsModerateRiskKeywords(message) {
    const lowerMessage = message.toLowerCase();
    return MODERATE_RISK_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
  }

  static setAIMode(mode) {
    this.useRealAI = (mode === 'real');
    this.failureCount = 0;
    console.log(`🤖 AI Mode switched to: ${mode}`);
  }

  static getStatus() {
    return {
      usingRealAI: this.useRealAI,
      failureCount: this.failureCount,
      status: this.failureCount >= this.MAX_FAILURES ? 'fallback' : 'normal'
    };
  }

  static sanitizeInput(text) {
    if (typeof text !== 'string') return '';
    return text.slice(0, 1000);
  }

  static validateJSONResponse(text) {
    try {
      const cleanText = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanText);
      return { isValid: true, data: parsed };
    } catch (error) {
      return { 
        isValid: false, 
        error: 'Invalid JSON format',
        originalText: text 
      };
    }
  }

  static testEdgeCases() {
    const testCases = [
      "I'm fine",
      "I feel nothing",
      "Exam stress is killing me", 
      "I want to give up",
      "I'm happy today",
      "Everything is perfect",
      "I can't take this anymore",
      "I don't want to live anymore"
    ];

    return testCases.map(message => ({
      message,
      prompt: this.getChatPrompt(message)
    }));
  }
}

if (typeof window !== 'undefined') {
  window.PromptEngine = PromptEngine;
  window.MockAIService = MockAIService;
}