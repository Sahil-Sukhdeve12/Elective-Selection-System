/**
 * Simple Node.js server entry point for Render deployment
 * CommonJS wrapper for ES module server
 */

const path = require('path');
const dotenv = require('dotenv');

// Load production environment variables
dotenv.config({ 
  path: path.join(__dirname, 'config', 'env', '.env.production')
});

// Import ES module dynamically
(async () => {
  try {
    const { default: app } = await import('./server/server.js');
    
    const PORT = process.env.PORT || 5000;
    
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️  MongoDB: ${process.env.MONGODB_URI ? 'Connected' : 'Not configured'}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
})();
