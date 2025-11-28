
import React, { useEffect, useState } from 'react';
import { Card, Button, Badge } from '../components/UI';
import { dbService } from '../services/db';
import { Patient, UrgencyLevel } from '../types';

export default function NurseDashboard({ onBack }: { onBack: () => void }) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [nurseNotes, setNurseNotes] = useState('');

  const fetchPatients = async () => {
    const list = await dbService.getPatients();
    setPatients(list.filter(p => p.status !== 'Completed'));
  };

  useEffect(() => {
    fetchPatients();
    const interval = setInterval(fetchPatients, 5000); // Polling for demo
    return () => clearInterval(interval);
  }, []);

  // Update local notes state when patient changes
  useEffect(() => {
    if (selectedPatient) {
      setNurseNotes(selectedPatient.nurseNotes || '');
    } else {
      setNurseNotes('');
    }
  }, [selectedPatient?.id]);

  const updateStatus = async (p: Patient, status: Patient['status']) => {
    // Save notes along with status update
    const updated = { ...p, status, nurseNotes, lastUpdated: Date.now() };
    await dbService.updatePatient(updated);
    fetchPatients();
    if (selectedPatient?.id === p.id) setSelectedPatient(updated);
  };

  const overrideUrgency = async (p: Patient, urgency: UrgencyLevel) => {
    // Save notes along with urgency override
    const updated = { ...p, urgency, nurseNotes, lastUpdated: Date.now() };
    await dbService.updatePatient(updated);
    fetchPatients();
    if (selectedPatient?.id === p.id) setSelectedPatient(updated);
  };
  
  const saveNotesOnly = async () => {
    if (!selectedPatient) return;
    const updated = { ...selectedPatient, nurseNotes, lastUpdated: Date.now() };
    await dbService.updatePatient(updated);
    fetchPatients();
    setSelectedPatient(updated);
    alert('Notes saved successfully');
  };

  const counts = {
    emergency: patients.filter(p => p.urgency === UrgencyLevel.EMERGENCY).length,
    urgent: patients.filter(p => p.urgency === UrgencyLevel.URGENT).length,
    normal: patients.filter(p => p.urgency === UrgencyLevel.NORMAL).length,
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-4 flex flex-col md:flex-row gap-4 h-screen overflow-hidden">
      {/* Sidebar / List */}
      <div className="w-full md:w-1/3 flex flex-col gap-4 h-full">
        <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold dark:text-white">Triage Queue</h2>
            <button onClick={onBack} className="text-sm text-slate-500">Exit</button>
        </div>
        
        <div className="grid grid-cols-3 gap-2 mb-2">
          <div className="bg-red-100 dark:bg-red-900/40 p-3 rounded-lg text-center">
             <div className="text-2xl font-bold text-red-700 dark:text-red-400">{counts.emergency}</div>
             <div className="text-xs text-red-600 dark:text-red-300">Emergency</div>
          </div>
          <div className="bg-orange-100 dark:bg-orange-900/40 p-3 rounded-lg text-center">
             <div className="text-2xl font-bold text-orange-700 dark:text-orange-400">{counts.urgent}</div>
             <div className="text-xs text-orange-600 dark:text-orange-300">Urgent</div>
          </div>
          <div className="bg-green-100 dark:bg-green-900/40 p-3 rounded-lg text-center">
             <div className="text-2xl font-bold text-green-700 dark:text-green-400">{counts.normal}</div>
             <div className="text-xs text-green-600 dark:text-green-300">Normal</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {patients.map(p => (
            <div 
              key={p.id}
              onClick={() => setSelectedPatient(p)}
              className={`p-4 rounded-lg border cursor-pointer transition-all ${
                selectedPatient?.id === p.id 
                ? 'bg-white dark:bg-slate-800 border-primary-500 ring-1 ring-primary-500' 
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-primary-300'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-bold text-slate-900 dark:text-white">#{p.queueNumber} - {p.name}</span>
                <Badge level={p.urgency} />
              </div>
              <div className="text-sm text-slate-500 truncate">{p.symptoms.join(', ')}</div>
              <div className="text-xs text-slate-400 mt-2 flex justify-between">
                 <span>{p.gender}, {p.age}y</span>
                 <span>{new Date(p.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Detail View */}
      <div className="flex-1 h-full overflow-y-auto">
        {selectedPatient ? (
          <Card className="h-full flex flex-col">
            <div className="border-b dark:border-slate-700 pb-4 mb-4 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold dark:text-white">{selectedPatient.name}</h2>
                <div className="text-slate-500 mt-1">
                  Age: {selectedPatient.age} • Gender: {selectedPatient.gender} • Dept: {selectedPatient.department}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-400">Status</div>
                <div className="font-semibold dark:text-white">{selectedPatient.status}</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
               <div className="space-y-4">
                 <div>
                   <h3 className="font-semibold text-slate-900 dark:text-slate-200 mb-2">Symptoms & Pain</h3>
                   <div className="flex flex-wrap gap-2 mb-2">
                     {selectedPatient.symptoms.map(s => (
                       <span key={s} className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-sm dark:text-slate-300">{s}</span>
                     ))}
                   </div>
                   <div className="text-sm text-slate-600 dark:text-slate-400">
                     <span className="font-medium">Medical History:</span> {selectedPatient.history || 'None'}
                   </div>
                   <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                     <span className="font-medium">Pain Level:</span> {selectedPatient.painLevel}/10
                   </div>
                 </div>

                 <div>
                   <h3 className="font-semibold text-slate-900 dark:text-slate-200 mb-2">Vitals</h3>
                   <div className="grid grid-cols-3 gap-2 text-sm">
                      <div className="bg-slate-50 dark:bg-slate-900 p-2 rounded">
                        <div className="text-slate-500 text-xs">Temp</div>
                        <div className="font-medium dark:text-white">{selectedPatient.vitals.temperature || '--'}°C</div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-900 p-2 rounded">
                        <div className="text-slate-500 text-xs">BP</div>
                        <div className="font-medium dark:text-white">{selectedPatient.vitals.bloodPressureSys || '--'}/{selectedPatient.vitals.bloodPressureDia || '--'}</div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-900 p-2 rounded">
                        <div className="text-slate-500 text-xs">HR</div>
                        <div className="font-medium dark:text-white">{selectedPatient.vitals.heartRate || '--'}</div>
                      </div>
                   </div>
                 </div>
                 
                 <div className="col-span-2">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-200 mb-2">Nurse Notes</h3>
                    <div className="flex gap-2">
                        <textarea 
                            className="w-full p-2 border rounded-md text-sm bg-white dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                            rows={3}
                            placeholder="Add observations or notes..."
                            value={nurseNotes}
                            onChange={(e) => setNurseNotes(e.target.value)}
                        />
                        <Button variant="secondary" className="h-auto" onClick={saveNotesOnly}>Save</Button>
                    </div>
                 </div>
               </div>

               <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800 h-fit">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
                    AI Insights (Confidence: {Math.round(selectedPatient.aiConfidence * 100)}%)
                  </h3>
                  <div className="space-y-2">
                    <div className="text-sm text-blue-800 dark:text-blue-200">
                      <span className="font-medium">Recommended:</span> {selectedPatient.department}
                    </div>
                    <div className="text-sm text-blue-800 dark:text-blue-200">
                      <span className="font-medium">Possible Conditions:</span>
                      <ul className="list-disc list-inside pl-1 mt-1 opacity-90">
                        {selectedPatient.predictedConditions.map(c => <li key={c}>{c}</li>)}
                      </ul>
                    </div>
                  </div>
               </div>
            </div>

            <div className="mt-auto pt-4 border-t dark:border-slate-700 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 mr-auto">
                <span className="text-sm font-medium text-slate-500">Re-classify:</span>
                <button onClick={() => overrideUrgency(selectedPatient, UrgencyLevel.EMERGENCY)} className="w-6 h-6 rounded bg-red-500 hover:bg-red-600" title="Emergency"></button>
                <button onClick={() => overrideUrgency(selectedPatient, UrgencyLevel.URGENT)} className="w-6 h-6 rounded bg-orange-500 hover:bg-orange-600" title="Urgent"></button>
                <button onClick={() => overrideUrgency(selectedPatient, UrgencyLevel.NORMAL)} className="w-6 h-6 rounded bg-green-500 hover:bg-green-600" title="Normal"></button>
              </div>

              {selectedPatient.status === 'Waiting' && (
                <Button onClick={() => updateStatus(selectedPatient, 'In Progress')}>
                  Save & Admit to Doctor
                </Button>
              )}
              {selectedPatient.status === 'In Progress' && (
                <Button variant="outline" disabled>
                  Currently with Doctor
                </Button>
              )}
            </div>

          </Card>
        ) : (
           <div className="h-full flex items-center justify-center text-slate-400">
             Select a patient from the queue to view details.
           </div>
        )}
      </div>
    </div>
  );
}
