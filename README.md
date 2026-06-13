# AppZeto Helpdesk 🎫

AppZeto is a comprehensive IT Helpdesk and Ticketing System built with the **MERN Stack** (MongoDB, Express, React, Node.js). It provides an intuitive interface for users to raise issues and for admins/agents to efficiently track, manage, and resolve them.

## 🚀 Features

### For Users
* **Create Tickets:** Easily submit new tickets with title, description, category, and priority.
* **Track Tickets:** Monitor the real-time status of your tickets.
* **Instant Notifications:** Get live popups when an admin replies or changes the status (e.g., a special popup when your issue is marked as **Resolved**).

### For Admins & Agents
* **Admin Dashboard:** Centralized dashboard to view all active tickets.
* **Smart Auto-Assignment:** Tickets are automatically assigned to available agents based on their current workload capacity (`currentLoad` vs `maxLoad`).
* **Update Status & Comments:** Admins can change ticket status (Open, In Progress, Resolved, Closed) and send comments directly to the user.
* **SLA Tracking:** Real-time SLA countdown timers for high-priority issues.

## 💻 Tech Stack

* **Frontend:** React 19 (Vite), React Router DOM, SweetAlert2 (for interactive popups), Axios.
* **Backend:** Node.js, Express.js.
* **Database:** MongoDB (using Mongoose).

## 🛠️ Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd AppZeto
```

### 2. Backend Setup
```bash
cd backend
npm install
```
* Create a `.env` file in the `backend` folder and add your MongoDB connection string (and any other env variables required):
  ```env
  PORT=5000
  MONGO_URI=your_mongodb_connection_string
  ```
* Start the backend server:
  ```bash
  npm start
  # OR for development: npm run dev
  ```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
```
* Start the React frontend server:
  ```bash
  npm run dev
  ```

## 🎮 How to Use & Routes

1. **User Portal (`/user`):** Navigate to the frontend URL at `/user` (e.g. `http://localhost:5173/user`). Click on "Create Ticket" to submit a new issue. Copy your Ticket ID to track it.
2. **Track Issue:** Go to the tracking page and view your ticket's progress. If an agent (like Riya, Karan, or Ali) resolves it, you'll see a success popup!
3. **Admin Dashboard (`/admin`):** Navigate to `/admin` (e.g. `http://localhost:5173/admin`). Agents can access this dashboard to manage their assigned tickets, update statuses, and communicate with users.

---
*Developed for efficient and automated helpdesk management.*
