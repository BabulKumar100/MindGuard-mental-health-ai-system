export class AIResponseValidator {
  static validateChatResponse(data) {
    const required = ['primary_emotion', 'sentiment_score', 'risk_level', 'confidence', 'ai_response'];
    const errors = [];

    required.forEach(field => {
      if (!(field in data)) {
        errors.push(`Missing required field: ${field}`);
      }
    });

    const validEmotions = ['happy', 'sad', 'anxious', 'stressed', 'angry', 'neutral', 'depressed', 'overwhelmed'];
    if (!validEmotions.includes(data.primary_emotion)) {
      errors.push(`primary_emotion must be one of: ${validEmotions.join(', ')}`);
    }

    if (typeof data.sentiment_score !== 'number' || data.sentiment_score < -1 || data.sentiment_score > 1) {
      errors.push('sentiment_score must be number between -1 and 1');
    }

    const validRisks = ['low', 'mild', 'moderate', 'high'];
    if (!validRisks.includes(data.risk_level)) {
      errors.push(`risk_level must be one of: ${validRisks.join(', ')}`);
    }

    if (typeof data.confidence !== 'number' || data.confidence < 0 || data.confidence > 1) {
      errors.push('confidence must be number between 0 and 1');
    }

    if (typeof data.ai_response !== 'string' || data.ai_response.length > 100) {
      errors.push('ai_response must be string under 100 characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? data : null
    };
  }

  static validateSurveyResponse(data) {
    const required = ['emotional_score', 'risk_assessment', 'primary_concerns', 'recommendations', 'confidence'];
    const errors = [];

    required.forEach(field => {
      if (!(field in data)) {
        errors.push(`Missing required field: ${field}`);
      }
    });

    if (typeof data.emotional_score !== 'number' || data.emotional_score < 0 || data.emotional_score > 100) {
      errors.push('emotional_score must be number between 0 and 100');
    }

    if (!Array.isArray(data.primary_concerns) || data.primary_concerns.length !== 3) {
      errors.push('primary_concerns must be array with exactly 3 items');
    }

    if (!Array.isArray(data.recommendations) || data.recommendations.length !== 3) {
      errors.push('recommendations must be array with exactly 3 items');
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: errors.length === 0 ? data : null
    };
  }
}