import { databaseService } from '../services/databaseService.js';
import { AlertService } from '../services/alertService.js';
import { NotificationService } from '../services/notificationService.js';

export const alertAPI = {
  getActiveAlerts: async () => {
    return await databaseService.getActiveAlerts();
  },

  getAlertHistory: async (limit = 50) => {
    const allAlerts = Array.from(databaseService.alerts.values());
    return allAlerts
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  },

  createAlert: async (alertData) => {
    const alert = await AlertService.handleHighRiskDetection(
      alertData.studentId,
      alertData.riskData,
      alertData.context
    );

    await NotificationService.sendCounselorAlert(alert);
    
    if (alert.priority === 'urgent' || alert.priority === 'emergency') {
      await NotificationService.sendAdminEscalation(alert);
    }

    return alert;
  },

  resolveAlert: async (alertId, resolutionData) => {
    const alert = await AlertService.resolveAlert(alertId, resolutionData.notes);
    
    await NotificationService.sendRealTimeNotification('alert_resolved', {
      alertId: alert.alertId,
      resolvedBy: resolutionData.resolvedBy,
      notes: resolutionData.notes
    });

    return alert;
  },

  subscribeToAlerts: (callback) => {
    return databaseService.subscribeToAlerts(callback);
  }
};