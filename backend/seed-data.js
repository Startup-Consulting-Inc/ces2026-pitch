const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const INVESTMENTS_COLLECTION = 'investments';

// Data from constants.ts
const INVESTOR_NAMES = ['jsong@koreatous.com', '2', '3', '4', '5'];

const ORGANIZATIONS = [
  'Daejeon Metropolitan City',
  'Gangwon Technopark',
  'KIST(Korea Institute of Science and Technology)',
  'Jeollabuk-Do'
];

const COMPANIES_BY_ORGANIZATION = {
  'Daejeon Metropolitan City': [
    'Airbuild',
    'Cromodata',
    'Eco SmartTiles',
    'Emerald Battery Labs',
  ],
  'Gangwon Technopark': [
    'GreenThumb AI',
    'Koidra',
    'NewGem',
    'ORCA',
  ],
  'KIST(Korea Institute of Science and Technology)': [
    'Pivotal Build',
    'RealEngineers',
    'REearthable',
    'Zesty',
  ],
  'Jeollabuk-Do': [
    'SL Ventures',
    'Startup Consulting',
    'SmartCity',
    'K-NFT',
  ],
};

const SCORING_CATEGORIES = [
  'Problem and Solution',
  'Market Opportunity',
  'Team',
  'Business Model & Traction',
  'Competitive Advantage',
  'Presentation & Storytelling'
];

const PROJECT_ID = 1001;

// Helper function to generate random score between 1-5
function getRandomScore() {
  return Math.floor(Math.random() * 5) + 1;
}

// Helper function to generate sample comments
const SAMPLE_COMMENTS = [
  'Strong team with good market understanding',
  'Innovative solution with clear differentiation',
  'Good traction but needs clearer business model',
  'Excellent presentation, compelling story',
  'Promising technology, needs more market validation',
  'Well-rounded pitch with strong fundamentals',
  'Interesting approach to a real problem',
  'Good execution, scalability concerns',
  'Solid team, competitive market',
  'Strong vision, early stage execution'
];

function getRandomComment() {
  return SAMPLE_COMMENTS[Math.floor(Math.random() * SAMPLE_COMMENTS.length)];
}

// Generate sample investment data
async function seedData() {
  console.log('Starting data seeding...');
  let count = 0;
  const batch = db.batch();

  for (const investorName of INVESTOR_NAMES) {
    for (const organization of ORGANIZATIONS) {
      const companies = COMPANIES_BY_ORGANIZATION[organization];

      for (const companyName of companies) {
        // Generate scores for all categories
        const scores = {};
        SCORING_CATEGORIES.forEach(category => {
          scores[category] = getRandomScore();
        });

        // Create document ID (same format as backend)
        const docId = `${investorName}_${companyName}_${PROJECT_ID}`;

        // Create investment data
        const investmentData = {
          investorName,
          companyName,
          organization,
          projectId: PROJECT_ID,
          scores,
          overallComment: getRandomComment(),
          submissionTimestamp: admin.firestore.FieldValue.serverTimestamp(),
          lastUpdatedBy: investorName,
        };

        // Add to batch
        const docRef = db.collection(INVESTMENTS_COLLECTION).doc(docId);
        batch.set(docRef, investmentData);
        count++;

        console.log(`Prepared: ${investorName} -> ${companyName} (${organization})`);
      }
    }
  }

  // Commit batch
  try {
    await batch.commit();
    console.log(`\nSuccessfully seeded ${count} investment records!`);
    console.log(`Total combinations: ${INVESTOR_NAMES.length} investors × ${Object.values(COMPANIES_BY_ORGANIZATION).flat().length} companies = ${count} records`);
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    process.exit(0);
  }
}

// Run seed function
seedData();
