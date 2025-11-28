import React, { useState } from 'react';
import { Card, Button } from '../components/UI';
import { dbService } from '../services/db';
import { evaluateAI } from '../services/triageEngine';
import { Patient, UrgencyLevel, Vitals } from '../types';
import { v4 as uuidv4 } from 'uuid';

const SYMPTOMS_LIST = [
  'Headache', 'Fever', 'Cough', 'Chest Pain', 'Breathing Difficulty',
  'Abdominal Pain', 'Vomiting', 'Diarrhea', 'Dizziness', 'Bleeding', 'Rash'
];

type Lang = 'en' | 'sw';

const TRANSLATIONS = {
  en: {
    title: "Patient Details",
    fullName: "Full Name",
    age: "Age",
    gender: "Gender",
    select: "Select",
    male: "Male",
    female: "Female",
    other: "Other",
    next: "Next",
    back: "Back",
    symptomsTitle: "Symptoms & History",
    selectSymptoms: "Select Symptoms",
    otherSymptoms: "Other Symptoms (Optional)",
    otherSymptomsPlaceholder: "Describe other current symptoms...",
    history: "Previous Conditions / Medical History",
    historyPlaceholder: "e.g. Diabetes, Hypertension, Allergies...",
    vitalsTitle: "Vitals & Pain",
    painLevel: "Pain Level",
    noPain: "No Pain",
    severe: "Severe",
    temp: "Temperature (°C)",
    hr: "Heart Rate (bpm)",
    reviewTitle: "Review",
    submit: "Submit Check-in",
    processing: "Processing Triage...",
    complete: "Check-in Complete",
    waitMsg: "Please take a seat in the waiting area.",
    queueLabel: "Your Queue Number",
    goto: "Go to",
    dept: "Dept.",
    finish: "Finish"
  },
  sw: {
    title: "Taarifa za Mgonjwa",
    fullName: "Jina Kamili",
    age: "Umri",
    gender: "Jinsia",
    select: "Chagua",
    male: "Mwanaume",
    female: "Mwanamke",
    other: "Mwingine",
    next: "Endelea",
    back: "Rudi",
    symptomsTitle: "Dalili na Historia",
    selectSymptoms: "Chagua Dalili",
    otherSymptoms: "Dalili Zingine (Hiari)",
    otherSymptomsPlaceholder: "Elezea dalili zingine...",
    history: "Historia ya Matibabu / Magonjwa ya Zamani",
    historyPlaceholder: "mf. Kisukari, Shinikizo la Damu...",
    vitalsTitle: "Vipimo na Maumivu",
    painLevel: "Kiwango cha Maumivu",
    noPain: "Hakuna",
    severe: "Kali",
    temp: "Joto (°C)",
    hr: "Mapigo ya Moyo (bpm)",
    reviewTitle: "Hakiki",
    submit: "Wasilisha",
    processing: "Inachakata...",
    complete: "Usajili Umekamilika",
    waitMsg: "Tafadhali subiri kwenye chumba cha kusubiri.",
    queueLabel: "Namba yako ya Foleni",
    goto: "Nenda",
    dept: "Idara",
    finish: "Maliza"
  }
};

const SYMPTOMS_SW: Record<string, string> = {
  'Headache': 'Kichwa Kuuma',
  'Fever': 'Homa',
  'Cough': 'Kikohozi',
  'Chest Pain': 'Maumivu ya Kifua',
  'Breathing Difficulty': 'Shida ya Kupumua',
  'Abdominal Pain': 'Maumivu ya Tumbo',
  'Vomiting': 'Kutapika',
  'Diarrhea': 'Kuharisha',
  'Dizziness': 'Kizunguzungu',
  'Bleeding': 'Kutokwa na Damu',
  'Rash': 'Vipele'
};

export default function PatientCheckIn({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  const [otherSymptoms, setOtherSymptoms] = useState('');
  const [formData, setFormData] = useState<Partial<Patient>>({
    symptoms: [],
    painLevel: 0,
    vitals: {}
  });
  const [result, setResult] = useState<Patient | null>(null);

  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[lang][key];

  const updateForm = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const updateVitals = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, vitals: { ...prev.vitals, [key]: parseFloat(value) } }));
  };

  const toggleSymptom = (symptom: string) => {
    const current = formData.symptoms || [];
    if (current.includes(symptom)) {
      updateForm('symptoms', current.filter(s => s !== symptom));
    } else {
      updateForm('symptoms', [...current, symptom]);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Combine selected symptoms with typed other symptoms
      const finalSymptoms = [...(formData.symptoms || [])];
      if (otherSymptoms.trim()) {
        finalSymptoms.push(otherSymptoms.trim());
      }

      // AI Evaluation
      const triageResult = await evaluateAI(
        formData.age || 0,
        formData.gender || 'Other',
        finalSymptoms,
        formData.painLevel || 0,
        formData.vitals as Vitals,
        formData.history || ''
      );

      const queueNum = await dbService.getQueueNumber();

      const newPatient: Patient = {
        id: uuidv4(),
        name: formData.name || 'Anonymous',
        age: formData.age || 0,
        gender: formData.gender || 'Other',
        symptoms: finalSymptoms,
        painLevel: formData.painLevel || 0,
        duration: formData.duration || '',
        vitals: formData.vitals as Vitals,
        history: formData.history,
        urgency: triageResult.urgency,
        department: triageResult.department,
        predictedConditions: triageResult.conditions,
        aiConfidence: triageResult.confidence,
        status: 'Waiting',
        queueNumber: queueNum,
        checkInTime: Date.now(),
        lastUpdated: Date.now()
      };

      await dbService.addPatient(newPatient);
      setResult(newPatient);
      setStep(5);
    } catch (e) {
      console.error(e);
      alert("Error checking in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (step === 5 && result) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6 flex items-center justify-center">
        <Card className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{t('complete')}</h2>
            <p className="text-slate-500">{t('waitMsg')}</p>
          </div>
          
          <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700">
            <p className="text-sm uppercase tracking-wider text-slate-500 font-semibold">{t('queueLabel')}</p>
            <p className="text-6xl font-black text-primary-600 mt-2">#{result.queueNumber}</p>
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
               <p className="text-lg font-medium text-slate-900 dark:text-white">{t('goto')}: {result.department} {t('dept')}</p>
            </div>
          </div>

          <Button onClick={onBack} className="w-full">{t('finish')}</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-2">
          <button onClick={onBack} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
             &larr; {t('back')}
          </button>
          
          <div className="flex bg-slate-200 dark:bg-slate-700 rounded-lg p-1">
            <button 
                onClick={() => setLang('en')} 
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${lang === 'en' ? 'bg-white dark:bg-slate-600 shadow text-primary-600 dark:text-white' : 'text-slate-500'}`}
            >
                English
            </button>
            <button 
                onClick={() => setLang('sw')} 
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${lang === 'sw' ? 'bg-white dark:bg-slate-600 shadow text-primary-600 dark:text-white' : 'text-slate-500'}`}
            >
                Swahili
            </button>
          </div>
        </div>

        <div className="flex gap-2 justify-center">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`h-2 w-12 rounded-full ${s <= step ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-700'}`} />
            ))}
        </div>

        <Card>
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold dark:text-white">{t('title')}</h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('fullName')}</label>
                <input type="text" className="w-full p-3 rounded-lg border dark:bg-slate-900 dark:border-slate-700 dark:text-white" 
                  value={formData.name || ''} onChange={e => updateForm('name', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('age')}</label>
                  <input type="number" className="w-full p-3 rounded-lg border dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    value={formData.age || ''} onChange={e => updateForm('age', parseInt(e.target.value))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('gender')}</label>
                  <select className="w-full p-3 rounded-lg border dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    value={formData.gender || ''} onChange={e => updateForm('gender', e.target.value)}>
                    <option value="">{t('select')}</option>
                    <option value="Male">{t('male')}</option>
                    <option value="Female">{t('female')}</option>
                    <option value="Other">{t('other')}</option>
                  </select>
                </div>
              </div>
              <Button onClick={() => setStep(2)} disabled={!formData.name || !formData.age} className="w-full">{t('next')}</Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold dark:text-white">{t('symptomsTitle')}</h2>
              
              <div>
                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('selectSymptoms')}</label>
                 <div className="flex flex-wrap gap-2">
                    {SYMPTOMS_LIST.map(sym => (
                      <button
                        key={sym}
                        onClick={() => toggleSymptom(sym)}
                        className={`px-4 py-2 rounded-full border transition-all ${
                          formData.symptoms?.includes(sym)
                            ? 'bg-primary-600 border-primary-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 hover:border-primary-500 dark:text-slate-300'
                        }`}
                      >
                        {lang === 'sw' ? SYMPTOMS_SW[sym] || sym : sym}
                      </button>
                    ))}
                 </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('otherSymptoms')}</label>
                <textarea className="w-full p-3 rounded-lg border dark:bg-slate-900 dark:border-slate-700 dark:text-white" rows={2}
                  placeholder={t('otherSymptomsPlaceholder')}
                  value={otherSymptoms} onChange={e => setOtherSymptoms(e.target.value)} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('history')}</label>
                <textarea className="w-full p-3 rounded-lg border dark:bg-slate-900 dark:border-slate-700 dark:text-white" rows={2}
                  placeholder={t('historyPlaceholder')}
                  value={formData.history || ''} onChange={e => updateForm('history', e.target.value)} />
              </div>

              <div className="flex gap-4">
                <Button variant="secondary" onClick={() => setStep(1)} className="w-full">{t('back')}</Button>
                <Button onClick={() => setStep(3)} className="w-full">{t('next')}</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold dark:text-white">{t('vitalsTitle')}</h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('painLevel')}: <span className="text-primary-600 font-bold">{formData.painLevel}</span></label>
                <input type="range" min="0" max="10" className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  value={formData.painLevel || 0} onChange={e => updateForm('painLevel', parseInt(e.target.value))} />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>{t('noPain')}</span>
                  <span>{t('severe')}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('temp')}</label>
                   <input type="number" placeholder="37.0" className="w-full p-3 rounded-lg border dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    onChange={e => updateVitals('temperature', e.target.value)} />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('hr')}</label>
                   <input type="number" placeholder="80" className="w-full p-3 rounded-lg border dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    onChange={e => updateVitals('heartRate', e.target.value)} />
                </div>
              </div>

              <div className="flex gap-4">
                <Button variant="secondary" onClick={() => setStep(2)} className="w-full">{t('back')}</Button>
                <Button onClick={() => setStep(4)} className="w-full">{t('reviewTitle')}</Button>
              </div>
            </div>
          )}

          {step === 4 && (
             <div className="space-y-6">
               <h2 className="text-2xl font-bold dark:text-white">{t('reviewTitle')}</h2>
               <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg space-y-2 text-sm">
                  <p><span className="font-semibold text-slate-500">{t('fullName')}:</span> <span className="dark:text-white">{formData.name}</span></p>
                  <p><span className="font-semibold text-slate-500">{t('age')}/{t('gender')}:</span> <span className="dark:text-white">{formData.age} / {formData.gender === 'Male' ? t('male') : formData.gender === 'Female' ? t('female') : t('other')}</span></p>
                  <p><span className="font-semibold text-slate-500">{t('symptomsTitle')}:</span> <span className="dark:text-white">{[...(formData.symptoms || []), otherSymptoms].filter(Boolean).map(s => lang === 'sw' ? SYMPTOMS_SW[s] || s : s).join(', ')}</span></p>
                  <p><span className="font-semibold text-slate-500">{t('history')}:</span> <span className="dark:text-white">{formData.history || 'None'}</span></p>
                  <p><span className="font-semibold text-slate-500">{t('painLevel')}:</span> <span className="dark:text-white">{formData.painLevel}/10</span></p>
               </div>
               
               <div className="flex gap-4">
                <Button variant="secondary" onClick={() => setStep(3)} className="w-full">{t('back')}</Button>
                <Button onClick={handleSubmit} disabled={loading} className="w-full">
                  {loading ? t('processing') : t('submit')}
                </Button>
              </div>
             </div>
          )}
        </Card>
      </div>
    </div>
  );
}