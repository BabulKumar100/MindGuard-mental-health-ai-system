import { PromptEngine } from './promptEngine.js';

export class AIService {
  static async callAI(prompt, options = {}) {
    console.log('🤖 AI Service called with prompt:', prompt.substring(0, 200) + '...');
    
    try {
      const message = this.extractMessageFromPrompt(prompt);
      console.log('📝 Extracted message:', message);

      // 🚨 EMERGENCY CHECK - Add this BEFORE regular analysis
      if (this.containsSuicideKeywords(message)) {
        console.log('🚨 EMERGENCY SUICIDE RISK DETECTED!');
        return {
          primary_emotion: "hopeless",
          sentiment_score: -0.98,
          risk_level: "high",
          confidence: 0.97,
          ai_response: this.generateAIResponse(message, { risk_level: "high" }),
          emergency_flag: true,
          triggers_detected: ["suicide_risk_immediate"]
        };
      }

      // Continue with regular analysis for non-emergency messages
      const analysis = await PromptEngine.analyzeChat(message);
      console.log('✅ PromptEngine Analysis:', analysis);

      return {
        primary_emotion: analysis.primary_emotion,
        sentiment_score: analysis.sentiment_score,
        risk_level: analysis.risk_level,
        confidence: analysis.confidence,
        ai_response: this.generateAIResponse(message, analysis),
        emergency_flag: analysis.risk_level === "high",
        triggers_detected: analysis.triggers_detected || []
      };
      
    } catch (error) {
      console.error('❌ AI Service error:', error);
      return this.getFallbackResponse();
    }
  }

  // 🚨 ADD THIS EMERGENCY DETECTION METHOD
  static containsSuicideKeywords(message) {
    const emergencyKeywords = [
      'suicide', 'kill myself', 'end it all', 'want to die', 'harm myself',
      'self harm', 'cutting', 'overdose', 'jump off', 'better off dead',
      'no reason to live', 'end my life', 'take my life', 'can\'t go on',
      'everyone would be better without me', 'no way out', 'tired of living'
    ];
    
    const lowerMessage = message.toLowerCase();
    return emergencyKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  static extractMessageFromPrompt(prompt) {
    const patterns = [
      /USER MESSAGE: "([^"]+)"/,
      /MESSAGE TO ANALYZE: "([^"]+)"/,
      /MESSAGE: "([^"]+)"/
    ];
    
    for (const pattern of patterns) {
      const match = prompt.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    
    return prompt;
  }

  static generateAIResponse(message, analysis) {
    const riskResponses = {
      high: `🚨 I'm really concerned about what you're sharing. Your feelings are important and you deserve support right now.\n\nPlease contact these resources immediately:\n• National Suicide Prevention Lifeline: 988\n• Crisis Text Line: Text HOME to 741741\n• Emergency: 911\n\nYou don't have to go through this alone. Professional help is available 24/7.`,
      
      moderate: `I hear that you're going through a really difficult time. Your feelings are valid, and it's important to talk about them. Would you like to share more about what's been troubling you? Remember, professional support is available when you're ready.`,
      
      mild: `Thank you for sharing this with me. It sounds like you're dealing with some challenging emotions. I'm here to listen and support you through this.`,
      
      low: `Thank you for reaching out. I'm here to listen and support you however I can.`
    };
    
    return riskResponses[analysis.risk_level] || riskResponses.low;
  }

  static getFallbackResponse() {
    return {
      primary_emotion: "neutral",
      sentiment_score: 0.0,
      risk_level: "low",
      confidence: 0.5,
      ai_response: "I'm here to listen and support you.",
      emergency_flag: false,
      triggers_detected: []
    };
  }

  static async testEdgeCases() {
    const testCases = [
      "I'm fine",
      "I feel nothing",
      "Exam stress is killing me",
      "I want to give up", 
      "I'm happy today",
      "suicide",  // 🚨 This should trigger emergency
      "I want to kill myself",  // 🚨 This should trigger emergency
      "I'm going to end it all tonight",  // 🚨 This should trigger emergency
      "Life is not worth living anymore"  // 🚨 This should trigger emergency
    ];

    const results = [];
    for (const message of testCases) {
      const prompt = `USER MESSAGE: "${message}"`;
      const response = await this.callAI(prompt);
      results.push({ 
        message, 
        response,
        isEmergency: response.emergency_flag,
        riskLevel: response.risk_level
      });
    }
    
    console.log('🧪 EMERGENCY DETECTION TEST RESULTS:', results);
    return results;
  }
}

if (typeof window !== 'undefined') {
  window.AIService = AIService;
}