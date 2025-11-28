📱 SmartTriage Health Assistant – AI-Driven HealthTech Triage System

A full-stack web and mobile HealthTech application designed for rural clinics, enabling patients to self-check-in, get triaged based on urgency, and receive real-time updates while supporting offline usage.

💻 Live Demo / Prototype Link: (Add link when deployed)

🚀 Project Overview

SmartTriage Health Assistant solves the challenge of long patient queues and inefficient triage in rural clinics.

The system:

Allows self-check-in for patients on kiosk, mobile, or tablet

Uses a rules-based AI engine to classify urgency (Emergency, Urgent, Normal)

Automatically places patients in the queue based on urgency

Suggests likely conditions (non-diagnostic)

Directs patients to the appropriate department

Sends real-time triage updates to nurses and doctors

Works offline, syncing when the internet is restored

Supports dark mode and light mode for accessibility

This project demonstrates expertise in full-stack development, AI/rules-based decision logic, real-time data handling, offline-first design, and healthcare UX/UI design.

✨ Key Features
🔹 Patient Self-Check-In

Enter personal details: name, age, gender

Enter symptoms (multi-select + text), pain level, duration, previous conditions

Capture vitals (optional: temperature, blood pressure, heart rate)

Automatic triage classification based on AI/rules engine

View live queue position

Offline storage support

🔹 AI / Rules-Based Triage Engine

Decision logic example:

Chest pain + breathing difficulty → EMERGENCY

High fever + severe headache → URGENT

Mild fever + cough → NORMAL

Returns: urgency_level, recommended_department, possible_conditions (3–5), confidence_score

Admin can edit rules through UI

🔹 Offline Mode

Service Workers and IndexedDB for local storage

Auto-sync queue data when connection restores

Triage continues even when offline

🔹 Dashboards

Nurse Dashboard:

Cards showing number of Emergency / Urgent / Normal

Table of patients with filters

Live updates via WebSockets

Manual override of patient priority

Doctor Dashboard:

View triaged patients only

Symptoms summary, AI evaluation

Notes section and treatment completion

Admin Dashboard:

Manage staff accounts

Configure departments

AI rule management

Analytics dashboards (daily, weekly, monthly)

🔹 Queue & Department Management

Automatically sorts patients: Emergency → Urgent → Normal

Live queue numbers visible to patients

Routing to departments based on symptoms: Emergency, General, Pediatrics, Maternity

🔹 UI/UX Design

Clean, hospital-safe color palette: blue, white, green

Mobile-first layout, large buttons for low literacy or elderly patients

Step-by-step symptom entry wizard

Components with soft shadows, rounded corners, color-coded priorities

Dark mode toggle

🔹 Extra Features

Multi-language support (English, Swahili)

Patient tracking QR code

Print triage slip

Export daily logs as PDF

Night-shift mode for nurses

Predictive symptom suggestions

Hospital announcements screen

PWA installable on Android

🧱 Tech Stack

Frontend: React.js (Vite/CRA), Tailwind CSS, Context API/Redux Toolkit, React Router, Service Workers, IndexedDB
Backend: Node.js (Express) or FastAPI, JWT Authentication, WebSockets
Database: MongoDB / PostgreSQL / MySQL
Deployment: Frontend → Vercel/Netlify, Backend → Render/Railway, Database → MongoDB Atlas / AWS RDS

🗂️ Database Structure

Patients

id, name, age, gender, symptoms[], pain_level,
vitals {temp, bp, hr},
urgency_level,
possible_conditions[],
recommended_department,
queue_number,
status (waiting, in_progress, done),
created_at


Users (Staff)

id, name, email, role, password_hash, created_at


Departments

id, name, description


Triage Logs

id, patient_id, nurse_id, triage_result, timestamp

📡 API Endpoints (Examples)

Authentication

POST /api/auth/register
POST /api/auth/login
GET /api/auth/me


Patients

POST /api/patients/checkin
GET /api/patients/:id
PUT /api/patients/:id


Dashboards

GET /api/nurse/dashboard
GET /api/doctor/dashboard
GET /api/admin/dashboard


Triage Engine

POST /api/triage/classify

🛠️ Setup Instructions
1. Clone Repository
git clone https://github.com/yourusername/smarttriage.git
cd smarttriage

2. Backend
cd server
npm install


Create .env:

MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret


Run:

npm run dev

3. Frontend
cd client
npm install
npm start

🧪 Testing

Backend tests: npm run test:server

Frontend tests: npm run test:client

End-to-end tests: npm run test:e2e

🚀 Deployment

Backend: Render / Railway

Frontend: Vercel / Netlify

DB: MongoDB Atlas / AWS RDS

📷 Screenshots / Mockups

(Paste screenshots of dashboards, patient check-in, AI triage, queue view, dark/light mode)

🎥 Demo / Video

(Insert link to demo video)

🤝 Contributing

Pull requests are welcome. Please follow coding standards and write tests for new features.

📜 License

MIT License

❤️ Acknowledgment

Built as part of the Power Learn Project (PLP) Software Engineering Program