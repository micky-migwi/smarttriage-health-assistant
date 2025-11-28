
import React, { useEffect, useState } from 'react';
import { Card, Button, Badge } from '../components/UI';
import { dbService } from '../services/db';
import { Patient } from '../types';

export default function DoctorDashboard({ onBack }: { onBack: () => void }) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [doctorNotes, setDoctorNotes] = useState('');

  const fetchPatients = async () => {
    const list = await dbService.getPatients();
    setPatients(list.filter(p => p.status === 'In Progress'));
  };

  useEffect(() => {
    fetchPatients();
    const interval = setInterval(fetchPatients, 10000);
    return () => clearInterval(interval);
  }, []);

  // Update local notes state when patient changes
  useEffect(() => {
    if (selectedPatient) {
      setDoctorNotes(selectedPatient.doctorNotes || '');
    } else {
      setDoctorNotes('');
    }
  }, [selectedPatient?.id]);

  const completePatient = async () => {
    if (!selectedPatient) return;
    const updated = { 
        ...selectedPatient, 
        doctorNotes, // Save the doctor's review
        status: 'Completed' as const, 
        lastUpdated: Date.now() 
    };
    await dbService.updatePatient(updated);
    setSelectedPatient(null);
    setDoctorNotes('');
    fetchPatients();
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold dark:text-white">Doctor Dashboard</h1>
          <Button variant="secondary" onClick={onBack}>Log Out</Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Patient List */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-500 uppercase tracking-wider text-sm">Ready for Treatment ({patients.length})</h3>
            {patients.map(p => (
              <Card 
                key={p.id} 
                className={`cursor-pointer border-l-4 ${selectedPatient?.id === p.id ? 'border-l-primary-500 ring-2 ring-primary-500' : 'border-l-slate-300'}`}
                onClick={() => setSelectedPatient(p)}
              >
                <div className="flex justify-between mb-1">
                  <span className="font-bold dark:text-white">{p.name}</span>
                  <span className="text-sm text-slate-500">{p.age}y / {p.gender}</span>
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mb-2 truncate">
                   {p.symptoms.join(', ')}
                </div>
                <Badge level={p.urgency} />
              </Card>
            ))}
            {patients.length === 0 && <div className="text-slate-400 text-center py-8">No patients waiting.</div>}
          </div>

          {/* Detailed View */}
          <div className="md:col-span-2">
            {selectedPatient ? (
               <Card className="h-full">
                 <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-3xl font-bold dark:text-white mb-1">{selectedPatient.name}</h2>
                      <div className="flex gap-4 text-sm text-slate-500">
                        <span>History: {selectedPatient.history || 'None'}</span>
                        <span>Duration: {selectedPatient.duration || 'N/A'}</span>
                      </div>
                    </div>
                    <Badge level={selectedPatient.urgency} className="text-lg px-4 py-2" />
                 </div>

                 <div className="grid grid-cols-2 gap-8 mb-8">
                    <div className="space-y-2">
                      <h4 className="font-semibold dark:text-white border-b dark:border-slate-700 pb-1">AI Assessment</h4>
                      <div className="text-sm dark:text-slate-300">
                        <span className="block mb-1 font-medium">Predicted Conditions:</span>
                        <ul className="list-disc pl-5">
                          {selectedPatient.predictedConditions.map(c => <li key={c}>{c}</li>)}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-semibold dark:text-white border-b dark:border-slate-700 pb-1">Vitals</h4>
                       <div className="grid grid-cols-2 gap-4 text-sm dark:text-slate-300">
                         <div>BP: {selectedPatient.vitals.bloodPressureSys}/{selectedPatient.vitals.bloodPressureDia}</div>
                         <div>HR: {selectedPatient.vitals.heartRate} bpm</div>
                         <div>Temp: {selectedPatient.vitals.temperature}°C</div>
                         <div>O2: {selectedPatient.vitals.oxygenSat || '--'}%</div>
                       </div>
                    </div>
                 </div>
                 
                 {selectedPatient.nurseNotes && (
                   <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-1">Nurse Notes</h4>
                      <p className="text-sm text-yellow-800 dark:text-yellow-100">{selectedPatient.nurseNotes}</p>
                   </div>
                 )}
                 
                 <div className="mb-6">
                    <label className="block font-semibold mb-2 dark:text-white">Doctor's Notes / Diagnosis</label>
                    <textarea 
                      className="w-full h-32 p-4 rounded-lg border bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      placeholder="Enter diagnosis, prescription, and treatment notes..."
                      value={doctorNotes}
                      onChange={(e) => setDoctorNotes(e.target.value)}
                    ></textarea>
                 </div>

                 <div className="flex justify-end gap-4">
                   <Button variant="success" onClick={completePatient}>Complete Treatment</Button>
                 </div>
               </Card>
            ) : (
              <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-400">
                Select a patient to begin consultation
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
