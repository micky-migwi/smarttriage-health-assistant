import { GoogleGenAI, Type } from '@google/genai';
import { Patient, UrgencyLevel, Vitals } from '../types';

// RULE BASED ENGINE (Offline Fallback)
export const evaluateRules = (symptoms: string[], vitals: Vitals, painLevel: number): { urgency: UrgencyLevel, department: string, conditions: string[] } => {
  const s = symptoms.map(sym => sym.toLowerCase());
  
  // Emergency Rules
  if (
    (s.includes('chest pain') && s.includes('breathing difficulty')) ||
    s.includes('heavy bleeding') ||
    s.includes('unconscious') ||
    (vitals.oxygenSat && vitals.oxygenSat < 90) ||
    (vitals.heartRate && vitals.heartRate > 130)
  ) {
    return {
      urgency: UrgencyLevel.EMERGENCY,
      department: 'Emergency',
      conditions: ['Cardiac Arrest', 'Severe Trauma', 'Respiratory Failure']
    };
  }

  // Urgent Rules
  if (
    (s.includes('fever') && s.includes('headache') && painLevel > 7) ||
    s.includes('severe abdominal pain') ||
    painLevel >= 8 ||
    (vitals.temperature && vitals.temperature > 39)
  ) {
    return {
      urgency: UrgencyLevel.URGENT,
      department: 'General',
      conditions: ['Acute Infection', 'Appendicitis', 'Migraine']
    };
  }

  // Normal Rules
  return {
    urgency: UrgencyLevel.NORMAL,
    department: 'General',
    conditions: ['Common Cold', 'Mild Infection', 'General Checkup']
  };
};

// AI ENGINE (Gemini)
export const evaluateAI = async (
  age: number,
  gender: string,
  symptoms: string[],
  painLevel: number,
  vitals: Vitals,
  history: string
): Promise<{ urgency: UrgencyLevel, department: string, conditions: string[], confidence: number }> => {
  
  // Check for API key and Online status
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  if (!process.env.API_KEY || !isOnline) {
    console.warn("Offline or No API KEY, using rule engine.");
    const ruleResult = evaluateRules(symptoms, vitals, painLevel);
    return { ...ruleResult, confidence: 0.5 };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Act as a senior triage nurse. Evaluate this patient:
      Age: ${age}
      Gender: ${gender}
      Symptoms: ${symptoms.join(', ')}
      Pain Level (0-10): ${painLevel}
      Vitals: Temp ${vitals.temperature || 'N/A'}, BP ${vitals.bloodPressureSys}/${vitals.bloodPressureDia || 'N/A'}, HR ${vitals.heartRate || 'N/A'}
      History: ${history}

      Determine:
      1. Urgency Level (Emergency, Urgent, Normal)
      2. Recommended Department (General, Emergency, Pediatrics, Maternity, Orthopedics)
      3. Top 3 possible conditions
      4. Confidence score (0-1)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            urgency: { type: Type.STRING, enum: ['Emergency', 'Urgent', 'Normal'] },
            department: { type: Type.STRING },
            conditions: { type: Type.ARRAY, items: { type: Type.STRING } },
            confidence: { type: Type.NUMBER }
          },
          required: ['urgency', 'department', 'conditions', 'confidence']
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      return {
        urgency: result.urgency as UrgencyLevel,
        department: result.department,
        conditions: result.conditions,
        confidence: result.confidence
      };
    }
    throw new Error("Empty response from AI");

  } catch (error) {
    console.error("AI Evaluation failed, falling back to rules:", error);
    const ruleResult = evaluateRules(symptoms, vitals, painLevel);
    return { ...ruleResult, confidence: 0.0 }; // 0 confidence indicates fallback
  }
};