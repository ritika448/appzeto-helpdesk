const Ticket = require('../models/Ticket');
const Agent = require('../models/Agent');

exports.createTicket = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    // Manual Validation to complement mongoose
    if (!title || title.length > 20) {
      return res.status(400).json({ error: 'Title cannot exceed 20 characters' });
    }
    if (!description || description.length > 100) {
      return res.status(400).json({ error: 'Description cannot exceed 100 characters' });
    }
    const allowedCategories = ['Bug', 'Feature', 'Billing', 'Other'];
    if (!allowedCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }
    const allowedPriorities = ['Low', 'Medium', 'High', 'Critical'];
    if (!allowedPriorities.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority' });
    }

    // Auto-assignment logic
    // Find agent with currentLoad < maxLoad, ordered by currentLoad ascending
    const availableAgent = await Agent.findOne({ $expr: { $lt: ['$currentLoad', '$maxLoad'] } })
                                      .sort({ currentLoad: 1 });

    const ticketData = {
      title,
      description,
      category,
      priority,
      history: [{ action: 'Created', user: 'System' }]
    };

    if (availableAgent) {
      ticketData.assignedAgent = availableAgent._id;
      ticketData.status = 'In Progress'; // Or 'Open' depending on interpretation
      ticketData.history.push({ action: `Assigned to ${availableAgent.name}`, user: 'System' });
      
      // Update agent load
      availableAgent.currentLoad += 1;
      await availableAgent.save();
    }

    const ticket = new Ticket(ticketData);
    await ticket.save();

    res.status(201).json(ticket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find().populate('assignedAgent').sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getAgents = async (req, res) => {
  try {
    const agents = await Agent.find();
    res.json(agents);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateTicketStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const ticket = await Ticket.findById(id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    // Decrease agent load if resolved or closed
    if (['Resolved', 'Closed'].includes(status) && !['Resolved', 'Closed'].includes(ticket.status) && ticket.assignedAgent) {
      const agent = await Agent.findById(ticket.assignedAgent);
      if (agent && agent.currentLoad > 0) {
        agent.currentLoad -= 1;
        await agent.save();
      }
    }

    ticket.status = status;
    ticket.history.push({ action: `Status changed to ${status}`, user: 'User' });
    await ticket.save();

    res.json(ticket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getTicketById = async (req, res) => {
  try {
    const { id } = req.params;
    const ticket = await Ticket.findById(id).populate('assignedAgent');
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, author } = req.body;
    
    if (!text) return res.status(400).json({ error: 'Comment text is required' });

    const ticket = await Ticket.findById(id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    ticket.comments.push({ text, author: author || 'Admin' });
    ticket.history.push({ action: 'Comment added', user: author || 'Admin' });
    await ticket.save();

    res.json(ticket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};
