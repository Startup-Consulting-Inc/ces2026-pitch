# App Name: InvestorHub

InvestorHub is a comprehensive investment simulation and tracking platform designed for pitch competitions, investor training, or internal investment decision management. It allows users to evaluate startups, record investment decisions, and analyze results using a structured scoring system.

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Backend Setup

1. Go to the `backend` directory:
   `cd backend`
2. Place your Firebase service account key as `serviceAccountKey.json` in the `backend` directory. You can generate this from the Firebase Console (Project Settings > Service Accounts > Generate new private key).
3. Install backend dependencies (if not already):
   `npm install`
4. Make sure your backend code uses the correct Firestore database name. If you have a non-default database (like `investorhub`), ensure this line is present in `backend/index.js`:
   ```js
   const db = admin.firestore(admin.app(), 'investorhub');
   ```
   And set your collection name as needed:
   ```js
   const INVESTMENTS_COLLECTION = 'investments';
   ```
5. Start the backend server:
   `node index.js`

The backend will run on port 4000 by default. The frontend will POST investment data to `http://localhost:4000/investments`.

---

## Investment Entry Form Logic

- **Investor Name:** This field is hidden from users. All investment entries are stored with `"investorName": "1"` by default.
- **Company Name:** User must select a company from the dropdown.
- **Scoring Categories:**
  - 7 core categories are scored from 0–10.
  - The "Innovation and Industry/Social Impact" category is scored from 0–30 (in steps of 3), with a default value of 15.
- **Investment Amount:** Must be zero or a positive number, up to the configured maximum.
- **Rationale:** Users can select predefined tags and add custom reasoning.
- **Confidence Level:** Scored from 0–10.

---

## Deployment with Google Cloud Build & Cloud Run

This project uses a `cloudbuild.yaml` for automated deployment. The build will:
- Build a Docker image for the app
- Push it to Google Container Registry
- Deploy it to Cloud Run in the `myresume-457817` project

To deploy, run:

```sh
gcloud builds submit --config=cloudbuild.yaml .
```

This will:
- Build and push the image as `gcr.io/myresume-457817/investorhub`
- Deploy to Cloud Run in region `us-central1` as the service `investorhub`
- Use the service account `711582759542-compute@developer.gserviceaccount.com`
- Allow unauthenticated access

Make sure you have the Cloud SDK installed, are authenticated, and have the Cloud Build and Cloud Run APIs enabled.

---
