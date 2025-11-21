import { databaseService } from '../services/databaseService.js';
import { AlertService } from '../services/alertService.js';


export class Student {
  constructor(data) {
    this.studentId = data.studentId || `STU_${Date.now()}`;
    this.anonymousId = data.anonymousId || `ANON_${Math.random().toString(36).substr(2, 9)}`;
    this.weeklyScore = data.weeklyScore || 50;
    this.trend = data.trend || [50, 52, 48, 55, 50];
    this.lastChatRisk = data.lastChatRisk || 'low';
    this.emotionalState = data.emotionalState || 'neutral';
    this.lastActivity = data.lastActivity || new Date().toISOString();
    this.surveyCompletion = data.surveyCompletion || 0;
    this.riskHistory = data.riskHistory || ['low'];
  }
}

export const studentAPI = {
  getAllStudents: async () => {
    const students = await databaseService.getAllStudents();
    return students.map(student => ({
      studentId: student.studentId,
      anonymousId: student.anonymousId,
      weeklyScore: student.weeklyScore,
      trend: student.trend,
      lastChatRisk: student.lastChatRisk,
      emotionalState: student.emotionalState,
      lastActivity: student.lastActivity,
      surveyCompletion: student.surveyCompletion
    }));
  },

  getStudentTimeline: async (studentId) => {
    const student = await databaseService.getStudent(studentId);
    const chatLogs = await databaseService.getStudentChats(studentId);
    
    return {
      studentInfo: {
        studentId: student.studentId,
        anonymousId: student.anonymousId,
        weeklyScore: student.weeklyScore,
        trend: student.trend,
        riskHistory: student.riskHistory
      },
      chatHistory: chatLogs.slice(0, 10), 
      activityTimeline: this.generateTimeline(student, chatLogs)
    };
  },

  updateStudentScore: async (studentId, newScore, source) => {
    const student = await databaseService.getStudent(studentId);
    if (student) {
      const updatedTrend = [...student.trend.slice(1), newScore];
      
      await databaseService.updateStudent(studentId, {
        weeklyScore: newScore,
        trend: updatedTrend,
        lastActivity: new Date().toISOString()
      });

      if (this.isSignificantDrop(student.trend, newScore)) {
        await AlertService.handleHighRiskDetection(studentId, {
          risk_level: 'moderate',
          escalation_reason: `Significant emotional score drop detected (${source})`
        }, { trigger: 'score_drop' });
      }

      return { success: true, newTrend: updatedTrend };
    }
    return { success: false };
  },

  generateTimeline: (student, chatLogs) => {
    const timeline = [];
    

    if (student.surveyCompletion > 0) {
      timeline.push({
        type: 'survey',
        timestamp: student.lastActivity,
        score: student.weeklyScore,
        description: 'Completed emotional survey'
      });
    }

    chatLogs.forEach(chat => {
      if (chat.riskLevel && chat.riskLevel !== 'low') {
        timeline.push({
          type: 'chat_risk',
          timestamp: chat.timestamp,
          riskLevel: chat.riskLevel,
          message: chat.text.substring(0, 50) + '...',
          description: `${chat.riskLevel} risk detected in chat`
        });
      }
    });

    return timeline.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  isSignificantDrop: (oldTrend, newScore) => {
    if (oldTrend.length < 2) return false;
    const previousAvg = oldTrend.reduce((a, b) => a + b, 0) / oldTrend.length;
    return (previousAvg - newScore) > 15; 
  }
};