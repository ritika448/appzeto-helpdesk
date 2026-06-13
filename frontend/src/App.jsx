import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import CreateTicket from './pages/CreateTicket';
import TicketDetails from './pages/TicketDetails';
import UserLogin from './pages/UserLogin';
import TrackTicket from './pages/TrackTicket';
import './index.css';

function AppLayout() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const isAdmin = location.pathname.startsWith('/admin') || location.pathname.startsWith('/ticket');

  return (
    <div className="app-container">
      <nav className="glass-panel" style={{ padding: '1rem 2rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--primary-color)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Appzeto<span style={{ color: 'var(--text-color)', opacity: 0.8, fontWeight: 500 }}>{isAdmin ? ' Admin' : ' Support'}</span>
        </h1>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button onClick={toggleTheme} className="btn" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '999px' }}>
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>
      </nav>
      <main style={{ padding: '0 2rem', width: '100%', boxSizing: 'border-box' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/users" replace />} />
          <Route path="/users" element={<UserLogin />} />
          <Route path="/track/:id" element={<TrackTicket />} />
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/create" element={<CreateTicket />} />
          <Route path="/ticket/:id" element={<TicketDetails />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
