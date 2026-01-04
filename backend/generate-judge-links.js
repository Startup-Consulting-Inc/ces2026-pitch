const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Configuration
// const PRODUCTION_URL = 'https://pitchhub-cbqh4ikodq-uc.a.run.app';
const PRODUCTION_URL = 'https://pitchhub.ai-biz.app';
const LOCAL_URL = 'http://localhost:5173';

// Use production URL by default, can be overridden with command line arg
const BASE_URL = process.argv[2] === '--local' ? LOCAL_URL : PRODUCTION_URL;

async function generateAuthLinks() {
  console.log(`Generating short authentication links for production...\n`);
  console.log(`Base URL: ${BASE_URL}\n`);

  const results = [];

  try {
    // List all judges from Firestore users collection
    console.log('Fetching judges from Firestore users collection...');
    const judgesSnapshot = await db.collection('users').get();

    if (judgesSnapshot.empty) {
      console.log('No judges found in Firestore users collection. Please run create-judge-users.js first.');
      process.exit(0);
    }

    const judges = judgesSnapshot.docs.map(doc => doc.data());
    console.log(`Found ${judges.length} judge(s).\n`);

    for (const judge of judges) {
      try {
        const email = judge.email;
        const displayName = judge.displayName || email;
        const accessCode = judge.accessCode;

        if (!accessCode) {
          console.error(`✗ No access code found for ${email}. Skipping.`);
          continue;
        }

        // Generate authentication link using the short access code
        const authLink = `${BASE_URL}?code=${accessCode}`;

        results.push({
          email: email,
          displayName: displayName,
          authLink: authLink,
          accessCode: accessCode
        });

        console.log(`✓ Generated short link for: ${email}`);

      } catch (error) {
        console.error(`✗ Error generating link for ${judge.email}:`, error.message);
        results.push({
          email: judge.email,
          displayName: judge.displayName || judge.email,
          error: error.message
        });
      }
    }
  } catch (error) {
    console.error('Error fetching judges:', error.message);
    process.exit(1);
  }

  console.log('\n=== Authentication Links (Short) ===\n');

  results.forEach(result => {
    if (result.authLink) {
      console.log(`${result.displayName} (${result.email}):`);
      console.log(`${result.authLink}`);
      console.log('');
    }
  });

  // Save results to file
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outputPath = path.join(__dirname, `judge-links-short-${timestamp}.json`);
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nResults saved to: ${outputPath}`);

  // Create a text file with just the links for easy distribution
  const linksOnlyPath = path.join(__dirname, `judge-links-short-${timestamp}.txt`);
  const linksText = results
    .filter(r => r.authLink)
    .map(r => `${r.displayName} (${r.email}):\n${r.authLink}\n`)
    .join('\n');
  fs.writeFileSync(linksOnlyPath, linksText);
  console.log(`Links saved to: ${linksOnlyPath}`);

  process.exit(0);
}

generateAuthLinks().catch(error => {
  console.error('Script failed:', error);
  process.exit(1);
});
