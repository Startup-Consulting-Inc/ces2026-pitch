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
        name: 'projects/711582759542/secrets/serviceAccountKey/versions/latest',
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
  
  // Get a reference to the 'investorhub' database using getFirestore
  const { getFirestore } = require('firebase-admin/firestore');
  const db = getFirestore('investorhub');
  console.log('Using Firestore database: investorhub');
  const INVESTMENTS_COLLECTION = 'investments';

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  app.post('/investments', async (req, res) => {
    try {
      const investmentData = req.body;
      const docRef = await db.collection(INVESTMENTS_COLLECTION).add({
        ...investmentData,
        submissionTimestamp: admin.firestore.FieldValue.serverTimestamp(),
      });
      res.status(201).json({ id: docRef.id });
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