# Render Deployment Guide

## Quick Start

### Step 1: Prepare Your GitHub Repository
Your code is already on GitHub at: `https://github.com/majorprojectegs/Elective-Selection-System`

### Step 2: Connect to Render

1. Go to [render.com](https://render.com)
2. Sign in with GitHub account (majorprojectegs)
3. Click "New +" → "Web Service"
4. Select repository: `Elective-Selection-System`
5. Configure:
   - **Name**: `elective-selection-system`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `node simple-server.cjs`
   - **Plan**: Free (or paid if you want better performance)

### Step 3: Set Environment Variables

In Render dashboard, go to "Environment" and add these variables:

| Key | Value | Example |
|-----|-------|---------|
| `NODE_ENV` | `production` | `production` |
| `MONGODB_URI` | Your MongoDB Atlas URL | `mongodb+srv://username:password@cluster.mongodb.net/elective-system?retryWrites=true&w=majority` |
| `JWT_SECRET` | Random secure string (32+ chars) | `your-super-secret-key-2025-production` |
| `VITE_API_BASE_URL` | Your Render backend URL | `https://elective-selection-system.onrender.com/api` |

### Step 4: MongoDB Setup (If Not Already Done)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user with strong password
4. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/elective-system...`
5. Copy this to `MONGODB_URI` on Render

### Step 5: Deploy

- Render will auto-deploy when you push to GitHub main branch
- Or click "Manual Deploy" in Render dashboard
- Monitor deployment logs in Render

---

## Verification Steps

After deployment completes:

### 1. Check Health Endpoint
```
curl https://elective-selection-system.onrender.com/api/health
```
Should return: `{"status":"OK","message":"Server is running"}`

### 2. Check Logs
Go to Render dashboard → Logs tab to see:
- ✓ "Connected to MongoDB"
- ✓ "Server running on port 5000"

### 3. Test Frontend
Visit: `https://elective-selection-system.onrender.com/`
Should load the React app

### 4. Test Login
Try logging in with test credentials

---

## Troubleshooting

### Deployment Failed

**Check logs** in Render dashboard:

1. **"simple-server.cjs not found"**
   - File exists now ✓
   - Make sure you pushed to GitHub

2. **"MONGODB_URI not configured"**
   - Add it to environment variables
   - Verify format is correct
   - Check MongoDB Atlas network access

3. **"Cannot find module"**
   - Run `npm install` locally to check
   - Ensure all dependencies in package.json

### App Loads But No Data

1. Check `MONGODB_URI` is set correctly
2. Verify MongoDB Atlas allows Render IP (usually auto)
3. Check Render logs for connection errors

### Login Fails

1. Check `JWT_SECRET` is set
2. Ensure MongoDB is connected
3. Check API endpoints in browser console (F12)

### Email Not Working

- Email is optional, system will log tokens to console
- To enable, add email vars to environment:
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`

---

## Production Best Practices

### Security
- [ ] Change `JWT_SECRET` to random secure string
- [ ] Use strong MongoDB password
- [ ] Keep secrets out of GitHub (use Render env vars only)

### Monitoring
- [ ] Check Render logs regularly
- [ ] Set up error notifications
- [ ] Monitor database usage on MongoDB Atlas

### Database
- [ ] Backup MongoDB regularly
- [ ] Monitor connection limits
- [ ] Use IP whitelist on MongoDB Atlas

### Performance
- [ ] Monitor free tier resource limits
- [ ] Consider upgrading if high traffic
- [ ] Cache frequently accessed data

---

## Database Seeding (First Time Setup)

If you need to seed initial data:

### Option 1: Via Render SSH (Free tier limited)
```bash
# SSH into your Render instance
# Run seeding script
node scripts/database/seed.js
```

### Option 2: Manually via MongoDB Compass
1. Download MongoDB Compass
2. Connect with your MongoDB URI
3. Create collections manually if needed

### Option 3: Add Init Script
Add to your startup sequence (advanced)

---

## Useful Commands

```bash
# Test build locally
npm run build

# Test server locally
npm start

# Check for errors
npm run lint

# Push to GitHub (auto-deploys)
git push origin main

# View live logs
# Done in Render dashboard → Logs
```

---

## Important Links

- **Render Dashboard**: https://dashboard.render.com
- **MongoDB Atlas**: https://cloud.mongodb.com
- **Project Repository**: https://github.com/majorprojectegs/Elective-Selection-System
- **Render Docs**: https://render.com/docs

---

## Need Help?

1. Check Render logs for specific errors
2. Verify all environment variables are set
3. Test locally: `npm run build && npm start`
4. Check MongoDB Atlas is accessible
5. Review your code for hardcoded URLs/ports

---

**Last Updated**: December 7, 2025
