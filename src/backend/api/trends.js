import { databaseService } from '../services/databaseService.js';

export const trendsAPI = {
  getStudentTrend: async (studentId) => {
    const student = await databaseService.getStudent(studentId);
    if (!student) return null;

    const chatLogs = await databaseService.getStudentChats(studentId);
    
    return {
      emotionalScores: student.trend,
      riskTrend: this.calculateRiskTrend(chatLogs),
      predictions: this.predictFutureTrend(student.trend),
      insights: this.generateTrendInsights(student, chatLogs)
    };
  },

  calculateRiskTrend: (chatLogs) => {
    const riskMap = { 'low': 0, 'mild': 1, 'moderate': 2, 'high': 3, 'critical': 4 };
    
    return chatLogs
      .filter(chat => chat.riskLevel)
      .map(chat => ({
        timestamp: chat.timestamp,
        riskLevel: chat.riskLevel,
        riskScore: riskMap[chat.riskLevel] || 0,
        trigger: chat.text.substring(0, 30) + '...'
      }))
      .slice(-20); 
  },

  predictFutureTrend: (scores) => {
    if (scores.length < 3) return [];

    const lastScores = scores.slice(-3);
    const avg = lastScores.reduce((a, b) => a + b, 0) / lastScores.length;
    const trend = lastScores[2] - lastScores[0];

    const predictions = [];
    for (let i = 1; i <= 3; i++) {
      predictions.push(Math.max(0, Math.min(100, Math.round(Number(avg) + (Number(trend) * i * 0.3)))));
    }

    return predictions;
  },

  generateTrendInsights: (student, chatLogs) => {
    const insights = [];
    const recentScores = student.trend.slice(-5);

    if (recentScores.length >= 2) {
      const trend = recentScores[recentScores.length - 1] - recentScores[0];
      if (trend > 10) {
        insights.push('📈 Emotional well-being showing significant improvement');
      } else if (trend < -10) {
        insights.push('📉 Emotional well-being showing decline - monitor closely');
      }
    }

    const highRiskChats = chatLogs.filter(chat => 
      chat.riskLevel === 'high' || chat.riskLevel === 'critical'
    ).slice(-5);

    if (highRiskChats.length >= 2) {
      insights.push('🚨 Multiple high-risk conversations detected recently');
    }

    if (student.surveyCompletion > 5) {
      insights.push('✅ Good engagement with weekly check-ins');
    }

    return insights.length > 0 ? insights : ['📊 Stable emotional patterns observed'];
  }
};