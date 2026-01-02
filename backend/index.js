const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const { GoogleAuth } = require('google-auth-library');

// Initialize Firebase Admin with appropriate credentials
async function initializeFirebase() {
  let adminInitConfig = {};

  // For local development, try to use serviceAccountKey.json in backend folder
  const localKeyPath = path.join(__dirname, 'serviceAccountKey.json');
  if (fs.existsSync(localKeyPath)) {
    console.log('Using local service account key for Firebase Admin');
    const serviceAccount = require(localKeyPath);
    adminInitConfig.credential = admin.credential.cert(serviceAccount);
  } else {
    console.log('Using Secret Manager for Firebase Admin credentials');
    try {
      const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');
      const client = new SecretManagerServiceClient();

      const [version] = await client.accessSecretVersion({
        name: 'projects/ces2026-483021/secrets/serviceAccountKey-ces2026/versions/latest',
      });

      const serviceAccountKey = JSON.parse(version.payload.data.toString());
      adminInitConfig.credential = admin.credential.cert(serviceAccountKey);
      console.log('Successfully loaded service account from Secret Manager for project:', serviceAccountKey.project_id);
    } catch (error) {
      console.error('Failed to load secret from Secret Manager:', error);
      console.log('Falling back to Application Default Credentials');
      // Fall back to ADC if Secret Manager fails
    }
  }

  admin.initializeApp(adminInitConfig);
}

// Initialize Firebase and start server
async function startServer() {
  await initializeFirebase();

  // Use default Firestore database
  const db = admin.firestore();
  console.log('Using default Firestore database');
  const INVESTMENTS_COLLECTION = 'investments';

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  // Authentication middleware - verifies Firebase ID token
  const authenticateUser = async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No authorization token provided' });
      }
      const idToken = authHeader.split('Bearer ')[1];
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      req.user = { uid: decodedToken.uid, email: decodedToken.email };
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };

  // Generate pre-authenticated link (Legacy - used for long tokens)
  app.post('/auth/generate-link', async (req, res) => {
    try {
      const { email } = req.body;
      const allowedEmails = ['jsong@slventures.io', 'elee@slventures.io'];
      if (!allowedEmails.includes(email)) {
        return res.status(403).json({ error: 'Email not authorized' });
      }
      const userRecord = await admin.auth().getUserByEmail(email);
      const customToken = await admin.auth().createCustomToken(userRecord.uid, {
        email: email,
        role: 'judge'
      });
      const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const authLink = `${baseUrl}?token=${customToken}`;
      res.json({ link: authLink, email: email, expiresIn: '1 hour' });
    } catch (error) {
      console.error('Error generating auth link:', error);
      res.status(500).json({ error: 'Failed to generate authentication link' });
    }
  });

  // Verify short code and return custom token
  app.post('/auth/verify-code', async (req, res) => {
    try {
      const { code } = req.body;
      if (!code) {
        return res.status(400).json({ error: 'Access code is required' });
      }

      console.log('Verifying access code:', code);

      // Search for judge with this access code in Firestore
      const judgesRef = db.collection('users');
      const snapshot = await judgesRef.where('accessCode', '==', code).get();

      if (snapshot.empty) {
        console.log('Invalid access code:', code);
        return res.status(401).json({ error: 'Invalid access code' });
      }

      const judgeData = snapshot.docs[0].data();
      const uid = judgeData.uid;

      // Generate custom token for the user
      const customToken = await admin.auth().createCustomToken(uid, {
        email: judgeData.email,
        role: 'judge'
      });

      console.log('Code verified for:', judgeData.email);

      res.json({
        token: customToken,
        email: judgeData.email,
        displayName: judgeData.displayName
      });
    } catch (error) {
      console.error('Error verifying access code:', error);
      res.status(500).json({ error: 'Internal server error during code verification' });
    }
  });

  app.post('/investments', authenticateUser, async (req, res) => {
    try {
      const investmentData = req.body;
      const userEmail = req.user.email;

      if (!investmentData.companyName || !investmentData.projectId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Composite document ID for duplicate prevention
      const docId = `${userEmail}_${investmentData.companyName}_${investmentData.projectId}`;

      const dataToSave = {
        ...investmentData,
        investorName: userEmail, // Override with authenticated email
        submissionTimestamp: admin.firestore.FieldValue.serverTimestamp(),
        lastUpdatedBy: userEmail,
      };

      // Upsert: update if exists, create if not
      await db.collection(INVESTMENTS_COLLECTION).doc(docId).set(dataToSave, { merge: true });

      res.status(201).json({ id: docId, message: 'Investment decision saved successfully' });
    } catch (error) {
      console.error('Error saving investment:', error);
      res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
  });

  // For SPA: serve index.html for all non-API GET requests
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/investments')) {
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } else {
      next();
    }
  });

  const auth = new GoogleAuth();
  auth.getProjectId().then(projectId => {
    console.log('Current Google Cloud project ID:', projectId);
  });

  // After initializing Firestore
  console.log('Firestore database instance details:', db._settings ? db._settings : db);

  const PORT = process.env.PORT || 8080;
  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
}

// Start the server
startServer().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
}); 