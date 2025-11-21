import { useState, useEffect, useCallback } from 'react';
import { trendsAPI } from '../backend/api/trends.js';

export const useTrends = (studentId) => {
  const [trendData, setTrendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  const loadTrendData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await trendsAPI.getStudentTrend(studentId);
      setTrendData(data);
    } catch (err) {
      setError(err.message);
      console.error('Error loading trend data:', err);
    } finally {
      setLoading(false);
    }
  }, [studentId]); 

  useEffect(() => {
    if (studentId) {
      loadTrendData();
    }
  }, [studentId, loadTrendData]); 

  return {
    trendData,
    loading,
    error,
    refreshTrends: loadTrendData
  };
};