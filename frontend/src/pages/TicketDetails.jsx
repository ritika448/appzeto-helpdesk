import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTicket, updateTicketStatus, addComment } from '../api';

const TicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const fetchTicket = async () => {
    try {
      const res = await getTicket(id);
      setTicket(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      await updateTicketStatus(id, newStatus);
      fetchTicket();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await addComment(id, commentText, 'Admin');
      setCommentText('');
      fetchTicket();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading ticket...</div>;
  if (!ticket) return <div style={{ textAlign: 'center', padding: '3rem' }}>Ticket not found.</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate('/admin')} className="btn" style={{ marginBottom: '1.5rem', background: 'var(--primary-light)', color: 'var(--primary-color)' }}>
        ← Back to Dashboard
      </button>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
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
          <div>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', opacity: 0.7 }}>Assigned Agent</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>
                {ticket.assignedAgent ? ticket.assignedAgent.name.charAt(0) : '?'}
              </div>
              {ticket.assignedAgent ? ticket.assignedAgent.name : 'Unassigned'}
            </div>
          </div>
          <div>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', opacity: 0.7 }}>Status</p>
            <select 
              value={ticket.status} 
              onChange={handleStatusChange}
              style={{ margin: 0, padding: '0.5rem', width: 'auto' }}
            >
              <option value="Open">🟢 Open</option>
              <option value="In Progress">⏳ In Progress</option>
              <option value="Resolved">✅ Resolved</option>
              <option value="Closed">🔒 Closed</option>
            </select>
          </div>
        </div>

        <div>
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Description</h3>
          <p style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{ticket.description}</p>
        </div>

        <div style={{ marginTop: '3rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Admin Comments</h3>
          <form onSubmit={handleAddComment} style={{ marginBottom: '2rem' }}>
            <textarea 
              rows="3" 
              placeholder="Write a comment or update for the user..."
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              style={{ marginBottom: '1rem' }}
            ></textarea>
            <button type="submit" className="btn btn-primary" disabled={submittingComment || !commentText.trim()}>
              {submittingComment ? 'Sending...' : 'Send Notification Comment'}
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {!ticket.comments || ticket.comments.length === 0 ? (
              <p style={{ opacity: 0.5 }}>No comments yet.</p>
            ) : (
              ticket.comments.map((c, i) => (
                <div key={i} style={{ padding: '1rem', background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', opacity: 0.7, fontSize: '0.9rem' }}>
                    <strong>{c.author}</strong>
                    <span>{c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now'}</span>
                  </div>
                  <p style={{ margin: 0 }}>{c.text}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default TicketDetails;
