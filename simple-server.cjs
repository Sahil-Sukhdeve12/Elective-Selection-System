/**
 * Simple Node.js server entry point for Render deployment
 * This file starts the Express server with proper production configuration
 */

require('dotenv').config({ 
  path: require('path').join(__dirname, 'config', 'env', '.env.production')
});

const app = require('./server/server.js').default;

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🗄️  MongoDB: ${process.env.MONGODB_URI ? 'Connected' : 'Not configured'}\n`);
});
