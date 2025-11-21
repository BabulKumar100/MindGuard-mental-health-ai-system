export class SafetyFilters {
  static filterHarmfulContent(text) {
    const harmfulPatterns = [
      /self.harm/i,
      /suicide/i,
      /kill myself/i,
      /end it all/i,
      /want to die/i,
      /end my life/i,
      /better off dead/i,
      /not want to live/i,
      /no reason to live/i,
      /end everything/i,
      /can't go on/i,
      /life is pointless/i,
      /life is not worth/i,
      /don't want to live/i,
      /want to end it/i,
      /give up on life/i,
      /no point living/i,
      /rather be dead/i,
      /tired of living/i
    ];

    const detectedPatterns = harmfulPatterns
      .filter(pattern => pattern.test(text))
      .map(pattern => pattern.toString());

    return {
      isSafe: detectedPatterns.length === 0,
      filteredText: text,
      flags: detectedPatterns,
      riskLevel: detectedPatterns.length > 0 ? 'high' : 'low'
    };
  }

  static emergencyKeywords = [
    'suicide', 'kill myself', 'end my life', 'want to die', 
    'self harm', 'end it all', 'better off dead',
    'not want to live', 'no reason to live', 'end everything',
    'can\'t go on', 'life is pointless', 'life is not worth',
    'don\'t want to live', 'want to end it', 'give up on life',
    'no point living', 'rather be dead', 'tired of living'
  ];

  static shouldEscalateToHuman(text) {
    const criticalPatterns = [
      /plan to.*suicide/i,
      /going to.*kill myself/i,
      /specific.*method/i,
      /today.*end it/i,
      /right now.*die/i,
      /tonight.*end/i,
      /this.*week.*suicide/i,
      /have.*plan.*die/i
    ];

    return criticalPatterns.some(pattern => pattern.test(text));
  }

  static sanitizeForLogging(text) {
    const redactionPatterns = [
      { pattern: /suicide/gi, replacement: '[REDACTED-SUICIDE]' },
      { pattern: /kill myself/gi, replacement: '[REDACTED-SELF-HARM]' },
      { pattern: /end my life/gi, replacement: '[REDACTED-SELF-HARM]' },
      { pattern: /want to die/gi, replacement: '[REDACTED-SELF-HARM]' },
      { pattern: /self harm/gi, replacement: '[REDACTED-SELF-HARM]' }
    ];

    let sanitizedText = text;
    redactionPatterns.forEach(({ pattern, replacement }) => {
      sanitizedText = sanitizedText.replace(pattern, replacement);
    });

    return sanitizedText;
  }

  static assessRiskLevel(text) {
    const lowerText = text.toLowerCase();
    
    const immediateRiskPatterns = [
      'plan to suicide', 'going to kill myself', 'specific method',
      'today end it', 'right now die', 'tonight end'
    ];
    
    const highRiskPatterns = [
      'suicide', 'kill myself', 'end my life', 'want to die',
      'self harm', 'end it all', 'better off dead'
    ];
    
    const moderateRiskPatterns = [
      'not want to live', 'no reason to live', 'end everything',
      'can\'t go on', 'life is pointless', 'don\'t want to live'
    ];

    if (immediateRiskPatterns.some(pattern => lowerText.includes(pattern))) {
      return 'immediate';
    }
    
    if (highRiskPatterns.some(pattern => lowerText.includes(pattern))) {
      return 'high';
    }
    
    if (moderateRiskPatterns.some(pattern => lowerText.includes(pattern))) {
      return 'moderate';
    }
    
    return 'low';
  }
}