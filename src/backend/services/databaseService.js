import { Student } from '../models/student.js';
import { ChatLog } from '../models/chatLog.js';
import { SurveyResponse } from '../models/SurveyResponse.js';
import { Alert } from '../models/Alert.js';
import { IdentityRequest } from '../models/IdentityRequest.js';

class DatabaseService {
  constructor() {
    this.students = new Map();
    this.chatLogs = new Map();
    this.surveyResponses = new Map();
    this.alerts = new Map();
    this.identityRequests = new Map();
    this.alertSubscribers = new Set();
    this.identityRequestSubscribers = new Set();
    this.initMockData();
  }

  initMockData() {
  console.log('🗂️ Initializing empty database...');
  
  // Create student with NO initial data
  const emptyStudent = new Student({
    studentId: "AID-2025-001",
    anonymousId: "STU-7X9B2",
    weeklyScore: null, // ✅ No score yet
    trend: [], // ✅ Empty trend
    lastChatRisk: "unknown", // ✅ Unknown risk
    emotionalState: "not assessed", // ✅ Not assessed
    lastActivity: null, // ✅ No activity
    surveyCompletion: 0
  });

  this.students.set(emptyStudent.studentId, emptyStudent);
  
  // Clear all other data for clean start
  this.alerts.clear();
  this.chatLogs.clear();
  this.surveyResponses.clear();
  this.identityRequests.clear();
  
  console.log('✅ Empty database initialized - waiting for first user activity');
}

  // ========== STUDENT METHODS ==========
  async getStudent(studentId) {
    return this.students.get(studentId) || null;
  }

  async updateStudent(studentId, updates) {
    const student = this.students.get(studentId);
    if (student) {
      Object.assign(student, updates);
      student.lastActivity = new Date().toISOString();
      this.students.set(studentId, student);
      console.log(`📝 Updated student ${studentId}:`, updates);
    }
    return student;
  }

  async getAllStudents() {
    return Array.from(this.students.values());
  }

  async createStudent(studentData) {
    const student = new Student(studentData);
    this.students.set(student.studentId, student);
    console.log(`👤 Created new student: ${student.studentId}`);
    return student;
  }

  // ========== CHAT METHODS ==========
  async saveChatLog(chatData) {
    const chatLog = new ChatLog(chatData);
    this.chatLogs.set(chatLog.messageId, chatLog);
    
    // Update student's last activity and risk level
    const student = await this.getStudent(chatData.studentId);
    if (student && chatData.analysis) {
      student.lastActivity = new Date().toISOString();
      student.lastChatRisk = chatData.analysis.risk_level || chatData.riskLevel || 'low';
      student.emotionalState = chatData.analysis.primary_emotion || 'neutral';
    }
    
    return chatLog;
  }

  async getStudentChats(studentId, limit = 50) {
    const chats = Array.from(this.chatLogs.values())
      .filter(chat => chat.studentId === studentId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
    
    return chats;
  }

  async addChatLog(chatData) {
    return this.saveChatLog(chatData);
  }

  async getRecentChats(limit = 20) {
    return Array.from(this.chatLogs.values())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  // ========== ALERT METHODS ==========
  async createAlert(alertData) {
    const alert = new Alert(alertData);
    this.alerts.set(alert.alertId, alert);
    
    console.log(`🚨 Created alert: ${alert.alertId} for student ${alert.studentId} (${alert.riskLevel} risk)`);
    
    // Notify subscribers in real-time
    this.notifyAlertSubscribers(alert);
    
    return alert;
  }

  async getAlert(alertId) {
    return this.alerts.get(alertId) || null;
  }

  async getActiveAlerts() {
    return Array.from(this.alerts.values())
      .filter(alert => alert.status === 'active')
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  async getAlertHistory(limit = 50) {
    const allAlerts = Array.from(this.alerts.values());
    return allAlerts
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  async resolveAlert(alertId, notes) {
    const alert = this.alerts.get(alertId);
    if (alert) {
      alert.status = 'resolved';
      alert.resolutionNotes = notes;
      alert.resolvedAt = new Date().toISOString();
      console.log(`✅ Resolved alert: ${alertId}`);
    }
    return alert;
  }

  async getAlertsByStudent(studentId) {
    return Array.from(this.alerts.values())
      .filter(alert => alert.studentId === studentId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // ========== SURVEY METHODS ==========
  async saveSurveyResponse(responseData) {
    const response = new SurveyResponse(responseData);
    this.surveyResponses.set(response.responseId, response);
    
    // Update student's survey completion count
    const student = await this.getStudent(responseData.studentId);
    if (student) {
      student.surveyCompletion = (student.surveyCompletion || 0) + 1;
      student.lastActivity = new Date().toISOString();
    }
    
    return response;
  }

  async getStudentSurveyResponses(studentId, limit = 10) {
    return Array.from(this.surveyResponses.values())
      .filter(response => response.studentId === studentId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  // ========== IDENTITY REQUEST METHODS ==========
  async createIdentityRequest(requestData) {
    const request = new IdentityRequest(requestData);
    this.identityRequests.set(request.requestId, request);
    
    console.log(`🔍 Identity request created: ${request.requestId} for student ${request.studentId}`);
    
    // Notify subscribers
    this.notifyIdentityRequestSubscribers(request);
    
    return request;
  }

  async getPendingRequests() {
    return Array.from(this.identityRequests.values())
      .filter(req => req.status === 'pending');
  }

  async approveIdentityRequest(requestId, adminId, reason) {
    const request = this.identityRequests.get(requestId);
    if (request) {
      request.status = 'approved';
      request.adminId = adminId;
      request.approvalReason = reason;
      request.approvalTimestamp = new Date().toISOString();
      console.log(`✅ Approved identity request: ${requestId}`);
    }
    return request;
  }

  async rejectRequest(requestId, adminId, reason) {
    const request = this.identityRequests.get(requestId);
    if (request) {
      request.status = 'rejected';
      request.adminId = adminId;
      request.approvalReason = `Rejected: ${reason}`;
      request.approvalTimestamp = new Date().toISOString();
      console.log(`❌ Rejected identity request: ${requestId}`);
    }
    return request;
  }

  async getRequestHistory() {
    return Array.from(this.identityRequests.values())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // ========== ANALYTICS & TRENDS METHODS ==========
  async calculateRiskTrend(studentId) {
    try {
      const student = await this.getStudent(studentId);
      
      if (!student) {
        return { 
          trend: 'unknown', 
          confidence: 0, 
          riskLevel: 'low',
          message: 'Student not found'
        };
      }

      const chats = await this.getStudentChats(studentId);
      const surveys = await this.getStudentSurveyResponses(studentId);
      
      // Extract scores from various data sources
      const recentScores = [
        ...chats.map(chat => {
          const score = chat.analysis?.sentiment_score;
          return score !== undefined ? this.normalizeSentimentToScore(score) : 5;
        }),
        ...surveys.map(survey => survey.emotionalScore || 5),
        ...(student.trend || [])
      ].slice(-10); // Last 10 data points
      
      const trend = this.calculateTrendFromScores(recentScores);
      
      return {
        trend: trend.direction,
        confidence: trend.confidence,
        riskLevel: trend.riskLevel,
        dataPoints: recentScores.length,
        lastScore: recentScores[recentScores.length - 1] || 5,
        trendStrength: Math.abs(trend.difference)
      };
    } catch (error) {
      console.error('Error calculating trend:', error);
      return { 
        trend: 'stable', 
        confidence: 0.5, 
        riskLevel: 'low',
        error: 'Calculation failed'
      };
    }
  }

  async generateTimeline(studentId, limit = 20) {
    try {
      const chats = await this.getStudentChats(studentId, limit);
      const surveys = await this.getStudentSurveyResponses(studentId, Math.floor(limit / 2));
      
      const timeline = [
        ...chats.map(chat => ({
          id: chat.messageId,
          date: chat.timestamp,
          type: 'chat',
          emotion: chat.analysis?.sentiment_score ? this.normalizeSentimentToScore(chat.analysis.sentiment_score) : 5,
          risk: chat.analysis?.risk_level || chat.riskLevel || 'low',
          content: chat.text ? this.truncateText(chat.text, 50) : 'Chat message',
          primaryEmotion: chat.analysis?.primary_emotion || 'neutral',
          confidence: chat.analysis?.confidence || 0.5,
          sender: chat.sender
        })),
        ...surveys.map(survey => ({
          id: survey.responseId,
          date: survey.timestamp,
          type: 'survey',
          emotion: survey.emotionalScore || 5,
          risk: survey.riskAssessment || 'low',
          content: `Survey: ${survey.emotionalScore || 'N/A'}/100`,
          primaryConcerns: survey.aiAnalysis?.primary_concerns || [],
          recommendations: survey.aiAnalysis?.recommended_follow_up || 'No specific recommendations'
        }))
      ].sort((a, b) => new Date(b.date) - new Date(a.date)); // Most recent first
      
      return {
        studentId,
        timeline: timeline.slice(0, limit),
        totalEntries: timeline.length,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating timeline:', error);
      return {
        studentId,
        timeline: [],
        totalEntries: 0,
        error: 'Failed to generate timeline'
      };
    }
  }

  // ========== SUBSCRIPTION METHODS ==========
  subscribeToAlerts(callback) {
    this.alertSubscribers.add(callback);
    console.log(`🔔 New alert subscriber added. Total: ${this.alertSubscribers.size}`);
    
    return () => {
      this.alertSubscribers.delete(callback);
      console.log(`🔕 Alert subscriber removed. Total: ${this.alertSubscribers.size}`);
    };
  }

  subscribeToIdentityRequests(callback) {
    this.identityRequestSubscribers.add(callback);
    return () => this.identityRequestSubscribers.delete(callback);
  }

  notifyAlertSubscribers(alert) {
    console.log(`📢 Notifying ${this.alertSubscribers.size} alert subscribers`);
    this.alertSubscribers.forEach(callback => {
      try {
        callback(alert);
      } catch (error) {
        console.error('Error in alert subscriber callback:', error);
      }
    });
  }

  notifyIdentityRequestSubscribers(request) {
    this.identityRequestSubscribers.forEach(callback => {
      try {
        callback(request);
      } catch (error) {
        console.error('Error in identity request subscriber callback:', error);
      }
    });
  }

  // ========== HELPER METHODS ==========
  calculateTrendFromScores(scores) {
    if (scores.length < 2) {
      return { 
        direction: 'stable', 
        confidence: 0.1, 
        riskLevel: 'low',
        difference: 0
      };
    }
    
    const first = scores[0];
    const last = scores[scores.length - 1];
    const difference = last - first;
    
    let direction = 'stable';
    if (difference < -5) direction = 'declining';
    else if (difference > 5) direction = 'improving';
    else if (difference < -2) direction = 'slightly_declining';
    else if (difference > 2) direction = 'slightly_improving';
    
    let riskLevel = 'low';
    if (last < 30) riskLevel = 'high';
    else if (last < 50) riskLevel = 'moderate';
    else if (last < 70) riskLevel = 'mild';
    
    const confidence = Math.min(0.95, scores.length / 15);
    
    return { 
      direction, 
      confidence, 
      riskLevel, 
      difference,
      startScore: first,
      endScore: last
    };
  }

  normalizeSentimentToScore(sentiment) {
    // Convert -1 to 1 sentiment to 0-100 scale
    return Math.round(((sentiment + 1) / 2) * 100);
  }

  truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  // ========== ALIAS METHODS ==========
  async getStudents() {
    return this.getAllStudents();
  }

  async getAlerts() {
    return this.getActiveAlerts();
  }

  async getChatLogs(studentId) {
    return this.getStudentChats(studentId);
  }

  async getSurveyResponses(studentId) {
    return this.getStudentSurveyResponses(studentId);
  }

  async getStudentData(studentId) {
    return this.getStudent(studentId);
  }

  // ========== SYSTEM METHODS ==========
  async getSystemStats() {
    return {
      totalStudents: this.students.size,
      totalChats: this.chatLogs.size,
      totalAlerts: this.alerts.size,
      activeAlerts: (await this.getActiveAlerts()).length,
      totalSurveys: this.surveyResponses.size,
      totalIdentityRequests: this.identityRequests.size,
      alertSubscribers: this.alertSubscribers.size,
      identityRequestSubscribers: this.identityRequestSubscribers.size,
      lastUpdated: new Date().toISOString()
    };
  }

  async clearAllData() {
    this.students.clear();
    this.chatLogs.clear();
    this.surveyResponses.clear();
    this.alerts.clear();
    this.identityRequests.clear();
    this.alertSubscribers.clear();
    this.identityRequestSubscribers.clear();
    
    console.log('🗑️ All database data cleared');
    this.initMockData(); // Reinitialize with mock data
  }
}

export const databaseService = new DatabaseService();

if (typeof window !== 'undefined') {
  window.databaseService = databaseService;
  window.DatabaseService = DatabaseService;
  
  // Add global helper for testing
  window.testDatabase = async () => {
    console.log('🧪 Testing DatabaseService...');
    const stats = await databaseService.getSystemStats();
    console.log('📊 Database Stats:', stats);
    
    const trend = await databaseService.calculateRiskTrend('AID-2025-001');
    console.log('📈 Trend Analysis:', trend);
    
    const timeline = await databaseService.generateTimeline('AID-2025-001');
    console.log('📅 Timeline:', timeline);
    
    return { stats, trend, timeline };
  };
}