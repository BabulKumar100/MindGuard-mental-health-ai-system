export class SurveyResponse {
  constructor(data) {
    this.responseId = data.responseId || `survey_${Date.now()}`;
    this.studentId = data.studentId;
    this.answers = data.answers;
    this.emotionalScore = data.emotionalScore;
    this.riskAssessment = data.riskAssessment;
    this.timestamp = data.timestamp || new Date().toISOString();
    this.aiAnalysis = data.aiAnalysis || {};
  }
}