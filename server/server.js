import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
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

// Load root environment variables first, then support the legacy config/env location.
dotenv.config({ path: path.join(__dirname, '..', '.env'), quiet: true });
dotenv.config({ path: path.join(__dirname, '..', 'config', 'env', '.env'), quiet: true });

const app = express();

// Middleware - CORS MUST be first
// Configure CORS to allow requests from frontend
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  'https://elective-selection-system.onrender.com',
  'https://major-project-egs.onrender.com'
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

app.use(express.json({ limit: '10mb' })); // Increased limit for base64 images
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  const distPath = path.join(__dirname, '../dist');
  const indexExists = fs.existsSync(path.join(distPath, 'index.html'));
  const assetsExists = fs.existsSync(path.join(distPath, 'assets'));
  
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    build: {
      distFolder: fs.existsSync(distPath),
      indexHtml: indexExists,
      assetsFolder: assetsExists
    },
    environment: process.env.NODE_ENV || 'development'
  });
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

// Add logging for debugging
app.use((req, res, next) => {
  if (!req.path.startsWith('/api')) {
    console.log(`📁 Serving: ${req.method} ${req.path}`);
  }
  next();
});

// Serve static files with proper error handling
app.use(express.static(distPath, {
  maxAge: '1d',
  etag: true,
  lastModified: true,
  setHeaders: (res, path) => {
    // Don't cache index.html
    if (path.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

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
      console.error('Error serving index.html:', err);
      res.status(500).send('Error loading application');
    }
  });
});

// Error handling middleware (only for API routes)
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Only send JSON for API requests
  if (req.path.startsWith('/api')) {
    res.status(err.status || 500).json({ 
      message: 'Something went wrong!',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  } else {
    // For non-API requests, send plain text
    res.status(500).send('Internal Server Error');
  }
});

// Database connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elective-selection';
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    // Don't exit - allow server to run even if DB is down
    // This prevents Render from showing 503 errors
  }
};

// Start server (only in development or when directly run)
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  
  return app;
};

// Only start server if this file is run directly (not imported)
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer().then((app) => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  }).catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

// Export both the app and the connectDB function
export default app;
export { connectDB };
