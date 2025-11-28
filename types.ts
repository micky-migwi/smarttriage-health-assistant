
export enum UrgencyLevel {
  EMERGENCY = 'Emergency',
  URGENT = 'Urgent',
  NORMAL = 'Normal',
}

export enum UserRole {
  PATIENT = 'Patient',
  NURSE = 'Nurse',
  DOCTOR = 'Doctor',
  ADMIN = 'Admin',
}

export interface Vitals {
  temperature?: number;
  heartRate?: number;
  bloodPressureSys?: number;
  bloodPressureDia?: number;
  oxygenSat?: number;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  symptoms: string[];
  painLevel: number;
  duration: string;
  vitals: Vitals;
  history?: string;
  
  // Triage Results
  urgency: UrgencyLevel;
  department: string;
  predictedConditions: string[];
  aiConfidence: number;
  triageNotes?: string;
  
  // Staff Reviews
  nurseNotes?: string;
  doctorNotes?: string;
  
  // System
  status: 'Waiting' | 'In Progress' | 'Completed';
  queueNumber: number;
  checkInTime: number;
  lastUpdated: number;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export interface Department {
  id: string;
  name: string;
  color: string;
}

export const DEPARTMENTS: Department[] = [
  { id: 'gen', name: 'General', color: 'bg-blue-500' },
  { id: 'er', name: 'Emergency', color: 'bg-red-600' },
  { id: 'ped', name: 'Pediatrics', color: 'bg-green-500' },
  { id: 'mat', name: 'Maternity', color: 'bg-pink-500' },
  { id: 'ortho', name: 'Orthopedics', color: 'bg-yellow-600' },
];
