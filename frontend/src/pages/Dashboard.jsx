import { useState, useEffect } from 'react';
import { getTickets, updateTicketStatus, getAgents, getTicket, addComment } from '../api';

const Dashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [ticketDetails, setTicketDetails] = useState(null);
  const [modalError, setModalError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [now, setNow] = useState(new Date());

  const fetchData = async () => {
    try {
      const [ticketsRes, agentsRes] = await Promise.all([getTickets(), getAgents()]);
      const allTickets = ticketsRes.data;
      let allAgents = agentsRes.data;

      // Dynamically calculate the actual current load to guarantee perfect accuracy
      allAgents = allAgents.map(agent => {
        const actualLoad = allTickets.filter(t => 
          t.assignedAgent && 
          t.assignedAgent._id === agent._id && 
          ['Open', 'In Progress'].includes(t.status)
        ).length;
        return { ...agent, currentLoad: actualLoad };
      });

      setTickets(allTickets);
      setAgents(allAgents);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll every 5s
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearInterval(interval);
      clearInterval(timer);
    };
  }, []);

  const handleStatusChangeInline = async (e, id) => {
    e.stopPropagation();
    try {
      await updateTicketStatus(id, e.target.value);
      fetchData();
      if (selectedTicketId === id && ticketDetails) {
        setTicketDetails({ ...ticketDetails, status: e.target.value });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleModalStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      await updateTicketStatus(selectedTicketId, newStatus);
      const res = await getTicket(selectedTicketId);
      setTicketDetails(res.data);
      fetchData();
    } catch (err) {
      console.error(err);
      setModalError('Failed to update status');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await addComment(selectedTicketId, commentText, 'Admin');
      setCommentText('');
      const res = await getTicket(selectedTicketId);
      setTicketDetails(res.data);
      fetchData();
    } catch (err) {
      console.error(err);
      setModalError('Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const calculateSLA = (deadline) => {
    if (!deadline) return 'N/A';
    const diff = new Date(deadline) - now;
    if (diff <= 0) return 'Expired';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);
    return `${hours}h ${mins}m ${secs}s left`;
  };

  const openTicketModal = async (id) => {
    setSelectedTicketId(id);
    setTicketDetails(null);
    setModalError('');
    try {
      const res = await getTicket(id);
      setTicketDetails(res.data);
    } catch (err) {
      console.error(err);
      setModalError('Failed to load ticket information. The ticket might have been deleted.');
    }
  };

  const closeTicketModal = () => {
    setSelectedTicketId(null);
    setTicketDetails(null);
    setCommentText('');
  };

  return (
    <div>
      {/* Agents Load Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {agents.map(agent => (
          <div key={agent._id} className="glass-panel card-hover" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>{agent.name}</h3>
              <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)' }}>
                {agent.currentLoad} / {agent.maxLoad}
              </span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'var(--border-color)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${(agent.currentLoad / agent.maxLoad) * 100}%`, 
                height: '100%', 
                background: agent.currentLoad >= agent.maxLoad ? 'var(--danger-color)' : 'linear-gradient(90deg, var(--primary-color), var(--primary-hover))', 
                borderRadius: '999px', 
                transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)' 
              }}></div>
            </div>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', opacity: 0.7, textAlign: 'right' }}>
              {agent.currentLoad >= agent.maxLoad ? 'Full Capacity' : 'Available'}
            </p>
          </div>
        ))}
      </div>

      {/* Tickets Table */}
      <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
        <h2 style={{ marginTop: 0, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '8px', height: '24px', background: 'var(--primary-color)', borderRadius: '4px', display: 'inline-block' }}></span>
          Active Tickets
        </h2>
        
        <table className="styled-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '1rem' }}>Ticket details</th>
              <th style={{ textAlign: 'left', padding: '1rem' }}>Category</th>
              <th style={{ textAlign: 'left', padding: '1rem' }}>Priority</th>
              <th style={{ textAlign: 'left', padding: '1rem' }}>Assigned Agent</th>
              <th style={{ textAlign: 'left', padding: '1rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr 
                key={ticket._id} 
                onClick={(e) => {
                  if (e.target.tagName.toLowerCase() === 'select') return;
                  openTicketModal(ticket._id);
                }} 
                style={{ cursor: 'pointer', transition: 'all 0.2s ease', borderBottom: '1px solid var(--border-color)', background: 'var(--card-bg)' }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.01)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <td style={{ padding: '1rem' }}>
                  <div style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{ticket.title}</div>
                  <div style={{ fontSize: '0.85rem', opacity: 0.6, marginTop: '0.2rem', fontFamily: 'monospace' }}>#{ticket._id.substring(0, 8)}...</div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)' }}>
                    {ticket.category}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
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
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600 }}>
                      {ticket.assignedAgent ? ticket.assignedAgent.name.charAt(0) : '?'}
                    </div>
                    {ticket.assignedAgent ? ticket.assignedAgent.name : 'Unassigned'}
                  </div>
                </td>
                <td style={{ padding: '1rem' }} onClick={e => e.stopPropagation()}>
                  <select 
                    value={ticket.status} 
                    onChange={(e) => handleStatusChangeInline(e, ticket._id)}
                    style={{ margin: 0, padding: '0.5rem', fontSize: '0.9rem' }}
                  >
                    <option value="Open">🟢 Open</option>
                    <option value="In Progress">⏳ In Progress</option>
                    <option value="Resolved">✅ Resolved</option>
                    <option value="Closed">🔒 Closed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tickets.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.5 }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
            <p>No active tickets right now!</p>
          </div>
        )}
      </div>

      {/* Admin Ticket Details Modal */}
      {selectedTicketId && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
          <div className="glass-panel" style={{ padding: '0', width: '100%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', position: 'relative', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem 2.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'var(--bg-color)', zIndex: 10 }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Ticket Details</h2>
              <button onClick={closeTicketModal} style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)', fontSize: '1.2rem', cursor: 'pointer', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>×</button>
            </div>
            
            <div style={{ padding: '2.5rem' }}>
              {modalError ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--danger-color)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                  <p>{modalError}</p>
                  <button onClick={() => openTicketModal(selectedTicketId)} className="btn" style={{ marginTop: '1rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)' }}>Try Again</button>
                </div>
              ) : !ticketDetails ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>Loading ticket information...</div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                      <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '2.2rem', lineHeight: '1.2' }}>{ticketDetails.title}</h2>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <p style={{ margin: 0, opacity: 0.6, fontFamily: 'monospace', fontSize: '1.1rem', background: 'rgba(0,0,0,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Ticket #{ticketDetails._id}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', padding: '0.2rem 0.8rem', borderRadius: '99px', fontSize: '0.9rem', fontWeight: 600 }}>
                          ⏱️ SLA: {calculateSLA(ticketDetails.slaDeadline)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem', marginBottom: '2rem', padding: '1.5rem', background: 'rgba(0,0,0,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Category</p>
                      <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)' }}>{ticketDetails.category}</span>
                    </div>
                    <div>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Priority</p>
                      <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)' }}>{ticketDetails.priority}</span>
                    </div>
                    <div>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Assigned Agent</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>
                          {ticketDetails.assignedAgent ? ticketDetails.assignedAgent.name.charAt(0) : '?'}
                        </div>
                        {ticketDetails.assignedAgent ? ticketDetails.assignedAgent.name : 'Unassigned'}
                      </div>
                    </div>
                    <div>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', opacity: 0.7, fontWeight: 600, textTransform: 'uppercase' }}>Status</p>
                      <select value={ticketDetails.status} onChange={handleModalStatusChange} style={{ margin: 0, padding: '0.4rem 0.5rem', width: 'auto', fontSize: '0.9rem', background: 'var(--card-bg)' }}>
                        <option value="Open">🟢 Open</option>
                        <option value="In Progress">⏳ In Progress</option>
                        <option value="Resolved">✅ Resolved</option>
                        <option value="Closed">🔒 Closed</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem', color: 'var(--primary-color)' }}>Description</h3>
                    <p style={{ lineHeight: '1.7', whiteSpace: 'pre-wrap', fontSize: '1.05rem', opacity: 0.9 }}>{ticketDetails.description}</p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                    {/* Assignment History Timeline */}
                    <div>
                      <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: 'var(--primary-color)' }}>History Timeline</h3>
                      <div style={{ position: 'relative', paddingLeft: '1.5rem', borderLeft: '2px solid var(--border-color)' }}>
                        {ticketDetails.history && ticketDetails.history.map((h, i) => (
                          <div key={i} style={{ position: 'relative', marginBottom: '1.5rem' }}>
                            <div style={{ position: 'absolute', left: '-1.85rem', top: '0.2rem', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary-color)', border: '2px solid var(--card-bg)' }}></div>
                            <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: '0.2rem' }}>{new Date(h.date).toLocaleString()}</div>
                            <div style={{ fontSize: '0.95rem' }}><strong style={{ color: 'var(--primary-color)' }}>{h.user}</strong>: {h.action}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Admin Comments */}
                    <div>
                      <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: 'var(--primary-color)' }}>Pass Comment to User</h3>
                      <form onSubmit={handleAddComment} style={{ marginBottom: '2rem' }}>
                        <textarea 
                          rows="3" 
                          placeholder="Type a notification comment to the user..."
                          value={commentText}
                          onChange={e => setCommentText(e.target.value)}
                          style={{ marginBottom: '1rem', background: 'var(--card-bg)' }}
                        ></textarea>
                        <button type="submit" className="btn btn-primary" disabled={submittingComment || !commentText.trim()} style={{ width: '100%' }}>
                          {submittingComment ? 'Sending...' : 'Send Notification Comment'}
                        </button>
                      </form>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {!ticketDetails.comments || ticketDetails.comments.length === 0 ? (
                          <p style={{ opacity: 0.5, fontStyle: 'italic', fontSize: '0.9rem' }}>No comments sent yet.</p>
                        ) : (
                          ticketDetails.comments.map((c, i) => (
                            <div key={i} style={{ padding: '1rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderLeft: '3px solid var(--primary-color)', borderRadius: '8px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', opacity: 0.7, fontSize: '0.8rem' }}>
                                <strong style={{ color: 'var(--primary-color)' }}>{c.author}</strong>
                                <span>{c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now'}</span>
                              </div>
                              <p style={{ margin: 0, fontSize: '0.95rem' }}>{c.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
