const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cicd-audit', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/audits', require('./routes/audits'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/schedules', require('./routes/schedules'));

// Initialize scheduler
const scheduler = require('./services/scheduler');
scheduler.initializeSchedules();

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CI/CD Audit Tool API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

