import { useState, useEffect } from 'react';
import { studentAPI } from '../backend/api/students.js';

export const useStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const studentData = await studentAPI.getAllStudents();
      setStudents(studentData);
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStudentTimeline = async (studentId) => {
    try {
      return await studentAPI.getStudentTimeline(studentId);
    } catch (error) {
      console.error('Error loading student timeline:', error);
      return null;
    }
  };

  const updateStudentScore = async (studentId, newScore, source) => {
    try {
      const result = await studentAPI.updateStudentScore(studentId, newScore, source);
      if (result.success) {
        setStudents(prev => prev.map(student => 
          student.studentId === studentId 
            ? { ...student, weeklyScore: newScore, trend: result.newTrend }
            : student
        ));
      }
      return result;
    } catch (error) {
      console.error('Error updating student score:', error);
      return { success: false };
    }
  };

  return {
    students,
    loading,
    getStudentTimeline,
    updateStudentScore,
    refreshStudents: loadStudents
  };
};