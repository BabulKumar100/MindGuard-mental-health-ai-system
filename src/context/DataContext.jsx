import React, { createContext, useContext, useState } from 'react';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  // 🚨 START WITH EMPTY/NEUTRAL STUDENT DATA
  const [students, setStudents] = useState([
    {
      studentId: "AID-2025-001",
      anonymousId: "STU-7X9B2",
      weeklyScore: null, // ✅ Start as null (was 56)
      trend: [], // ✅ Empty array (was [60, 58, 56])
      lastChatRisk: "unknown", // ✅ Unknown risk (was "moderate")
      emotionalState: "not assessed", // ✅ Not assessed yet (was "stressed")
      lastActivity: null, // ✅ No activity yet
      surveyCompletion: 0
    }
  ]);

  const [alerts, setAlerts] = useState([]);
  const [identityRequests, setIdentityRequests] = useState([]);

  return (
    <DataContext.Provider value={{
      students, setStudents,
      alerts, setAlerts,
      identityRequests, setIdentityRequests
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);