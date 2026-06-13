const mongoose = require('mongoose');
const Agent = require('./models/Agent');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/appzeto-helpdesk');

const agents = [
  { name: 'Riya', maxLoad: 3 },
  { name: 'Karan', maxLoad: 3 },
  { name: 'Ali', maxLoad: 3 }
];

const seedDB = async () => {
  await Agent.deleteMany({});
  await Agent.insertMany(agents);
  console.log('Database seeded with agents');
  mongoose.connection.close();
};

seedDB();
