/**
 * Simple Node.js server entry point for Render deployment
 * CommonJS wrapper that loads the ES module server
 * 
 * This file bridges CommonJS and ES modules:
 * - Loads environment variables first
 * - Dynamically imports the ES module Express server
 * - Starts the server on the assigned port
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables BEFORE importing anything else
// Render reads from .env.production when NODE_ENV=production
const envPath = process.env.NODE_ENV === 'production'
  ? path.join(__dirname, 'config', 'env', '.env.production')
  : path.join(__dirname, 'config', 'env', '.env');

dotenv.config({ path: envPath });

console.log(`📁 Loading env from: ${envPath}`);
console.log(`🔧 NODE_ENV: ${process.env.NODE_ENV || 'not set'}`);
console.log(`🔑 MONGODB_URI: ${process.env.MONGODB_URI ? '✓ configured' : '✗ not configured'}`);

// Import and start the ES module server
(async () => {
  try {
    console.log('📦 Loading server module...');
    const { default: app } = await import('./server/server.js');
    
    const PORT = process.env.PORT || 5000;
    
    app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️  MongoDB: ${process.env.MONGODB_URI ? 'Connected' : 'Not configured'}`);
      console.log(`🌐 API Base URL: ${process.env.VITE_API_BASE_URL || 'Not set'}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
})();
