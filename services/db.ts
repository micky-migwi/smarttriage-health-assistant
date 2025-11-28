import { Patient, User, UserRole, UrgencyLevel } from '../types';

const DB_NAME = 'SmartTriageDB';
const DB_VERSION = 1;

interface DBData {
  patients: Patient[];
  users: User[];
}

// Helper to open DB
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      if (!db.objectStoreNames.contains('patients')) {
        const patientStore = db.createObjectStore('patients', { keyPath: 'id' });
        patientStore.createIndex('status', 'status', { unique: false });
        patientStore.createIndex('urgency', 'urgency', { unique: false });
      }

      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'id' });
        userStore.createIndex('email', 'email', { unique: true });
        
        // Seed default users
        userStore.transaction.oncomplete = () => {
          const userTransaction = db.transaction('users', 'readwrite');
          const store = userTransaction.objectStore('users');
          store.add({ id: '1', name: 'Nurse Joy', email: 'nurse@clinic.com', role: UserRole.NURSE });
          store.add({ id: '2', name: 'Dr. House', email: 'doctor@clinic.com', role: UserRole.DOCTOR });
          store.add({ id: '3', name: 'Admin', email: 'admin@clinic.com', role: UserRole.ADMIN });
        };
      }
    };
  });
};

export const dbService = {
  async addPatient(patient: Patient): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['patients'], 'readwrite');
      const store = transaction.objectStore('patients');
      const request = store.add(patient);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async updatePatient(patient: Patient): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['patients'], 'readwrite');
      const store = transaction.objectStore('patients');
      const request = store.put(patient);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async getPatients(): Promise<Patient[]> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['patients'], 'readonly');
      const store = transaction.objectStore('patients');
      const request = store.getAll();
      request.onsuccess = () => {
        // Sort by Urgency (Emergency > Urgent > Normal) then by CheckIn Time
        const patients = request.result as Patient[];
        const urgencyOrder = { [UrgencyLevel.EMERGENCY]: 0, [UrgencyLevel.URGENT]: 1, [UrgencyLevel.NORMAL]: 2 };
        
        patients.sort((a, b) => {
          if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
            return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
          }
          return a.checkInTime - b.checkInTime;
        });
        
        resolve(patients);
      };
      request.onerror = () => reject(request.error);
    });
  },

  async getUserByEmail(email: string): Promise<User | undefined> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const index = store.index('email');
      const request = index.get(email);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },
  
  async getQueueNumber(): Promise<number> {
    const patients = await this.getPatients();
    // Simple logic for demo: count of waiting patients + 1
    const waiting = patients.filter(p => p.status !== 'Completed').length;
    return waiting + 1;
  }
};