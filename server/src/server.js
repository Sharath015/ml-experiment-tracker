const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const connectDB = require('./config/db');
const experimentRoutes = require('./routes/experimentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Load environment variables from server/.env
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing for the React frontend
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Health check endpoint to verify the server is up
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'ML Experiment & Model Tracker API is running',
  });
});

// Mount experiment CRUD and summary routes
app.use('/api/experiments', experimentRoutes);

// 404 handler and global error middleware (must be registered last)
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB, then start the HTTP server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
