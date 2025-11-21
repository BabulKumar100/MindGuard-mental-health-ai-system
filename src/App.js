import React from 'react';
import { DataProvider } from './context/DataContext';
import StudentDashboard from './pages/StudentDashboard';
import ChatPage from './pages/ChatPage';
import WeeklySurvey from './pages/WeeklySurvey';
import TrendGraph from './pages/TrendGraph';
import CounselorDashboard from './pages/CounselorDashboard';
import HighRiskPanel from './pages/HighRiskPanel';
import TimelineView from './pages/TimelineView';
import AdminAlerts from './pages/AdminAlerts';
import RevealRequests from './pages/RevealRequests';
import ApprovalWorkflow from './pages/ApprovalWorkflow';
import './App.css';
import './styles/Chat.css';
import './styles/Dashboard.css';
import './styles/Survey.css';
import './styles/Admin.css';
import './styles/Charts.css';
import './styles/Emergency.css';



console.log('🔧 INITIALIZING DAY 3 APIS...');

const initializeAPIs = () => {
  if (!window.alertAPI) {
    window.alertAPI = {
      getActiveAlerts: async () => {
        return await window.databaseService.getActiveAlerts();
      },
      getAlertHistory: async (limit = 50) => {
        return await window.databaseService.getAlertHistory(limit);
      },
      createAlert: async (alertData) => {
        return await window.databaseService.createAlert(alertData);
      },
      resolveAlert: async (alertId, resolutionData) => {
        return await window.databaseService.resolveAlert(alertId, resolutionData.notes);
      },
      subscribeToAlerts: (callback) => {
        return window.databaseService.subscribeToAlerts(callback);
      }
    };
    console.log('✅ alertAPI created');
  }

  if (!window.identityRequestAPI) {
    window.identityRequestAPI = {
      createRequest: async (requestData) => {
        return await window.databaseService.createIdentityRequest(requestData);
      },
      getPendingRequests: async () => {
        return await window.databaseService.getPendingRequests();
      },
      approveRequest: async (requestId, approvalData) => {
        return await window.databaseService.approveIdentityRequest(
          requestId, 
          approvalData.adminId, 
          approvalData.reason
        );
      },
      rejectRequest: async (requestId, adminId, reason) => {
        return await window.databaseService.rejectRequest(requestId, adminId, reason);
      },
      getRequestHistory: async () => {
        return await window.databaseService.getRequestHistory();
      }
    };
    console.log('✅ identityRequestAPI created');
  }

  if (!window.trendsAPI) {
    window.trendsAPI = {
      getStudentTrend: async (studentId) => {
        try {
          const student = await window.databaseService.getStudent(studentId);
          if (!student) {
            console.warn(`Student ${studentId} not found`);
            return null;
          }

          const chatLogs = await window.databaseService.getStudentChats(studentId);
          
          const riskMap = { 'low': 0, 'mild': 1, 'moderate': 2, 'high': 3, 'critical': 4 };
          const riskTrend = chatLogs
            .filter(chat => chat.riskLevel)
            .map(chat => ({
              timestamp: chat.timestamp,
              riskLevel: chat.riskLevel,
              riskScore: riskMap[chat.riskLevel] || 0,
              trigger: chat.text?.substring(0, 30) + '...' || 'No text'
            }))
            .slice(-20);

          const predictFutureTrend = (scores) => {
            if (!scores || scores.length < 3) return [];
            const lastScores = scores.slice(-3);
            const avg = lastScores.reduce((a, b) => a + b, 0) / lastScores.length;
            const trend = lastScores[2] - lastScores[0];
            const predictions = [];
            for (let i = 1; i <= 3; i++) {
              predictions.push(Math.max(0, Math.min(100, Math.round(avg + (trend * i * 0.3)))));
            }
            return predictions;
          };

          const generateTrendInsights = (student, chats) => {
            const insights = [];
            const recentScores = student.trend?.slice(-5) || [];
            
            if (recentScores.length >= 2) {
              const trend = recentScores[recentScores.length - 1] - recentScores[0];
              if (trend > 10) insights.push('📈 Emotional well-being showing improvement');
              else if (trend < -10) insights.push('📉 Emotional well-being showing decline');
            }
            
            const highRiskChats = chats.filter(chat => 
              ['high', 'critical'].includes(chat.riskLevel)
            ).slice(-5);
            
            if (highRiskChats.length >= 2) insights.push('🚨 Multiple high-risk conversations');
            if (student.surveyCompletion > 5) insights.push('✅ Good engagement with check-ins');
            
            return insights.length > 0 ? insights : ['📊 Stable emotional patterns'];
          };

          return {
            emotionalScores: student.trend || [],
            riskTrend: riskTrend,
            predictions: predictFutureTrend(student.trend || []),
            insights: generateTrendInsights(student, chatLogs)
          };
        } catch (error) {
          console.error('Error in trendsAPI:', error);
          return {
            emotionalScores: [],
            riskTrend: [],
            predictions: [],
            insights: ['Error loading trend data']
          };
        }
      }
    };
    console.log('✅ trendsAPI created');
  }
};

const initializeDay3 = () => {
  if (typeof window.databaseService !== 'undefined' && window.databaseService.initMockData) {
    initializeAPIs();
    console.log('🎉 DAY 3 APIS READY!');
    
    setTimeout(() => {
      console.log('🔍 QUICK API TEST:');
      console.log('databaseService:', typeof window.databaseService);
      console.log('alertAPI:', typeof window.alertAPI);
      console.log('identityRequestAPI:', typeof window.identityRequestAPI);
      console.log('trendsAPI:', typeof window.trendsAPI);
      
      console.log('👥 Students count:', window.databaseService.students.size);
      console.log('🚨 Alerts count:', window.databaseService.alerts.size);
    }, 100);
  } else {
    console.log('⏳ Waiting for databaseService...');

    setTimeout(initializeDay3, 500);
  }
};


setTimeout(() => {
  console.log('🚀 Starting Day 3 API initialization...');
  initializeDay3();
}, 1000);

function App() {
  const [currentPage, setCurrentPage] = React.useState('dashboard');
  const [userRole, setUserRole] = React.useState('student'); // student, counselor, admin

  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard': return <StudentDashboard />;
      case 'chat': return <ChatPage />;
      case 'survey': return <WeeklySurvey />;
      case 'trend': return <TrendGraph />;
      case 'counselor': return <CounselorDashboard />;
      case 'highrisk': return <HighRiskPanel />;
      case 'timeline': return <TimelineView />;
      case 'admin-alerts': return <AdminAlerts />;
      case 'reveal-requests': return <RevealRequests />;
      case 'approval-workflow': return <ApprovalWorkflow />;
      default: return <StudentDashboard />;
    }
  };

  const handleRoleChange = (newRole) => {
    setUserRole(newRole);

    switch(newRole) {
      case 'student': setCurrentPage('dashboard'); break;
      case 'counselor': setCurrentPage('counselor'); break;
      case 'admin': setCurrentPage('admin-alerts'); break;
      default: setCurrentPage('dashboard');
    }
  };

  return (
    <DataProvider>
      <div className="App">
        <nav className="nav">
          <div className="role-selector">
            <button 
              onClick={() => handleRoleChange('student')}
              className={userRole === 'student' ? 'active' : ''}
            >
              Student
            </button>
            <button 
              onClick={() => handleRoleChange('counselor')}
              className={userRole === 'counselor' ? 'active' : ''}
            >
              Counselor
            </button>
            <button 
              onClick={() => handleRoleChange('admin')}
              className={userRole === 'admin' ? 'active' : ''}
            >
              Admin
            </button>
          </div>
          
          {userRole === 'student' && (
            <div className="page-nav">
              <button 
                onClick={() => setCurrentPage('dashboard')}
                className={currentPage === 'dashboard' ? 'active' : ''}
              >
                📊 Dashboard
              </button>
              <button 
                onClick={() => setCurrentPage('chat')}
                className={currentPage === 'chat' ? 'active' : ''}
              >
                💬 AI Chat
              </button>
              <button 
                onClick={() => setCurrentPage('survey')}
                className={currentPage === 'survey' ? 'active' : ''}
              >
                📝 Weekly Survey
              </button>
              <button 
                onClick={() => setCurrentPage('trend')}
                className={currentPage === 'trend' ? 'active' : ''}
              >
                📈 Trend Graph
              </button>
            </div>
          )}
          

          {userRole === 'counselor' && (
            <div className="page-nav">
              <button 
                onClick={() => setCurrentPage('counselor')}
                className={currentPage === 'counselor' ? 'active' : ''}
              >
                👨‍⚕️ Triage Dashboard
              </button>
              <button 
                onClick={() => setCurrentPage('highrisk')}
                className={currentPage === 'highrisk' ? 'active' : ''}
              >
                🚨 High-Risk Alerts
              </button>
              <button 
                onClick={() => setCurrentPage('timeline')}
                className={currentPage === 'timeline' ? 'active' : ''}
              >
                📅 Emotional Timeline
              </button>
            </div>
          )}
          
          {userRole === 'admin' && (
            <div className="page-nav">
              <button 
                onClick={() => setCurrentPage('admin-alerts')}
                className={currentPage === 'admin-alerts' ? 'active' : ''}
              >
                📋 Alert Log
              </button>
              <button 
                onClick={() => setCurrentPage('reveal-requests')}
                className={currentPage === 'reveal-requests' ? 'active' : ''}
              >
                🔍 Identity Requests
              </button>
              <button 
                onClick={() => setCurrentPage('approval-workflow')}
                className={currentPage === 'approval-workflow' ? 'active' : ''}
              >
                ⚖️ Approval Workflow
              </button>
            </div>
          )}
        </nav>
        
        {renderPage()}
      </div>
    </DataProvider>
  );
}

export default App;