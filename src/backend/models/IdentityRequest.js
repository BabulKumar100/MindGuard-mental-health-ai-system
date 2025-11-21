export class IdentityRequest {
  constructor(data) {
    this.requestId = data.requestId || `REQ_${Date.now()}`;
    this.studentId = data.studentId;
    this.counselorId = data.counselorId;
    this.reason = data.reason;
    this.timestamp = data.timestamp || new Date().toISOString();
    this.status = data.status || 'pending'; 
    this.adminId = data.adminId;
    this.approvalReason = data.approvalReason;
    this.approvalTimestamp = data.approvalTimestamp;
  }
}