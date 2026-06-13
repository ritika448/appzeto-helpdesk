import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { getTicket } from '../api';

const TrackTicket = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Notification state
  const [notification, setNotification] = useState(null);
  const [lastState, setLastState] = useState(null);

  const fetchTicket = async () => {
    try {
      const res = await getTicket(id);
      const newTicket = res.data;
      
      if (lastState) {
        let shouldNotify = false;
        let msg = '';
        const newComments = newTicket.comments || [];
        const agentName = newTicket.assignedAgent && newTicket.assignedAgent.name ? newTicket.assignedAgent.name : 'Admin';

        if (lastState.status && newTicket.status !== lastState.status) {
          if (newTicket.status === 'Resolved') {
            Swal.fire({
              title: 'Update!',
              text: 'apka issue resolve ho gya hai',
              icon: 'success',
              confirmButtonColor: '#3b82f6'
            });
          } else {
            shouldNotify = true;
            msg = `${agentName} changed the ticket status to: ${newTicket.status}`;
          }
        } else if (newComments.length > lastState.comments) {
          shouldNotify = true;
          const latestComment = newComments[newComments.length - 1];
          msg = `${agentName} replied: "${latestComment.text}"`;
        }

        if (shouldNotify) {
          setNotification({ title: 'Ticket Update!', message: msg });
          setTimeout(() => setNotification(null), 8000);
        }
      } else {
        // First load notification
        setNotification({
          title: 'Ticket Found',
          message: `The current status of this ticket is: ${newTicket.status}`
        });
        setTimeout(() => setNotification(null), 8000);
      }

      setTicket(newTicket);
      setLastState({ comments: (newTicket.comments || []).length, status: newTicket.status });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
    const interval = setInterval(fetchTicket, 3000); // Check every 3s
    return () => clearInterval(interval);
  }, [id]);

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading tracking details...</div>;
  if (!ticket) return <div style={{ textAlign: 'center', padding: '3rem' }}>Ticket not found.</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <button onClick={() => navigate('/')} className="btn" style={{ marginBottom: '2rem', background: 'var(--primary-light)', color: 'var(--primary-color)' }}>
        ← Back to Login
      </button>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
          <div>
            <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem' }}>{ticket.title}</h2>
            <p style={{ margin: 0, opacity: 0.6, fontFamily: 'monospace', fontSize: '1.1rem' }}>Ticket #{ticket._id}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)' }}>
              {ticket.category}
            </span>
            <span className="badge" style={{ 
              background: ticket.priority === 'Critical' ? 'rgba(239, 68, 68, 0.15)' : 
                          ticket.priority === 'High' ? 'rgba(245, 158, 11, 0.15)' : 
                          ticket.priority === 'Medium' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              color: ticket.priority === 'Critical' ? 'var(--danger-color)' : 
                     ticket.priority === 'High' ? 'var(--warning-color)' : 
                     ticket.priority === 'Medium' ? 'var(--primary-color)' : 'var(--success-color)'
            }}>
              {ticket.priority}
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem', padding: '1.5rem', background: 'rgba(0,0,0,0.03)', borderRadius: '12px' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Ticket Progress</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '4px', background: 'var(--border-color)', transform: 'translateY(-50%)', zIndex: 0, borderRadius: '4px' }}></div>
              <div style={{ position: 'absolute', top: '50%', left: '0', width: `${['Open', 'In Progress', 'Resolved', 'Closed'].indexOf(ticket.status) * 33.33}%`, height: '4px', background: 'var(--primary-color)', transform: 'translateY(-50%)', zIndex: 0, borderRadius: '4px', transition: 'width 0.5s ease-in-out' }}></div>
              
              {['Open', 'In Progress', 'Resolved', 'Closed'].map((step, idx) => {
                const currentIndex = ['Open', 'In Progress', 'Resolved', 'Closed'].indexOf(ticket.status);
                const isCompleted = idx < currentIndex;
                const isActive = idx === currentIndex;
                
                return (
                  <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, gap: '0.5rem', position: 'relative' }}>
                    <div style={{ 
                      width: '32px', height: '32px', borderRadius: '50%', 
                      background: isCompleted ? 'var(--success-color)' : isActive ? 'var(--primary-color)' : 'var(--card-bg)',
                      border: `3px solid ${isCompleted || isActive ? 'transparent' : 'var(--border-color)'}`,
                      color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 'bold', fontSize: '0.9rem',
                      boxShadow: isActive ? '0 0 0 4px rgba(59, 130, 246, 0.2)' : 'none',
                      transition: 'all 0.3s'
                    }}>
                      {isCompleted ? '✓' : idx + 1}
                    </div>
                    <span style={{ 
                      fontSize: '0.85rem', fontWeight: isActive || isCompleted ? 600 : 400,
                      color: isActive ? 'var(--primary-color)' : isCompleted ? 'var(--success-color)' : 'var(--text-color)',
                      opacity: isActive || isCompleted ? 1 : 0.6
                    }}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Current Status</p>
            <div style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--primary-color)' }}>{ticket.status}</div>
          </div>
          <div>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Assigned Agent</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '1.1rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', boxShadow: 'var(--shadow-sm)' }}>
                {ticket.assignedAgent && ticket.assignedAgent.name ? ticket.assignedAgent.name.charAt(0) : '?'}
              </div>
              {ticket.assignedAgent && ticket.assignedAgent.name ? ticket.assignedAgent.name : 'Waiting for assignment'}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '3rem' }}>
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Description</h3>
          <p style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{ticket.description}</p>
        </div>

        <div>
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Updates & Notifications</h3>
          
          {!ticket.comments || ticket.comments.length === 0 ? (
            <p style={{ opacity: 0.6, fontStyle: 'italic' }}>No comments from admin yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {ticket.comments.map((c, i) => (
                <div key={i} style={{ padding: '1rem', background: 'var(--primary-light)', borderRadius: '12px', borderLeft: '4px solid var(--primary-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <strong>{c.author}</strong>
                    <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now'}</span>
                  </div>
                  <p style={{ margin: 0 }}>{c.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', background: 'var(--card-bg)', borderLeft: '4px solid var(--primary-color)', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', zIndex: 1000, maxWidth: '350px', animation: 'slideIn 0.3s ease-out' }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🔔 {notification.title}
          </h4>
          <p style={{ margin: 0, fontSize: '0.95rem', opacity: 0.9 }}>{notification.message}</p>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => setNotification(null)} style={{ background: 'transparent', color: 'var(--text-color)', border: '1px solid var(--border-color)', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>Dismiss</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default TrackTicket;
