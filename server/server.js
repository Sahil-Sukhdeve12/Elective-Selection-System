import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import electiveRoutes from './routes/electives.js';
import userRoutes from './routes/users.js';
import studentRoutes from './routes/students.js';
import systemConfigRoutes from './routes/systemConfig.js';
import notificationRoutes from './routes/notifications.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from config/env folder
dotenv.config({ path: path.join(__dirname, '..', 'config', 'env', '.env'), quiet: true });

const app = express();

// Middleware
// Configure CORS to allow requests from frontend
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests from FRONTEND_URL or from same origin
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      'https://elective-selection-system-w1ti.onrender.com',
      'http://localhost:5173',
      'http://localhost:3000',
      undefined // for same-origin requests
    ];
    
    if (allowedOrigins.includes(origin) || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' })); // Increased limit for base64 images
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/electives', electiveRoutes);
app.use('/api/users', userRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/system-config', systemConfigRoutes);
app.use('/api/notifications', notificationRoutes);

// Serve static files from the React app build directory
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Catch-all middleware: Serve React app for all non-API routes
app.use((req, res, next) => {
  // Don't interfere with API requests
  if (req.path.startsWith('/api')) {
    return next();
  }
  
  // Serve React app
  const indexPath = path.join(distPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({ error: 'Application not found' });
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Database connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elective-selection';
    await mongoose.connect(mongoURI);
  } catch (error) {
    process.exit(1);
  }
};

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  
  app.listen(PORT, () => {
    // Server started
  });
};

startServer();

export default app;
