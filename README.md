# Infantix Care+

**Smart care for every little moment.**

Infantix Care+ is an AI-powered baby care assistant that helps parents track, understand, and optimize their baby's daily routine using analytics, insights, and intelligent guidance — inside a calm, premium, modern UI.

## Features

### Core Tracking Modules
- **Feeding Tracker**: Log nursing, bottle, and solids with timer and analytics
- **Diaper Tracker**: Track wet, dirty, and mixed diapers with pattern insights
- **Sleep Tracker**: Monitor naps and night sleep with timeline visualization
- **Growth Tracker**: Record weight, height, and head circumference with percentile charts
- **Cry Analyzer**: AI-powered cry classification (hunger, sleepiness, discomfort, pain, colic)
- **Vaccination Manager**: Track vaccination schedules and due dates
- **Parent Guide**: AI-powered Q&A for parenting questions
- **Reminders & Alerts**: Smart reminders based on baby's patterns

### Analytics & Insights
- **Dashboard**: Comprehensive analytics with daily averages, trends, and AI insights
- **Calendar Views**: Month-by-month calendar with day-wise detail modals
- **Pattern Recognition**: Compare today's data with rolling averages
- **AI Assistant**: Floating chat assistant for guidance and navigation

### Multi-Baby Support
- Manage multiple baby profiles
- Switch between babies seamlessly
- Age calculation and age-based recommendations

## Tech Stack

### Frontend
- React 18 + TypeScript (strict mode)
- Vite (React SPA)
- Tailwind CSS + CSS Modules
- React Query (server state)
- React Router v6 (routing)
- Recharts (analytics charts)
- Framer Motion (animations)
- Lucide React (icons)

### Backend
- Node.js + TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- JWT authentication (bcrypt)
- Zod (validation)
- Helmet + CORS + rate limiting

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE infantix_care;
```

2. Configure environment variables in `backend/.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/infantix_care?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-this"
PORT=5000
NODE_ENV=development

# Optional: AI API keys
OPENAI_API_KEY=""
```

3. Run Prisma migrations:
```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

4. (Optional) Seed initial data:
```bash
npx prisma db seed
```

### 3. Start Development Servers

From the root directory:
```bash
npm run dev
```

Or start separately:
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

- Backend API: http://localhost:5000
- Frontend App: http://localhost:5173

### 4. First-Time Setup

1. Register a new account at http://localhost:5173
2. Create your first baby profile
3. Start logging feeding, diaper, and sleep sessions
4. Explore the Dashboard for insights

## Testing

```bash
# Run all tests
npm test

# Backend tests only
cd backend && npm test

# Frontend tests only
cd frontend && npm test
```

## Building for Production

```bash
# Build both frontend and backend
npm run build

# Backend build output: backend/dist/
# Frontend build output: frontend/dist/
```

## Project Structure

```
infantix-care-plus/
├── backend/
│   ├── src/
│   │   ├── routes/          # API route handlers
│   │   ├── controllers/     # Business logic
│   │   ├── services/        # AI services, utilities
│   │   ├── middlewares/    # Auth, validation
│   │   ├── config/           # Configuration
│   │   └── types/           # TypeScript types
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── migrations/     # Migration files
│   └── tests/              # Backend tests
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Route pages
│   │   ├── context/        # React context (auth, baby)
│   │   ├── hooks/          # Custom hooks
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utilities
│   └── public/             # Static assets
└── README.md
```

## AI Configuration

The app includes AI-ready services that can be enhanced with real AI APIs:

1. **Cry Analyzer**: Currently uses rule-based classification. To use real AI:
   - Add `OPENAI_API_KEY` to `backend/.env`
   - Update `backend/src/services/cryAnalysisService.ts`

2. **Parent Guide**: Currently uses template-based responses. To use real AI:
   - Add `OPENAI_API_KEY` to `backend/.env`
   - Update `backend/src/services/guideService.ts`

3. **AI Assistant**: Currently uses rule-based responses. To use real AI:
   - Add `OPENAI_API_KEY` to `backend/.env`
   - Update `backend/src/services/aiAssistantService.ts`

## Environment Variables

### Backend (.env)
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for access tokens
- `JWT_REFRESH_SECRET`: Secret for refresh tokens
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)
- `OPENAI_API_KEY`: Optional AI API key

### Frontend (.env)
- `VITE_API_URL`: Backend API URL (default: http://localhost:5000)

## Security Notes

- All passwords are hashed with bcrypt
- JWT tokens expire after 24 hours (configurable)
- CORS is configured for frontend origin
- Helmet.js provides security headers
- Rate limiting prevents abuse
- Input validation with Zod

## License

Private project - All rights reserved

## Support

For issues or questions, please refer to the project documentation or contact the development team.

---

**Disclaimer**: Infantix Care+ offers guidance but is not a medical diagnosis tool. Please consult your pediatrician for medical concerns.

