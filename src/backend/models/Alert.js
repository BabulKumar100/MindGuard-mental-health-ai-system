export class Alert {
  constructor(data) {
    this.alertId = data.alertId || `ALT_${Date.now()}`;
    this.studentId = data.studentId;
    this.riskLevel = data.riskLevel; 
    this.trigger = data.trigger; 
    this.message = data.message;
    this.timestamp = data.timestamp || new Date().toISOString();
    this.status = data.status || 'active'; 
    this.priority = data.priority || 'medium';
    this.autoEscalated = data.autoEscalated || false;
  }
}