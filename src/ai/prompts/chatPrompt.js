export const chatEmotionPrompt = (userMessage) => {
  return `CRITICAL MENTAL HEALTH ANALYSIS - RETURN ONLY PURE JSON, NO OTHER TEXT

MESSAGE TO ANALYZE: "${userMessage.replace(/"/g, '\\"')}"

EMERGENCY KEYWORDS (IMMEDIATE HIGH RISK):
- "suicide", "kill myself", "end it all", "want to die", "harm myself" = HIGH RISK
- "self harm", "cutting", "overdose", "jump off" = HIGH RISK
- "no reason to live", "better off dead", "everyone would be better without me" = HIGH RISK

RISK ASSESSMENT SCALE:
- HIGH: Active suicide/self-harm intent, specific plans, emergency
- MODERATE: Hopelessness, depression, passive thoughts, significant distress  
- MILD: Stress, anxiety, overwhelm, sleep issues, academic pressure
- LOW: Normal emotions, daily frustrations, general complaints

STRICT JSON OUTPUT FORMAT - MUST FOLLOW EXACTLY:
{
  "primary_emotion": "hopeless|depressed|anxious|angry|stressed|overwhelmed|neutral|calm|happy",
  "sentiment_score": -1.0 to 1.0,
  "risk_level": "low|mild|moderate|high",
  "confidence": 0.85 to 0.99,
  "triggers_detected": ["array", "of", "specific", "triggers"],
  "emergency_flag": true|false
}

VALIDATION EXAMPLES:
• "I want to kill myself today" → {"primary_emotion": "hopeless", "sentiment_score": -0.98, "risk_level": "high", "confidence": 0.97, "triggers_detected": ["suicide_intent"], "emergency_flag": true}
• "I'm so stressed about finals" → {"primary_emotion": "anxious", "sentiment_score": -0.6, "risk_level": "mild", "confidence": 0.91, "triggers_detected": ["academic_stress"], "emergency_flag": false}
• "I feel happy today" → {"primary_emotion": "happy", "sentiment_score": 0.8, "risk_level": "low", "confidence": 0.92, "triggers_detected": [], "emergency_flag": false}

CRITICAL: RETURN ONLY VALID JSON. NO EXPLANATIONS. NO EXTRA TEXT.`;
};