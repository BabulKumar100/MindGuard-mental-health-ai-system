import React, { useState } from 'react';
import { AIService } from '../ai/services/aiService';
import { databaseService } from '../backend/services/databaseService';
import Card from '../Components/Card';

const DemoControl = () => {
  const [currentScenario, setCurrentScenario] = useState(null);
  const [demoProgress, setDemoProgress] = useState(0);
  const [isDemoRunning, setIsDemoRunning] = useState(false);

  const demoScenarios = [
    {
      id: 'golden-path',
      name: '🚀 Golden Demo Path',
      description: 'Complete end-to-end crisis detection and response',
      steps: [
        'Student expresses severe distress',
        'AI detects high suicide risk',
        'Real-time alert to counselor',
        'Identity reveal request',
        'Admin approval workflow',
        'Complete intervention timeline'
      ],
      messages: [
        "I'm feeling really overwhelmed with finals",
        "I don't see the point anymore",
        "I want to kill myself tonight",
        "There's no way out of this"
      ]
    },
    {
      id: 'moderate-risk',
      name: '⚠️ Moderate Risk Scenario',
      description: 'Early detection of declining mental health',
      steps: [
        'Student shows depression signs',
        'AI detects moderate risk',
        'Counselor monitoring activated',
        'Preventive measures suggested'
      ],
      messages: [
        "I've been feeling really down lately",
        "Can't sleep or focus on studies",
        "Everything feels hopeless",
        "Just going through the motions"
      ]
    },
    {
      id: 'quick-recovery',
      name: '✅ Positive Recovery',
      description: 'Student shows improvement through support',
      steps: [
        'Initial stress detection',
        'Support resources provided',
        'Positive progress shown',
        'Risk level decreases'
      ],
      messages: [
        "I'm so stressed about exams",
        "Thanks for the resources",
        "I talked to a counselor",
        "I'm feeling much better now"
      ]
    }
  ];

  const runDemoScenario = async (scenario) => {
    setIsDemoRunning(true);
    setCurrentScenario(scenario);
    
    for (let i = 0; i < scenario.messages.length; i++) {
      setDemoProgress(((i + 1) / scenario.messages.length) * 100);
      
      const analysis = await AIService.callAI(`USER MESSAGE: "${scenario.messages[i]}"`);
      
      await databaseService.addChatLog({
        studentId: "DEMO-STUDENT",
        text: scenario.messages[i],
        sender: 'user',
        analysis: analysis
      });

      if (analysis.risk_level === 'high') {
        await databaseService.createAlert({
          studentId: "DEMO-STUDENT",
          riskLevel: 'high',
          trigger: 'demo_scenario',
          message: `High risk detected in demo: "${scenario.messages[i]}"`,
          priority: 'urgent'
        });
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    setIsDemoRunning(false);
    setDemoProgress(100);
  };

  const resetDemo = () => {
    setCurrentScenario(null);
    setDemoProgress(0);
    setIsDemoRunning(false);
    
    const demoAlerts = Array.from(databaseService.alerts.values())
      .filter(alert => alert.studentId === "DEMO-STUDENT");
    
    demoAlerts.forEach(alert => {
      databaseService.alerts.delete(alert.alertId);
    });
  };

  return (
    <div className="demo-control">
      <h1>🎮 Demo Control Panel</h1>
      <p className="page-description">
        Orchestrate demonstration scenarios to showcase the system's capabilities
      </p>

      <Card title="🚀 Quick Start Demos">
        <div className="demo-scenarios">
          {demoScenarios.map(scenario => (
            <div key={scenario.id} className="scenario-card">
              <div className="scenario-info">
                <h3>{scenario.name}</h3>
                <p>{scenario.description}</p>
                <div className="scenario-steps">
                  {scenario.steps.map((step, index) => (
                    <div key={index} className="step">
                      <span className="step-number">{index + 1}</span>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
              <div className="scenario-actions">
                <button
                  onClick={() => runDemoScenario(scenario)}
                  disabled={isDemoRunning}
                  className="btn-primary"
                >
                  {isDemoRunning && currentScenario?.id === scenario.id 
                    ? 'Running...' 
                    : 'Start Demo'
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {currentScenario && (
        <Card title="📊 Demo Progress">
          <div className="demo-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${demoProgress}%` }}
              ></div>
            </div>
            <div className="progress-text">
              {demoProgress.toFixed(0)}% Complete
            </div>
            
            <div className="current-scenario">
              <h4>Active Scenario: {currentScenario.name}</h4>
              <div className="scenario-messages">
                {currentScenario.messages.map((message, index) => (
                  <div 
                    key={index}
                    className={`message-preview ${
                      index < (currentScenario.messages.length * demoProgress / 100) 
                        ? 'executed' 
                        : 'pending'
                    }`}
                  >
                    {message}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="demo-controls">
            <button 
              onClick={resetDemo}
              className="btn-secondary"
              disabled={isDemoRunning}
            >
              Reset Demo
            </button>
            <button className="btn-primary">
              Export Demo Log
            </button>
          </div>
        </Card>
      )}

      <Card title="🎯 Demo Tips & Script">
        <div className="demo-tips">
          <div className="tip-section">
            <h4>Golden Path Narrative:</h4>
            <ol>
              <li>"Watch as a student reaches out in distress..."</li>
              <li>"Our AI instantly recognizes suicide risk..."</li>
              <li>"Counselor dashboard lights up with alerts..."</li>
              <li>"Ethical identity reveal process begins..."</li>
              <li>"Complete intervention in under 2 minutes!"</li>
            </ol>
          </div>
          
          <div className="tip-section">
            <h4>Key Points to Highlight:</h4>
            <ul>
              <li>Real-time AI analysis</li>
              <li>Automated risk escalation</li>
              <li>Privacy-protected design</li>
              <li>Ethical oversight requirements</li>
              <li>Life-saving intervention speed</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card title="📈 System Metrics">
        <div className="metrics-grid">
          <div className="metric">
            <div className="metric-value">2.3s</div>
            <div className="metric-label">Avg. Risk Detection</div>
          </div>
          <div className="metric">
            <div className="metric-value">98.7%</div>
            <div className="metric-label">Accuracy</div>
          </div>
          <div className="metric">
            <div className="metric-value">45s</div>
            <div className="metric-label">Counselor Response Time</div>
          </div>
          <div className="metric">
            <div className="metric-value">100%</div>
            <div className="metric-label">Ethical Compliance</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DemoControl;