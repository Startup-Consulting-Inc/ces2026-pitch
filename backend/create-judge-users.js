const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Define judge emails - UPDATE THESE WITH ACTUAL JUDGE EMAILS
const JUDGES = [
  { email: 'jp@shucker.vc', displayName: 'JP Perisco' },
  { email: 'regalado@nmrk.com', displayName: 'Gabe Regalado' },
  { email: 'angelo@desandoins.com', displayName: 'Angelo Desando' },
  { email: 'elee@seattlepartners.us', displayName: 'Ed Lee' },
  { email: 'adrian.dgbc@gmail.com', displayName: 'Adrian Nagy' },
  { email: 'joseph.wei@techventures.co', displayName: 'Joseph Wei' },
  { email: 'sam@hicoventures.com', displayName: 'Samuel Kim' },
  { email: 'sungpily@gmail.com', displayName: 'Sungpil Yoon' },
  { email: 'william@solidstatelaw.com', displayName: 'William Lee' },
  { email: 'jsong@seattlepartners.us', displayName: 'Jaehee Song' },
  { email: 'kb@signalrank.com', displayName: 'Kayvan Baroumand' },
  { email: 'kim@redbrick.ventures', displayName: 'Kim Mosley' },
  { email: 'jimchoi1@gmail.com', displayName: 'Jim Choi' },
  { email: 'joepark89@gmail.com', displayName: 'Joe Park' },
  { email: 'ohrachelkim@gmail.com', displayName: 'Rachel Kim' },
  { email: 'davidchoiwk@gmail.com', displayName: 'David Choi' },
  { email: 'guptaniharika1705@gmail.com', displayName: 'Niharika Gupta' },
  { email: 'npurwar88@gmail.com', displayName: 'Nikhil Purwar' },
  { email: 'sam@monochromatic-partners.com', displayName: 'Sam Balzan' },
];


function generateAccessCode(length = 16) {
  // Alphanumeric characters excluding confusing ones (like 0, O, 1, l)
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return result;
}

async function createOrUpdateJudgeUsers() {
  console.log('Creating/updating Firebase users and access codes for judges...\n');

  const results = [];

  for (const judge of JUDGES) {
    try {
      let userRecord;

      // 1. Manage Firebase Auth User
      try {
        userRecord = await admin.auth().getUserByEmail(judge.email);
        console.log(`✓ User already exists in Auth: ${judge.email}`);

        // Ensure displayName is up to date
        if (userRecord.displayName !== judge.displayName) {
          userRecord = await admin.auth().updateUser(userRecord.uid, {
            displayName: judge.displayName
          });
          console.log(`  → Updated displayName to: ${judge.displayName}`);
        }
      } catch (error) {
        if (error.code === 'auth/user-not-found') {
          userRecord = await admin.auth().createUser({
            email: judge.email,
            emailVerified: true,
            displayName: judge.displayName,
            disabled: false,
          });
          console.log(`✓ Created new user in Auth: ${judge.email}`);
        } else {
          throw error;
        }
      }

      // Set custom claims
      await admin.auth().setCustomUserClaims(userRecord.uid, {
        role: 'judge',
        email: judge.email
      });

      // 2. Manage Firestore Judge Record and Access Code
      const judgeRef = db.collection('users').doc(userRecord.uid);
      const doc = await judgeRef.get();

      let accessCode;
      if (doc.exists && doc.data().accessCode) {
        accessCode = doc.data().accessCode;
        console.log(`✓ Existing access code found for ${judge.email}`);
      } else {
        accessCode = generateAccessCode(16);
        console.log(`✓ Generated new access code for ${judge.email}`);
      }

      const judgeData = {
        uid: userRecord.uid,
        email: judge.email,
        displayName: judge.displayName,
        accessCode: accessCode,
        role: 'judge',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };

      await judgeRef.set(judgeData, { merge: true });
      console.log(`✓ Saved judge record to Firestore: ${judge.email}`);

      results.push({
        email: judge.email,
        uid: userRecord.uid,
        displayName: judge.displayName,
        accessCode: accessCode,
        status: 'ready'
      });

    } catch (error) {
      console.error(`✗ Error processing ${judge.email}:`, error.message);
      results.push({
        email: judge.email,
        status: 'error',
        error: error.message
      });
    }
  }

  console.log('\n=== Summary ===');
  console.log(JSON.stringify(results, null, 2));

  // Save results to file
  const outputPath = path.join(__dirname, 'judge-users.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nResults saved to: ${outputPath}`);

  process.exit(0);
}

createOrUpdateJudgeUsers().catch(error => {
  console.error('Script failed:', error);
  process.exit(1);
});
