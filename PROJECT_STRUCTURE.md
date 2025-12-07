# 📁 Project Structure

This document describes the organized folder structure of the Elective Management System.

## 🗂️ Root Directory Structure

```
project/
├── 📄 index.html              # Main HTML entry point
├── 📄 package.json            # Dependencies and scripts
├── 📄 readme.md               # Main project documentation
├── 📄 PROJECT_STRUCTURE.md    # This file
│
├── 📁 config/                 # All configuration files
│   ├── 📁 build/              # Build tool configurations
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   ├── postcss.config.js
│   │   └── eslint.config.js
│   │
│   ├── 📁 typescript/         # TypeScript configurations
│   │   ├── tsconfig.json
│   │   ├── tsconfig.app.json
│   │   └── tsconfig.node.json
│   │
│   ├── 📁 env/                # Environment variables
│   │   ├── .env
│   │   ├── .env.development
│   │   ├── .env.production
│   │   └── .env.example
│   │
│   ├── Procfile.render        # Render deployment config
│   ├── render.yaml            # Render configuration
│   └── vercel.json            # Vercel deployment config
│
├── 📁 docs/                   # Documentation
│   └── 📁 guides/
│       ├── DEPLOYMENT_GUIDE.md
│       └── DEPLOYMENT_STATUS.md
│
├── 📁 scripts/                # Utility scripts
│   └── 📁 database/           # Database management scripts
│       ├── seed.js            # Database seeding
│       ├── seed-with-sections.js
│       └── export-users.js    # Export user data
│
├── 📁 server/                 # Backend server
│   ├── server.js              # Main server file
│   │
│   ├── 📁 models/             # Database models
│   │   ├── User.js
│   │   ├── Elective.js
│   │   ├── StudentElective.js
│   │   ├── ElectiveFeedback.js
│   │   ├── FeedbackTemplate.js
│   │   ├── FeedbackResponse.js
│   │   ├── SystemConfig.js
│   │   ├── Syllabus.js
│   │   ├── Track.js
│   │   └── Alert.js
│   │
│   ├── 📁 routes/             # API routes
│   │   ├── auth.js
│   │   ├── electives.js
│   │   ├── users.js
│   │   ├── students.js
│   │   └── systemConfig.js
│   │
│   └── 📁 middleware/         # Express middleware
│       └── auth.js
│
├── 📁 src/                    # Frontend source code
│   ├── App.tsx                # Main React component
│   ├── main.tsx               # Application entry point
│   ├── index.css              # Global styles
│   │
│   ├── 📁 components/         # Reusable React components
│   │   ├── 📁 common/         # Shared components
│   │   └── 📁 layout/         # Layout components (Navbar, etc.)
│   │
│   ├── 📁 contexts/           # React Context providers
│   │   ├── AuthContext.tsx
│   │   ├── DataContext.tsx
│   │   ├── ThemeContext.tsx
│   │   ├── NotificationContext.tsx
│   │   └── FeedbackContext.tsx
│   │
│   ├── 📁 pages/              # Page components
│   │   ├── 📁 admin/          # Admin dashboard pages
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── AdminElectives.tsx
│   │   │   ├── AdminStudents.tsx
│   │   │   ├── AdminReports.tsx
│   │   │   ├── AdminAnalytics.tsx
│   │   │   ├── AdminFeedback.tsx
│   │   │   ├── AdminFeedbackResponses.tsx
│   │   │   ├── AdminAlerts.tsx
│   │   │   ├── AdminSyllabus.tsx
│   │   │   ├── AdminSystemManagement.tsx
│   │   │   └── AdminSystemStatus.tsx
│   │   │
│   │   ├── 📁 student/        # Student portal pages
│   │   │   ├── StudentElectiveSelection.tsx
│   │   │   ├── StudentProgress.tsx
│   │   │   └── StudentFeedback.tsx
│   │   │
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── ResetPassword.tsx
│   │
│   ├── 📁 services/           # API service layer
│   │   └── api.ts
│   │
│   └── 📁 utils/              # Utility functions
│       └── seedData.ts
│
└── 📁 api/                    # Alternative API structure
    ├── index.js
    └── package.json

```

## 🔗 Symbolic Links

For tool compatibility, symbolic links are created in the root directory pointing to actual config files:

- `vite.config.ts` → `config/build/vite.config.ts`
- `tsconfig.json` → `config/typescript/tsconfig.json`
- `tsconfig.app.json` → `config/typescript/tsconfig.app.json`
- `tsconfig.node.json` → `config/typescript/tsconfig.node.json`
- `tailwind.config.js` → `config/build/tailwind.config.js`
- `postcss.config.js` → `config/build/postcss.config.js`
- `eslint.config.js` → `config/build/eslint.config.js`
- `.env` → `config/env/.env`

## 📦 NPM Scripts

All npm scripts have been updated to reference the new file locations:

```json
{
  "dev": "vite --config config/build/vite.config.ts",
  "build": "vite build --config config/build/vite.config.ts",
  "lint": "eslint . --config config/build/eslint.config.js",
  "server": "node server/server.js",
  "seed": "node scripts/database/seed.js",
  "seed:sections": "node scripts/database/seed-with-sections.js",
  "export-users": "node scripts/database/export-users.js"
}
```

## 🎯 Benefits of This Structure

1. **Better Organization**: Related files are grouped together
2. **Clear Separation**: Config, scripts, docs, and source code are separated
3. **Easy Navigation**: Logical folder hierarchy makes files easy to find
4. **Maintainability**: Easier to maintain and update specific components
5. **Scalability**: Structure supports project growth
6. **Tool Compatibility**: Symlinks ensure build tools work correctly

## 📝 File Categories

### Configuration Files
- **Build Tools**: Vite, Tailwind, PostCSS, ESLint configs
- **TypeScript**: All tsconfig files
- **Environment**: Environment variable files
- **Deployment**: Render, Vercel configs

### Server Files
- **Main**: server.js (Express server)
- **Models**: MongoDB/Mongoose schemas
- **Routes**: API endpoint handlers
- **Middleware**: Authentication, validation

### Frontend Files
- **Components**: Reusable UI components
- **Pages**: Route-based page components
- **Contexts**: Global state management
- **Services**: API communication layer
- **Utils**: Helper functions

### Documentation
- **Guides**: Deployment and usage guides
- **README**: Project overview

### Scripts
- **Database**: Seeding and data management scripts

## 🚀 Getting Started

After this reorganization, the application works exactly the same way:

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start backend server
npm run server

# Seed database
npm run seed
```

All import paths and references have been updated to work with the new structure!
