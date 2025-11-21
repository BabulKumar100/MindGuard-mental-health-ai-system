export class ChatLog {
  constructor(data) {
    this.messageId = data.messageId || `msg_${Date.now()}`;
    this.studentId = data.studentId;
    this.text = data.text;
    this.sender = data.sender;
    this.timestamp = data.timestamp || new Date().toISOString();
    this.analysis = data.analysis || {};
    this.riskLevel = data.riskLevel || 'low';
  }
}