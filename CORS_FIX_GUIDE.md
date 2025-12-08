# CORS Fix & Deployment Guide

## Issues Fixed

### 1. CORS Configuration ✅
- **Problem**: Server was allowing `origin: '*'` which causes CORS issues in production
- **Solution**: Updated to whitelist specific origins including your Render deployment URL
- **Changes**: Modified `server/server.js` to include proper origin checking

### 2. Environment Variable Consistency ✅
- **Problem**: Two different production URLs in config files
  - `.env.production`: https://major-project-egs.onrender.com
  - `config/env/.env.production`: https://elective-selection-system.onrender.com
- **Solution**: Standardized to `https://elective-selection-system.onrender.com`
- **Changes**: Updated `.env.production` to match

### 3. Server Initialization ✅
- **Problem**: Server was starting twice (in server.js and simple-server.cjs)
- **Solution**: Fixed export and initialization logic
- **Changes**: 
  - Updated `server/server.js` to only start when directly run
  - Updated `simple-server.cjs` to properly initialize database

## Deployment Steps

### Step 1: Update Render Environment Variables

Go to your Render dashboard and set these environment variables:

```bash
NODE_ENV=production
MONGODB_URI=mongodb+srv://majorprojectegs_db_user:12%40Pass12@cluster1.dyugvlj.mongodb.net/elective-selection-system?retryWrites=true&w=majority&appName=Cluster1
JWT_SECRET=majorprojectegs_jwt_secret_key_production_2024
VITE_API_BASE_URL=https://elective-selection-system.onrender.com/api
FRONTEND_URL=https://elective-selection-system.onrender.com
```

### Step 2: Push Changes to GitHub

```bash
git add .
git commit -m "Fix CORS configuration and environment variables"
git push origin main
```

Render will automatically detect the push and redeploy.

### Step 3: Test the Deployment

1. Open the test file `test-cors.html` in your browser
2. Click "Test Health Endpoint" - should return status OK
3. Click "Test Login" - should return proper error/response
4. Click "Check CORS Headers" - should show CORS is allowed

Or visit: `https://elective-selection-system.onrender.com/api/health`

## Troubleshooting

### If CORS errors persist:

1. **Check the browser console** - what's the exact error message?
   - If it says "Origin not allowed", check that your frontend URL matches one of the allowed origins
   - If it says "credentials mode", make sure you're not sending `credentials: 'include'` in fetch

2. **Check Render logs**:
   - Go to your Render dashboard
   - Click on your service
   - View logs to see if CORS blocking messages appear

3. **Verify environment variables on Render**:
   - Make sure `VITE_API_BASE_URL` is set in Render dashboard
   - Check that it matches your deployed URL

### If you need to add more allowed origins:

Edit `server/server.js` line 25-30:

```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  'https://elective-selection-system.onrender.com',
  'https://major-project-egs.onrender.com',
  'https://your-new-domain.com'  // Add your domain here
];
```

## Testing Locally

To test the CORS fix locally:

1. Start the server:
   ```bash
   npm run server
   ```

2. In another terminal, start the frontend:
   ```bash
   npm run dev
   ```

3. Visit http://localhost:5173 and try to login

## Current Configuration

### Allowed Origins (CORS):
- http://localhost:5173 (Vite dev server)
- http://localhost:3000 (alternative local port)
- http://localhost:5000 (server port)
- https://elective-selection-system.onrender.com (production)
- https://major-project-egs.onrender.com (alternative production)

### API Base URL:
- Production: https://elective-selection-system.onrender.com/api
- Development: http://localhost:5000/api

## Common CORS Errors and Solutions

### Error: "Access-Control-Allow-Origin header is missing"
**Solution**: Origin is not in the allowedOrigins list. Add it to server.js

### Error: "Credentials mode 'include' not supported with wildcard"
**Solution**: Already fixed - we removed wildcard and added specific origins

### Error: "CORS policy: No 'Access-Control-Allow-Origin' header"
**Solution**: Server might not be running or returning an error before CORS middleware

## Files Modified

1. `server/server.js` - CORS configuration
2. `.env.production` - Environment variables
3. `config/render.yaml` - Build command and env vars
4. `simple-server.cjs` - Server initialization
5. `test-cors.html` - NEW test file for debugging

## Next Steps

1. Push changes to GitHub
2. Wait for Render to redeploy (usually 2-5 minutes)
3. Test using the test-cors.html file
4. Try logging in from your deployed website
5. Check Render logs if issues persist

## Support

If you still face CORS issues after following these steps:

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login
4. Check the failed request
5. Look at:
   - Request Headers (especially Origin)
   - Response Headers (especially Access-Control-*)
   - Response status code

Share these details for further debugging.
