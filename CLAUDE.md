# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Frontend (React + Vite + TypeScript):**
- `npm install` - Install frontend dependencies
- `npm run dev` - Start development server (usually localhost:5173)
- `npm run build` - Build for production
- `npm run preview` - Preview production build

**Backend (Express + Firebase Admin):**
- `cd backend && npm install` - Install backend dependencies
- `cd backend && npm start` or `cd backend && node index.js` - Start backend server (port 8080)

**Environment Setup:**
- Frontend requires `GEMINI_API_KEY` in `.env.local`
- Backend requires `serviceAccountKey.json` Firebase service account file in `backend/` directory
- Backend uses `GOOGLE_APPLICATION_CREDENTIALS` env var pointing to service account key

**Docker Deployment:**
- `docker-compose up -d` - Build and start the application in detached mode
- `docker-compose up --build` - Rebuild and start the application
- `docker-compose down` - Stop and remove containers
- `docker-compose logs -f app` - View container logs in real-time
- `docker-compose ps` - Check container status
- `docker-compose restart app` - Restart the application

**Docker Environment Setup:**
1. Copy `.env.docker.example` to `.env` in project root
2. Update `GEMINI_API_KEY` in `.env` file with your actual API key
3. Ensure `backend/serviceAccountKey.json` exists with Firebase credentials
4. Run `docker-compose up --build` to build and start the application
5. Access the application at `http://localhost:8080`
6. To stop: `docker-compose down`

**Docker Architecture:**
- Single container serving both frontend (static files) and backend (API)
- Frontend built during Docker image creation and served from `/app/public`
- Backend runs on port 8080 and serves both API endpoints and static files
- Health checks enabled for container monitoring
- Automatic restart on failure

## Architecture Overview

**Full-Stack Investment Decision Tracking System:**
- Frontend: React SPA with TypeScript, styled with Tailwind CSS classes
- Backend: Express API server with Firebase Firestore integration
- Data flow: Frontend form → Backend API (`/investments`) → Firestore collection

**Key Components:**
- `InvestmentEntryPage`: Main form component with validation and submission logic
- `firebaseService.ts`: API client that calls backend instead of direct Firebase
- `backend/index.js`: Express server handling `/investments` POST endpoint
- Uses predefined constants for investor names, companies, scoring categories

**Data Architecture:**
- Investment data saved to Firestore `investments` collection
- Includes scoring categories, rationale tags, and confidence levels
- Backend adds server timestamp on submission

**Deployment:**
- Google Cloud Build configuration in `cloudbuild.yaml`
- Deploys to Cloud Run as containerized app at `https://investorhub-711582759542.us-central1.run.app`
- Uses Google Secret Manager for Firebase service account credentials
- Service account stored at `projects/711582759542/secrets/serviceAccountKey`
- Deploy with: `gcloud builds submit --project=myresume-457817 --config=cloudbuild.yaml .`

**Key Files:**
- `constants.ts`: All predefined options (investors, companies, scoring categories)
- `types.ts`: TypeScript interfaces for investment data
- `components/`: Reusable UI components (DropdownSelect, RatingInput, PillButton)