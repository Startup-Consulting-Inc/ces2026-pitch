# Firebase Authentication Setup Guide

This guide will walk you through setting up Firebase Authentication for the CES 2026 judge scoring system.

## Prerequisites

- Firebase project ID: `ces2026-87861`
- Access to Firebase Console: https://console.firebase.google.com

---

## Step 1: Firebase Console Setup

### 1.1 Enable Authentication

1. Go to https://console.firebase.google.com
2. Select project `ces2026-87861`
3. Click **Authentication** in the left sidebar
4. Click **Get Started**
5. Click the **Sign-in method** tab
6. Click **Email/Password**
7. Toggle **Enable** on
8. Click **Save**

### 1.2 Create Judge User Accounts

1. Stay in **Authentication** section
2. Click the **Users** tab
3. Click **Add user** button
4. Create first user:
   - Email: `jsong@slventures.io`
   - Password: `Ces2026!`
   - Click **Add user**
5. Create second user:
   - Email: `elee@slventures.io`
   - Password: `Ces2026!`
   - Click **Add user**

✅ You should now see 2 users in the Users list

### 1.3 Setup Firestore Database

1. Click **Firestore Database** in the left sidebar
2. Click **Create database**
3. Select **Start in production mode**
4. Choose location: **us-central** (or match your Cloud Run region)
5. Click **Next** then **Enable**

### 1.4 Configure Firestore Security Rules

1. Once database is created, click the **Rules** tab
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /investments/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

✅ Your Firestore database is now secure and requires authentication

### 1.5 Generate Service Account Key

1. Click the **gear icon** (⚙️) next to Project Overview → **Project settings**
2. Click the **Service accounts** tab
3. Click **Generate new private key**
4. Click **Generate key** in the confirmation dialog
5. A JSON file will download automatically
6. **Important**: Rename this file to `serviceAccountKey.json`
7. Move it to: `/Users/jaeheesong/projects/node/ces2026-pitch/backend/serviceAccountKey.json`

⚠️ **Security Warning**: Never commit this file to git! It's already in `.gitignore`.

### 1.6 Get Firebase Web App Configuration

1. Stay in **Project settings**
2. Scroll down to **Your apps** section
3. If no web app exists, click **Add app** → **Web** (</>) icon
   - App nickname: `CES 2026 Judge Portal`
   - Click **Register app**
4. You'll see the Firebase configuration object. Copy these values:
   - `apiKey`
   - `messagingSenderId`
   - `appId`

---

## Step 2: Update Local Environment Files

### 2.1 Update `.env` File

Open `/Users/jaeheesong/projects/node/ces2026-pitch/.env` and add:

```env
# Firebase Configuration (from Step 1.6)
VITE_FIREBASE_API_KEY=AIza...your-actual-api-key
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123def456

# API URLs
VITE_API_URL=http://localhost:8080
FRONTEND_URL=http://localhost:5173
```

### 2.2 Verify Service Account Key Location

Ensure the file is at: `backend/serviceAccountKey.json`

```bash
ls -la backend/serviceAccountKey.json
```

If it's not there, move it:
```bash
mv ~/Downloads/serviceAccountKey.json backend/serviceAccountKey.json
```

---

## Step 3: Test Local Setup

### 3.1 Start Backend Server

```bash
cd backend
npm install
npm start
```

You should see:
```
Using local service account key for Firebase Admin
Using default Firestore database
Backend server running on port 8080
```

### 3.2 Generate Authentication Links

In a new terminal, run:

```bash
node scripts/generate-auth-links.js
```

You should see output like:
```
🔐 Generating authentication links for CES 2026 judges...

✅ jsong@slventures.io
   Link: http://localhost:5173?token=eyJhbGc...
   Expires: 1 hour

✅ elee@slventures.io
   Link: http://localhost:5173?token=eyJhbGc...
   Expires: 1 hour
```

### 3.3 Start Frontend

In another terminal:

```bash
npm install
npm run dev
```

### 3.4 Test Authentication Flow

1. Copy one of the generated authentication links
2. Open it in your browser
3. You should see:
   - Brief "Authenticating..." loading screen
   - Then the scoring form with "Logged in as: jsong@slventures.io" banner at top
   - The token should be removed from the URL

4. Try opening `http://localhost:5173` without a token
   - You should see: "Authentication Required" error screen

### 3.5 Test Form Submission

1. Use an authenticated link to access the form
2. Select an organization (e.g., "Daejeon")
3. Select a company (e.g., "Airbuild")
4. Fill out the scoring categories
5. Add an overall comment
6. Click **Submit Scoring**

7. Verify in Firebase Console:
   - Go to Firestore Database → Data tab
   - You should see `investments` collection
   - Document ID should be: `jsong@slventures.io_Airbuild_1001`
   - Document should contain: organization, companyName, scores, overallComment, investorName, submissionTimestamp

8. Test duplicate prevention:
   - Submit the same company again with different scores
   - Refresh Firestore Console
   - The document should be **updated** (not duplicated)
   - Check the `submissionTimestamp` - it should be updated

---

## Step 4: Production Deployment

### 4.1 Upload Service Account to Secret Manager

```bash
# Authenticate with gcloud
gcloud auth login

# Create new secret
gcloud secrets create serviceAccountKey-ces2026 \
  --project=myresume-457817 \
  --data-file=backend/serviceAccountKey.json

# Grant Cloud Run service account access
gcloud secrets add-iam-policy-binding serviceAccountKey-ces2026 \
  --project=myresume-457817 \
  --member=serviceAccount:711582759542-compute@developer.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor
```

### 4.2 Deploy to Cloud Run

```bash
gcloud builds submit --project=myresume-457817 --config=cloudbuild.yaml .
```

### 4.3 Generate Production Auth Links

```bash
API_URL=https://investorhub-711582759542.us-central1.run.app node scripts/generate-auth-links.js
```

### 4.4 Send Links to Judges

Copy the generated links and send them to the respective judges via email.

**Email Template:**

```
Subject: CES 2026 Pitch Day - Judge Scoring Portal Access

Dear [Judge Name],

You have been selected as a judge for the CES 2026 Korea Pavilion Pitch Day. Please use the link below to access your personalized scoring portal:

[PASTE AUTH LINK HERE]

This link is unique to you and will automatically log you in. It expires in 1 hour for security purposes.

Important Notes:
- You can submit scores multiple times
- Your latest submission will be saved
- If you score the same company again, your previous scores will be updated
- Your session will remain active in the browser until you close it

If you need a new link or have any questions, please contact the event administrator.

Best regards,
CES 2026 Organizing Team
```

---

## Troubleshooting

### Issue: "Authentication failed" error

**Solution:**
- Check that Firebase Authentication is enabled
- Verify the two users exist in Firebase Console
- Ensure `.env` has correct Firebase configuration values
- Check browser console for specific error messages

### Issue: "Failed to save investment data"

**Solution:**
- Verify Firestore security rules are published
- Check that backend is connected to correct Firestore database
- Ensure user is authenticated (check "Logged in as" banner)
- Check backend logs: `cd backend && npm start`

### Issue: Links not generating

**Solution:**
- Ensure backend server is running
- Check that service account key exists in `backend/serviceAccountKey.json`
- Verify Firebase project ID is correct in `.env`
- Check backend logs for errors

### Issue: Build errors

**Solution:**
```bash
# Clean install
rm -rf node_modules dist
npm install
npm run build
```

### Issue: "Cannot find module" errors

**Solution:**
- Check all import paths are correct
- Ensure `src/` directory structure matches:
  - `src/config/firebase.ts`
  - `src/services/authService.ts`
- Run `npm install` to ensure dependencies are installed

---

## Security Checklist

- [ ] Firebase Authentication enabled with Email/Password
- [ ] Two judge accounts created
- [ ] Firestore security rules require authentication
- [ ] Service account key is in `.gitignore`
- [ ] Service account key uploaded to Secret Manager (production)
- [ ] Backend validates auth tokens on every request
- [ ] Frontend includes auth token in API requests
- [ ] Authentication links expire in 1 hour
- [ ] Only allowed emails can get auth links

---

## Next Steps

1. ✅ Complete all steps in this guide
2. ✅ Test authentication flow locally
3. ✅ Test form submission and duplicate prevention
4. ✅ Deploy to Cloud Run
5. ✅ Generate production auth links
6. ✅ Send links to judges
7. ✅ Monitor submissions in Firestore Console during the event

---

## Support

For issues or questions:
- Check backend logs: `cd backend && npm start`
- Check browser console: Press F12 in browser
- Review Firestore security rules in Firebase Console
- Verify environment variables in `.env` file
