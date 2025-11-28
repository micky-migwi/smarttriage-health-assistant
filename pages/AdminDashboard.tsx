import React from 'react';
import { Card, Button } from '../components/UI';

export default function AdminDashboard({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold dark:text-white">System Administration</h1>
        <Button variant="secondary" onClick={onBack}>Logout</Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
         <Card>
            <div className="text-slate-500 text-sm mb-1">Total Patients Today</div>
            <div className="text-3xl font-bold dark:text-white">142</div>
         </Card>
         <Card>
            <div className="text-slate-500 text-sm mb-1">Avg Wait Time</div>
            <div className="text-3xl font-bold dark:text-white">18m</div>
         </Card>
         <Card>
            <div className="text-slate-500 text-sm mb-1">AI Accuracy</div>
            <div className="text-3xl font-bold text-green-600">94%</div>
         </Card>
         <Card>
            <div className="text-slate-500 text-sm mb-1">Active Staff</div>
            <div className="text-3xl font-bold dark:text-white">8</div>
         </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
           <h3 className="text-xl font-bold mb-4 dark:text-white">Triage Rules Engine</h3>
           <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                 <div>
                    <div className="font-semibold dark:text-white">Chest Pain + SOB</div>
                    <div className="text-xs text-red-500">EMERGENCY</div>
                 </div>
                 <Button variant="secondary" className="text-xs py-1 px-2">Edit</Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                 <div>
                    <div className="font-semibold dark:text-white">High Fever (>39°C)</div>
                    <div className="text-xs text-orange-500">URGENT</div>
                 </div>
                 <Button variant="secondary" className="text-xs py-1 px-2">Edit</Button>
              </div>
           </div>
           <Button className="w-full mt-4" variant="outline">Add New Rule</Button>
        </Card>

        <Card>
           <h3 className="text-xl font-bold mb-4 dark:text-white">Departments</h3>
           <div className="space-y-2">
              {['General', 'Emergency', 'Pediatrics', 'Maternity', 'Orthopedics'].map(d => (
                 <div key={d} className="flex items-center justify-between p-2 border-b dark:border-slate-700 last:border-0">
                    <span className="dark:text-slate-200">{d}</span>
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                 </div>
              ))}
           </div>
        </Card>
      </div>
    </div>
  );
}