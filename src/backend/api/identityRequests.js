import { databaseService } from '../services/databaseService.js';
import { NotificationService } from '../services/notificationService.js';

export const identityRequestAPI = {
  createRequest: async (requestData) => {
    const request = await databaseService.createIdentityRequest({
      studentId: requestData.studentId,
      counselorId: requestData.counselorId,
      reason: requestData.reason
    });


    await NotificationService.sendIdentityRequestNotification(request);

    return request;
  },

  getPendingRequests: async () => {
    const allRequests = Array.from(databaseService.identityRequests.values());
    return allRequests.filter(request => request.status === 'pending');
  },


  approveRequest: async (requestId, approvalData) => {
    const request = await databaseService.approveIdentityRequest(
      requestId,
      approvalData.adminId,
      approvalData.reason
    );

    if (request) {
      const student = await databaseService.getStudent(request.studentId);
      const revealedStudent = {
        ...student,
        isAnonymous: false,
        originalId: student.studentId 
      };

      await NotificationService.sendRealTimeNotification('identity_approved', {
        requestId: request.requestId,
        studentId: request.studentId,
        counselorId: request.counselorId,
        approvedBy: approvalData.adminId
      });

      return revealedStudent;
    }
    return null;
  },

  rejectRequest: async (requestId, adminId, reason) => {
    const request = databaseService.identityRequests.get(requestId);
    if (request) {
      request.status = 'rejected';
      request.adminId = adminId;
      request.approvalReason = `Rejected: ${reason}`;
      request.approvalTimestamp = new Date().toISOString();
    }

    await NotificationService.sendRealTimeNotification('identity_rejected', {
      requestId: request.requestId,
      studentId: request.studentId,
      rejectedBy: adminId,
      reason: reason
    });

    return request;
  },

  getRequestHistory: async () => {
    return Array.from(databaseService.identityRequests.values())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }
};