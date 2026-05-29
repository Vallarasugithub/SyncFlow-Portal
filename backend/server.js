require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const delayMiddleware = require('./middleware/delay');

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());
app.use(delayMiddleware); // applies ?delay=XXXX to all routes

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/records', require('./routes/record.routes'));

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'API is running ', status: 'OK' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
});