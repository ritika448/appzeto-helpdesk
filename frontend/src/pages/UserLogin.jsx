import { useState, useEffect } from 'react';

const UserLogin = () => {
  const [showModal, setShowModal] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', category: 'Bug', priority: 'High' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [ticketId, setTicketId] = useState(null);

  // Tracking states
  const [trackInputId, setTrackInputId] = useState('');
  const [trackData, setTrackData] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);

  // Notification state
  const [notification, setNotification] = useState(null);
  const [lastState, setLastState] = useState({ comments: 0, status: '' });

  // Poll for updates on the active ticketId
  useEffect(() => {
    if (!ticketId) return;

    const pollInterval = setInterval(async () => {
      try {
        const { getTicket } = await import('../api');
        const res = await getTicket(ticketId);
        const ticket = res.data;
        
        let shouldNotify = false;
        let msg = '';

        const ticketComments = ticket.comments || [];
        const agentName = ticket.assignedAgent && ticket.assignedAgent.name ? ticket.assignedAgent.name : 'Admin';

        if (lastState.status && ticket.status !== lastState.status) {
          shouldNotify = true;
          msg = `${agentName} changed the ticket status to: ${ticket.status}`;
        } else if (ticketComments.length > lastState.comments) {
          shouldNotify = true;
          const latestComment = ticketComments[ticketComments.length - 1];
          msg = `${agentName} replied: "${latestComment.text}"`;
        }

        if (shouldNotify) {
          setNotification({ title: 'Ticket Update!', message: msg });
          // Also update track data if modal is open
          if (showTrackModal) setTrackData(ticket);
          
          setTimeout(() => setNotification(null), 8000); // Hide after 8s
        }

        setLastState({ comments: ticketComments.length, status: ticket.status });
      } catch (err) {
        console.error('Polling error', err);
      }
    }, 3000); // poll every 3 seconds

    return () => clearInterval(pollInterval);
  }, [ticketId, lastState, showTrackModal]);

  const handleLogin = (e) => {
    e.preventDefault();
    alert('This is a demo. Login is currently disabled.');
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.title.length > 20) {
      setError('Title cannot exceed 20 characters.');
      return;
    }
    if (formData.description.length > 100) {
      setError('Description cannot exceed 100 characters.');
      return;
    }
    setLoading(true);
    try {
      const { createTicket } = await import('../api');
      const res = await createTicket(formData);
      setTicketId(res.data._id);
      const ticketComments = res.data.comments || [];
      setLastState({ comments: ticketComments.length, status: res.data.status });
      
      // Instantly open tracking view for the newly created ticket
      setShowModal(false);
      setTrackInputId(res.data._id);
      setShowTrackModal(true);
      setTrackData(res.data);
      // Reset form
      setFormData({ title: '', description: '', category: 'Bug', priority: 'High' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  const handleTrackTicket = async (e, idToFetch) => {
    if (e) e.preventDefault();
    const id = idToFetch || trackInputId;
    if (!id.trim()) return;
    
    setTrackError('');
    setTrackLoading(true);
    setTrackData(null);
    try {
      const { getTicket } = await import('../api');
      const res = await getTicket(id);
      setTrackData(res.data);
      // Critical: Set ticketId so that the polling useEffect starts tracking this existing ticket for popups
      setTicketId(id);
      setLastState({ comments: (res.data.comments || []).length, status: res.data.status });
      
      // Immediately notify the user of the current status
      setNotification({
        title: 'Ticket Found',
        message: `The current status of this ticket is: ${res.data.status}`
      });
      setTimeout(() => setNotification(null), 8000);
    } catch (err) {
      setTrackError('Ticket not found or invalid ID.');
    } finally {
      setTrackLoading(false);
    }
  };

  const openTrackingForNewTicket = () => {
    setShowModal(false);
    setTrackInputId(ticketId);
    setShowTrackModal(true);
    handleTrackTicket(null, ticketId);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '75vh', padding: '2rem' }}>
      
      {/* Decorative background blur */}
      <div style={{ position: 'absolute', top: '20%', left: '30%', width: '300px', height: '300px', background: 'var(--primary-color)', filter: 'blur(100px)', opacity: 0.15, borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', bottom: '20%', right: '30%', width: '250px', height: '250px', background: 'var(--success-color)', filter: 'blur(100px)', opacity: 0.1, borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }}></div>

      <div className="glass-panel" style={{ padding: '3.5rem 3rem', width: '100%', maxWidth: '420px', textAlign: 'center', zIndex: 1, position: 'relative', boxShadow: 'var(--shadow-hover)' }}>
        <div style={{ width: '70px', height: '70px', background: 'linear-gradient(135deg, var(--primary-light), rgba(59, 130, 246, 0.1))', color: 'var(--primary-color)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto', fontSize: '2rem', boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.5), 0 4px 10px rgba(0,0,0,0.05)', transform: 'rotate(-5deg)' }}>
          <div style={{ transform: 'rotate(5deg)' }}>🔐</div>
        </div>
        
        <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Welcome Back</h2>
        <p style={{ margin: '0 0 2.5rem 0', opacity: 0.6, fontSize: '0.95rem' }}>Sign in to continue to your portal</p>
        
        <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '1.2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, opacity: 0.8 }}>Email Address</label>
            <input type="email" placeholder="name@company.com" required style={{ padding: '0.8rem 1rem', fontSize: '1rem', background: 'var(--card-bg)' }} />
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, opacity: 0.8 }}>Password</label>
              <span style={{ fontSize: '0.8rem', color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 500 }}>Forgot password?</span>
            </div>
            <input type="password" placeholder="••••••••" required style={{ padding: '0.8rem 1rem', fontSize: '1rem', background: 'var(--card-bg)', letterSpacing: '0.1em' }} />
          </div>
          
          <button type="submit" className="btn" style={{ width: '100%', padding: '0.9rem', fontSize: '1.05rem', background: 'linear-gradient(to right, var(--primary-color), var(--primary-hover))', color: 'white', boxShadow: '0 4px 12px rgba(30, 58, 138, 0.3)', border: 'none', borderRadius: '10px' }}>
            Login securely
          </button>
        </form>

        <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'rgba(0,0,0,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🛠️</div>
          <p style={{ opacity: 0.8, fontSize: '0.9rem', margin: '0 0 1rem 0', fontWeight: 500 }}>Having trouble accessing your account?</p>
          <div style={{ display: 'flex', gap: '0.5rem', width: '100%', flexDirection: 'column' }}>
            <button onClick={() => { setTicketId(null); setShowModal(true); }} className="btn" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)', width: '100%', fontSize: '0.95rem', boxShadow: 'var(--shadow-sm)' }}>
              Raise a Support Ticket
            </button>
            <button onClick={() => { setShowTrackModal(true); setTrackData(null); setTrackError(''); }} className="btn" style={{ background: 'transparent', border: '1px solid var(--primary-color)', color: 'var(--primary-color)', width: '100%', fontSize: '0.95rem' }}>
              Track Existing Ticket
            </button>
          </div>
        </div>
      </div>

      {/* Ticket Create Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '100%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={() => { setShowModal(false); setTicketId(null); }} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-color)', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            
            {ticketId ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                <h3>Ticket Submitted!</h3>
                <p style={{ opacity: 0.8 }}>Your ticket ID is:</p>
                <code style={{ background: 'rgba(0,0,0,0.2)', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '1.1rem', display: 'inline-block', margin: '1rem 0', wordBreak: 'break-all' }}>{ticketId}</code>
                <p>An admin will review it shortly.</p>
                <button onClick={openTrackingForNewTicket} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>Track Ticket Status Now</button>
              </div>
            ) : (
              <>
                <h2 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Submit an Issue</h2>
                {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', padding: '0.8rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}
                
                <form onSubmit={handleCreateTicket}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Issue Title <span style={{ opacity: 0.5, fontSize: '0.8rem' }}>(Max 20 characters)</span></label>
                  <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Short summary of the issue" required maxLength="20" />
                  
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Description <span style={{ opacity: 0.5, fontSize: '0.8rem' }}>(Max 100 characters)</span></label>
                  <textarea rows="4" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Detailed explanation of the problem..." required maxLength="100"></textarea>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Category</label>
                      <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                        <option value="Bug">Bug</option>
                        <option value="Feature">Feature</option>
                        <option value="Billing">Billing</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Priority</label>
                      <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} required>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit Ticket'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Ticket Track Modal */}
      {showTrackModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '100%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto', position: 'relative' }}>
            <button onClick={() => setShowTrackModal(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-color)', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            
            <h2 style={{ marginTop: 0, marginBottom: '1rem' }}>Track Ticket Status</h2>
            
            <form onSubmit={handleTrackTicket} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
              <input type="text" value={trackInputId} onChange={e => setTrackInputId(e.target.value)} placeholder="Enter Ticket ID..." required style={{ margin: 0 }} />
              <button type="submit" className="btn btn-primary" disabled={trackLoading}>{trackLoading ? 'Searching...' : 'Track'}</button>
            </form>

            {trackError && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', borderLeft: '4px solid var(--danger-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontWeight: 500 }}>{trackError}</div>}
            {notification && showTrackModal && (
              <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', borderLeft: '4px solid var(--primary-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem', animation: 'fadeIn 0.3s ease-out' }}>
                <span style={{ fontSize: '1.2rem' }}>🔔</span>
                <div>
                  <strong>{notification.title}</strong>
                  <div style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>{notification.message}</div>
                </div>
              </div>
            )}

            {trackData && (
              <div style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem' }}>{trackData.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.6, fontFamily: 'monospace' }}>ID: {trackData._id}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)' }}>{trackData.category}</span>
                    <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)' }}>{trackData.priority}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1.5rem', background: 'rgba(0,0,0,0.03)', padding: '1.5rem', borderRadius: '12px' }}>
                  <div>
                    <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Ticket Progress</p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', margin: '0 1rem' }}>
                      <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '4px', background: 'var(--border-color)', transform: 'translateY(-50%)', zIndex: 0, borderRadius: '4px' }}></div>
                      <div style={{ position: 'absolute', top: '50%', left: '0', width: `${['Open', 'In Progress', 'Resolved', 'Closed'].indexOf(trackData.status) * 33.33}%`, height: '4px', background: 'var(--primary-color)', transform: 'translateY(-50%)', zIndex: 0, borderRadius: '4px', transition: 'width 0.5s ease-in-out' }}></div>
                      
                      {['Open', 'In Progress', 'Resolved', 'Closed'].map((step, idx) => {
                        const currentIndex = ['Open', 'In Progress', 'Resolved', 'Closed'].indexOf(trackData.status);
                        const isCompleted = idx < currentIndex;
                        const isActive = idx === currentIndex;
                        
                        return (
                          <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, gap: '0.5rem', position: 'relative' }}>
                            <div style={{ 
                              width: '28px', height: '28px', borderRadius: '50%', 
                              background: isCompleted ? 'var(--success-color)' : isActive ? 'var(--primary-color)' : 'var(--card-bg)',
                              border: `2px solid ${isCompleted || isActive ? 'transparent' : 'var(--border-color)'}`,
                              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontWeight: 'bold', fontSize: '0.8rem',
                              boxShadow: isActive ? '0 0 0 4px rgba(59, 130, 246, 0.2)' : 'none',
                              transition: 'all 0.3s'
                            }}>
                              {isCompleted ? '✓' : idx + 1}
                            </div>
                            <span style={{ 
                              fontSize: '0.75rem', fontWeight: isActive || isCompleted ? 600 : 400,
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

                  <div style={{ display: 'flex', gap: '2rem' }}>
                    <div>
                      <p style={{ margin: '0 0 0.2rem 0', fontSize: '0.8rem', opacity: 0.7 }}>Current Status</p>
                      <span style={{ fontWeight: 600, color: 'var(--primary-color)', fontSize: '1.1rem' }}>{trackData.status}</span>
                    </div>
                    <div>
                      <p style={{ margin: '0 0 0.2rem 0', fontSize: '0.8rem', opacity: 0.7 }}>Assigned Agent</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', boxShadow: 'var(--shadow-sm)' }}>
                          {trackData.assignedAgent && trackData.assignedAgent.name ? trackData.assignedAgent.name.charAt(0) : '?'}
                        </div>
                        {trackData.assignedAgent && trackData.assignedAgent.name ? trackData.assignedAgent.name : 'Waiting for assignment'}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>Description</h4>
                  <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.9rem', lineHeight: '1.5', opacity: 0.8 }}>{trackData.description}</p>
                </div>

                <div>
                  <h4 style={{ margin: '0 0 1rem 0' }}>Admin Comments & Updates</h4>
                  {trackData.comments.length === 0 ? (
                    <p style={{ opacity: 0.5, fontSize: '0.9rem', fontStyle: 'italic' }}>No updates from admin yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {trackData.comments.map((c, i) => (
                        <div key={i} style={{ padding: '1rem', background: 'var(--card-bg)', borderLeft: '4px solid var(--primary-color)', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <strong style={{ fontSize: '0.9rem' }}>{c.author}</strong>
                            <span style={{ fontSize: '0.75rem', opacity: 0.6 }}>{new Date(c.createdAt).toLocaleString()}</span>
                          </div>
                          <p style={{ margin: 0, fontSize: '0.9rem' }}>{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Notification Toast */}
      {notification && (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', background: 'var(--card-bg)', borderLeft: '4px solid var(--primary-color)', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', zIndex: 1000, maxWidth: '350px', animation: 'slideIn 0.3s ease-out' }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🔔 {notification.title}
          </h4>
          <p style={{ margin: 0, fontSize: '0.95rem', opacity: 0.9 }}>{notification.message}</p>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => { setNotification(null); openTrackingForNewTicket(); }} style={{ background: 'var(--primary-color)', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>View Ticket</button>
            <button onClick={() => setNotification(null)} style={{ background: 'transparent', color: 'var(--text-color)', border: '1px solid var(--border-color)', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>Dismiss</button>
          </div>
        </div>
      )}

      {/* Global CSS for animations inside the component for simplicity */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default UserLogin;
