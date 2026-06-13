const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');

router.post('/', ticketController.createTicket);
router.get('/', ticketController.getTickets);
router.get('/agents', ticketController.getAgents); 
router.get('/:id', ticketController.getTicketById);
router.put('/:id/status', ticketController.updateTicketStatus);
router.post('/:id/comments', ticketController.addComment);

module.exports = router;
