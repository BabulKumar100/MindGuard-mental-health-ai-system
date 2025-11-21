export class NotificationService {
  static notifications = new Set();
  static subscribers = new Set();

  static async sendRealTimeNotification(type, data) {
    const notification = {
      id: `notif_${Date.now()}`,
      type,
      data,
      timestamp: new Date().toISOString(),
      read: false
    };

    this.notifications.add(notification);
    this.notifySubscribers(notification);
    
    console.log(`🔔 ${type.toUpperCase()} Notification:`, data);
    return notification;
  }

  static subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  static notifySubscribers(notification) {
    this.subscribers.forEach(callback => callback(notification));
  }

  static async sendCounselorAlert(alert) {
    return this.sendRealTimeNotification('counselor_alert', {
      title: 'New High Risk Alert',
      message: `Student ${alert.studentId} requires attention`,
      alertId: alert.alertId,
      riskLevel: alert.riskLevel,
      priority: alert.priority
    });
  }

  static async sendAdminEscalation(alert) {
    return this.sendRealTimeNotification('admin_escalation', {
      title: 'Urgent Alert Escalation',
      message: `High risk situation with student ${alert.studentId}`,
      alertId: alert.alertId,
      requiresApproval: true
    });
  }

  static async sendIdentityRequestNotification(request) {
    return this.sendRealTimeNotification('identity_request', {
      title: 'New Identity Reveal Request',
      message: `Counselor requested access for student ${request.studentId}`,
      requestId: request.requestId,
      reason: request.reason
    });
  }
}