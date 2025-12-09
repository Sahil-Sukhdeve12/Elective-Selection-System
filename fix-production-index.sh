#!/bin/bash
# Run this on Render Shell to fix the roll number index

echo "🔧 Fixing roll number index on production database..."
node scripts/database/fix-rollnumber-index.js
echo "✅ Done! Students can now register with same roll numbers in different sections."
