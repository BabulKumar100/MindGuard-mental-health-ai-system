import { databaseService } from './databaseService.js';

export class AlertService {
  static async handleHighRiskDetection(studentId, riskData, context) {
    console.log('🚨 Processing High Risk Alert for:', studentId);
    
    const alert = await databaseService.createAlert({
      studentId,
      riskLevel: riskData.risk_level,
      trigger: context.trigger || 'chat_analysis',
      message: riskData.escalation_reason || 'High risk detected in conversation',
      priority: this.getPriorityFromRisk(riskData.risk_level),
      autoEscalated: true
    });

    await databaseService.updateStudent(studentId, {
      lastChatRisk: riskData.risk_level,
      emotionalState: riskData.primary_emotion
    });

    await this.notifyCounselor(alert);
    await this.notifyAdmin(alert);

    return alert;
  }

  static getPriorityFromRisk(riskLevel) {
    const priorities = {
      'low': 'low',
      'mild': 'medium', 
      'moderate': 'high',
      'high': 'urgent',
      'critical': 'emergency'
    };
    return priorities[riskLevel] || 'medium';
  }

  static async notifyCounselor(alert) {
    console.log(`📢 Notifying Counselor about alert: ${alert.alertId}`);
  }

  static async notifyAdmin(alert) {
    if (alert.priority === 'urgent' || alert.priority === 'emergency') {
      console.log(`📢 Notifying Admin about urgent alert: ${alert.alertId}`);
    }
  }

  static async resolveAlert(alertId, resolutionNotes) {
    const alert = await databaseService.getAlert(alertId);
    if (alert) {
      alert.status = 'resolved';
      alert.resolutionNotes = resolutionNotes;
      alert.resolvedAt = new Date().toISOString();
    }
    return alert;
  }
}