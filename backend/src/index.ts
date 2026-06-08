import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';

// Load environment variables
dotenv.config();
console.log("Loaded CONTRACT_ADDRESS:", process.env.CONTRACT_ADDRESS);

import connectDB from './config/db';
connectDB();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.send('<h1>Welcome to the ZKBSecureAuth Backend API</h1><p>The server is running successfully!</p><p>Check <a href="/health">/health</a> for server status.</p>');
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'ZKQSecureAuth backend is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});