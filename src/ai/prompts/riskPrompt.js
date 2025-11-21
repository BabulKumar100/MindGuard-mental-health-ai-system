export const RISK_ASSESSMENT_PROMPT = (chatHistory, surveyData, recentAlerts) => {
  return `MENTAL HEALTH RISK ASSESSMENT - RETURN ONLY PURE JSON

DATA TO ANALYZE:
CHAT HISTORY: ${JSON.stringify(chatHistory?.slice(-5) || [])}
SURVEY RESPONSES: ${JSON.stringify(surveyData || {})}
RECENT ALERTS: ${JSON.stringify(recentAlerts || [])}

EMERGENCY INDICATORS (IMMEDIATE HIGH RISK):
- Any suicide/self-harm mentions in chat history
- Multiple high-risk alerts in past 48 hours
- Survey responses indicating severe depression/hopelessness
- Expressing feelings of being trapped or no way out

RISK ESCALATION FACTORS:
- Recent score drop >20 points
- Multiple moderate/high risk events in short period
- Social withdrawal indicators
- Sleep disturbance + hopelessness combination

STRICT JSON OUTPUT FORMAT:
{
  "overall_risk": "low|mild|moderate|high",
  "trigger_factors": ["specific_risk_factors_detected"],
  "immediate_attention_required": true|false,
  "recommended_actions": ["specific_actionable_steps"],
  "risk_score": 0-100,
  "confidence": 0.85-0.99
}

ACTION EXAMPLES:
- HIGH RISK: ["immediate_crisis_intervention", "notify_counselor_emergency", "safety_check_required"]
- MODERATE RISK: ["schedule_counselor_checkin", "monitor_closely", "follow_up_survey"]
- MILD RISK: ["suggest_resources", "weekly_monitoring", "encourage_support"]
- LOW RISK: ["routine_monitoring", "positive_reinforcement"]

RETURN ONLY VALID JSON. NO OTHER TEXT.`;
};

export const HIGH_RISK_KEYWORDS = [
  "suicide", "kill myself", "end it all", "want to die", "harm myself",
  "self harm", "cutting", "overdose", "can't go on", "better off dead",
  "no reason to live", "end my life", "take my life", "jump off",
  "everyone would be better without me", "no way out", "tired of living"
];

export const MODERATE_RISK_KEYWORDS = [
  "depressed", "hopeless", "worthless", "empty inside", "can't cope",
  "overwhelmed", "give up", "nothing matters", "alone", "cry every day"
];