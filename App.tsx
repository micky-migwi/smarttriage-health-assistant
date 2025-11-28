import React, { useState, useEffect } from 'react';
import RoleSelection from './pages/RoleSelection';
import PatientCheckIn from './pages/PatientCheckIn';
import NurseDashboard from './pages/NurseDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { UserRole } from './types';
import { v4 as uuidv4 } from 'uuid';

export default function App() {
  // Simple state router for demo stability
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const renderView = () => {
    switch (currentRole) {
      case UserRole.PATIENT:
        return <PatientCheckIn onBack={() => setCurrentRole(null)} />;
      case UserRole.NURSE:
        return <NurseDashboard onBack={() => setCurrentRole(null)} />;
      case UserRole.DOCTOR:
        return <DoctorDashboard onBack={() => setCurrentRole(null)} />;
      case UserRole.ADMIN:
        return <AdminDashboard onBack={() => setCurrentRole(null)} />;
      default:
        return <RoleSelection onSelect={setCurrentRole} />;
    }
  };

  return (
    <div className="antialiased text-slate-900 dark:text-slate-100 min-h-screen">
      {/* Absolute toggle for dark mode everywhere */}
      <button 
        onClick={() => setDarkMode(!darkMode)}
        className="fixed top-4 right-4 z-50 p-2 rounded-full bg-white/10 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-lg text-slate-800 dark:text-white"
        title="Toggle Theme"
      >
        {darkMode ? '☀️' : '🌙'}
      </button>

      {renderView()}
    </div>
  );
}