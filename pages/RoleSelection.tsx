import React from 'react';
import { Card, Button } from '../components/UI';
import { UserRole } from '../types';

export default function RoleSelection({ onSelect }: { onSelect: (role: UserRole) => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
      <div className="max-w-4xl w-full grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Smart<span className="text-primary-600">Triage</span><br/>
            Health Assistant
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            AI-powered offline-first triage system for rural clinics. 
            Streamlining patient flow and prioritizing care where it matters most.
          </p>
          <div className="flex gap-4">
             <div className="flex items-center gap-2 text-sm text-slate-500">
                <span className="w-3 h-3 rounded-full bg-green-500"></span> Online
             </div>
             <div className="flex items-center gap-2 text-sm text-slate-500">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span> Gemini 2.5 Active
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <Card className="cursor-pointer hover:border-primary-500 transition-colors group" onClick={() => onSelect(UserRole.PATIENT)}>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-primary-600">Patient Check-In</h3>
            <p className="text-slate-500 mt-2">Self-service kiosk for symptom entry.</p>
          </Card>

          <Card className="cursor-pointer hover:border-primary-500 transition-colors group" onClick={() => onSelect(UserRole.NURSE)}>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-primary-600">Nurse Dashboard</h3>
            <p className="text-slate-500 mt-2">Triage queue management and vitals.</p>
          </Card>

          <Card className="cursor-pointer hover:border-primary-500 transition-colors group" onClick={() => onSelect(UserRole.DOCTOR)}>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-primary-600">Doctor View</h3>
            <p className="text-slate-500 mt-2">Patient history and treatment.</p>
          </Card>
          
          <Card className="cursor-pointer hover:border-primary-500 transition-colors group" onClick={() => onSelect(UserRole.ADMIN)}>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-primary-600">Admin</h3>
            <p className="text-slate-500 mt-2">System configuration and logs.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}