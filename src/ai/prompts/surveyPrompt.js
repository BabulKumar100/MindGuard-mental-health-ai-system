export const SURVEY_ANALYSIS_PROMPT = (responses, questions) => {
  return `MENTAL HEALTH SURVEY ANALYSIS - RETURN ONLY PURE JSON

SURVEY QUESTIONS & RESPONSES:
${questions?.map((q, i) => `Q: ${q}\nA: ${responses[i] || 'No response'}`).join('\n\n')}

SCORING GUIDELINES (0-100 EMOTIONAL SCORE):
- 80-100: Positive coping, good functioning
- 60-79: Mild stress, manageable challenges  
- 40-59: Moderate distress, some impairment
- 20-39: Significant distress, functional impairment
- 0-19: Severe distress, crisis indicators

RISK CORRELATION:
- Sleep issues + hopelessness = Moderate/High risk
- Academic stress + isolation = Mild/Moderate risk  
- Multiple distress indicators = Escalate risk level
- Any suicide mention = Automatic High risk

STRICT JSON OUTPUT FORMAT:
{
  "emotional_score": 0-100,
  "primary_concerns": ["specific_concerns_detected"],
  "risk_level": "low|mild|moderate|high",
  "recommended_follow_up": "specific_recommendation",
  "confidence": 0.85-0.99,
  "warning_flags": ["array_of_red_flags"]
}

CONCERN EXAMPLES:
- ["sleep_disturbance", "academic_overwhelm", "social_withdrawal"]
- ["hopelessness", "loss_of_interest", "appetite_changes"]
- ["suicidal_ideation", "self_harm_urges", "severe_anxiety"]

FOLLOW-UP EXAMPLES:
- "Immediate counselor referral - high suicide risk detected"
- "Schedule wellness check - multiple distress indicators"
- "Suggest stress management resources - moderate academic stress"
- "Routine monitoring - normal emotional variation"

RETURN ONLY VALID JSON. NO OTHER TEXT.`;
};

export const WEEKLY_SURVEY_QUESTIONS = [
  "How have you been feeling emotionally this past week?",
  "On a scale 1-10, how would you rate your stress levels?",
  "How has your sleep quality been?",
  "Have you been able to concentrate on your studies/work?",
  "Have you felt hopeless or had thoughts of self-harm?",
  "Is there anything specific causing you distress right now?"
];