import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const getTickets = () => axios.get(`${API_URL}/tickets`);
export const getTicket = (id) => axios.get(`${API_URL}/tickets/${id}`);
export const createTicket = (data) => axios.post(`${API_URL}/tickets`, data);
export const updateTicketStatus = (id, status) => axios.put(`${API_URL}/tickets/${id}/status`, { status });
export const addComment = (id, text, author) => axios.post(`${API_URL}/tickets/${id}/comments`, { text, author });
export const getAgents = () => axios.get(`${API_URL}/tickets/agents`);
