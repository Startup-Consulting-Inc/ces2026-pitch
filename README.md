# App Name: PitchHub

PitchHub is a comprehensive investment simulation and tracking platform designed for pitch competitions. It allows judges to evaluate startups, record investment decisions, and analyze results using a structured scoring system.

## Key Features

- **Short Code Authentication:** Judges use a simple 16-character access code for easy login.
- **Dedicated Judge Management:** Admins can manage judge users and generate their personalized links.
- **Company Filtering:** View companies by organization (e.g., Daejeon Metropolitan City, Gangwon Technopark).
- **Investment Tracking:** Real-time scoring and commentary for startup pitches.

---

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:

    ```bash
    npm install
    ```

2. Set the environment variables in a `.env` file (see `.env.example`).
3. Run the app:

    ```bash
    npm run dev
    ```

---

## Backend Setup

The backend handles authentication and investment data storage.

1. Go to the `backend` directory:

    ```bash
    cd backend
    npm install
    ```

2. **Firebase Credentials:** Place your Firebase service account key as `serviceAccountKey.json` in the `backend` directory.
3. **Judge Management:**
    - Update `create-judge-users.js` with the judge emails and names.
    - Run `node create-judge-users.js` to initialize the `users` collection in Firestore.
    - Run `node generate-judge-links.js` to generate short authentication links.
4. **Start the backend server:**

    ```bash
    node index.js
    ```

---

## Deployment with Google Cloud Build & Cloud Run

This project uses `cloudbuild.yaml` for automated deployment to Google Cloud Run.

To deploy, run:

```bash
gcloud builds submit --project=ces2026-483021 --config=cloudbuild.yaml \
  --substitutions=_VITE_FIREBASE_API_KEY="YOUR_API_KEY",_VITE_FIREBASE_MESSAGING_SENDER_ID="YOUR_SENDER_ID",_VITE_FIREBASE_APP_ID="YOUR_APP_ID",_VITE_API_URL="" .
```

This will:

- Build and push the image as `gcr.io/ces2026-483021/pitchhub`
- Deploy to Cloud Run as the service `pitchhub`
- Use Secret Manager for sensitive keys in the backend.

---

## Infrastructure (Terraform)

See the [terraform/README.md](terraform/README.md) for details on provisioning the GCP infrastructure.
