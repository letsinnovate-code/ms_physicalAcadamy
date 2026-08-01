# MS Physical Academy Portal (Next.js & Node.js/Express)

A separated full-stack application featuring a premium, high-performance athletic dashboard and class booking management system.

## 📂 Project Structure

- `/frontend` - A Next.js App Router client application written in TypeScript and styled with custom Vanilla CSS (CSS Variables, Glassmorphism, animations).
- `/backend` - A Node.js + Express API server written in TypeScript utilizing stateful, in-memory data for classes, registrations, and authentication.

---

## ⚡ Quick Start

You can run both the frontend and backend concurrently from the root directory:

1. **Start the Development Servers:**
   ```bash
   npm run dev
   ```
   This will boot:
   - Backend API: `http://localhost:5000`
   - Next.js Client: `http://localhost:3000`

2. **Access the Portal:**
   Open your browser and navigate to [http://localhost:3000](http://localhost:3000).

---

## 🔑 Demo Credentials

To test different roles and capabilities in the app, use these login accounts:

### 1. Student Account
- **Email:** `student@msphysical.com`
- **Password:** `student123`
- **Permissions:** View metrics, browse classes, register/book conditioning sessions, and leave classes.

### 2. Coach / Admin Account
- **Email:** `admin@msphysical.com`
- **Password:** `admin123`
- **Permissions:** Monitor metrics, schedule new training classes via the creation modal, and audit all active classes.

---

## 🛠️ Individual Commands

If you wish to manage the projects separately:

### Backend (`/backend`)
- Run Dev: `npm run dev`
- Build: `npm run build`
- Start Production: `npm run start`

### Frontend (`/frontend`)
- Run Dev: `npm run dev`
- Build: `npm run build`
- Start Production: `npm run start`
