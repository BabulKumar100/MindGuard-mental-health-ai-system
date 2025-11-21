import { useState, useEffect } from 'react';
import { alertAPI } from '../backend/api/alerts.js';

export const useAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
    
    
    const unsubscribe = alertAPI.subscribeToAlerts((newAlert) => {
      setAlerts(prev => [newAlert, ...prev]);
    });

    return unsubscribe;
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const activeAlerts = await alertAPI.getActiveAlerts();
      setAlerts(activeAlerts);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (alertId, resolutionNotes) => {
    try {
      await alertAPI.resolveAlert(alertId, {
        notes: resolutionNotes,
        resolvedBy: 'counselor' 
      });
      setAlerts(prev => prev.filter(alert => alert.alertId !== alertId));
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  return {
    alerts,
    loading,
    resolveAlert,
    refreshAlerts: loadAlerts
  };
};