const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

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

const CATEGORIES = [
    'Problem and Solution',
    'Market Opportunity',
    'Team',
    'Business Model & Traction',
    'Competitive Advantage',
    'Presentation & Storytelling'
];

const POSITIVE_FEEDBACKS = [
    "Very strong presentation. The team clearly knows their market.",
    "Impressive traction for an early-stage company.",
    "The technology is highly disruptive and has clear IP protection.",
    "Excellent understanding of the competitive landscape.",
    "Scalable business model with a clear path to profitability.",
    "The founder's background is perfectly aligned with the problem.",
    "Great storytelling and high-quality visuals.",
    "Significant market size opportunity.",
    "Unique solution to a very pressing problem.",
    "Strong execution capability demonstrated by the milestones achieved."
];

const CONSTRUCTIVE_FEEDBACKS = [
    "Needs more focus on the go-to-market strategy.",
    "The competitive advantage could be more clearly articulated.",
    "Market size might be overestimated; need more data points.",
    "Revenue model is a bit complex for the current stage.",
    "Presentation was a bit rushed towards the end.",
    "Stronger team members in sales and marketing would be beneficial.",
    "High burn rate needs to be addressed in the next round.",
    "Potential regulatory hurdles were not fully explored.",
    "User acquisition cost seems quite high compared to LTV.",
    "The solution is good, but the barrier to entry for competitors is low."
];

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomFeedback(isGood) {
    const pool = isGood ? POSITIVE_FEEDBACKS : CONSTRUCTIVE_FEEDBACKS;
    return pool[getRandomInt(0, pool.length - 1)];
}

async function seedSampleData() {
    console.log('🚀 Starting sample data seeding...');

    try {
        // 1. Get all organizations
        const orgsSnapshot = await db.collection('organizations').get();
        const organizations = orgsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        console.log(`✓ Loaded ${organizations.length} organizations`);

        // 2. Get all companies
        const companiesSnapshot = await db.collection('companies').get();
        const companies = companiesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        console.log(`✓ Loaded ${companies.length} companies`);

        let totalSaved = 0;
        const batchSize = 400; // Firestore batch limit is 500
        let batch = db.batch();
        let count = 0;

        for (const company of companies) {
            // Determine if this is a "top" company for this simulation
            const isTopCompany = Math.random() > 0.6;

            for (const judge of JUDGES) {
                const scores = {};
                let totalScore = 0;

                CATEGORIES.forEach(cat => {
                    const score = isTopCompany ? getRandomInt(7, 10) : getRandomInt(4, 8);
                    scores[cat] = score;
                    totalScore += score;
                });

                const avgScore = totalScore / CATEGORIES.length;
                const feedback = getRandomFeedback(avgScore >= 7);

                const investmentData = {
                    organization: company.organizationName,
                    companyName: company.name,
                    companyId: company.id,
                    organizationId: company.organizationId,
                    scores,
                    overallComment: feedback,
                    projectId: 1001,
                    investorName: judge.email,
                    judgeName: judge.displayName,
                    submissionTimestamp: admin.firestore.FieldValue.serverTimestamp(),
                    lastUpdatedBy: judge.email,
                };

                const docId = `${judge.email}_${company.name}_1001`;
                const docRef = db.collection('investments').doc(docId);

                batch.set(docRef, investmentData, { merge: true });
                count++;
                totalSaved++;

                if (count >= batchSize) {
                    console.log(`⏳ Committing batch of ${count} records (Total: ${totalSaved})...`);
                    await batch.commit();
                    batch = db.batch();
                    count = 0;
                }
            }
        }

        if (count > 0) {
            console.log(`⏳ Committing final batch of ${count} records (Total: ${totalSaved})...`);
            await batch.commit();
        }

        console.log(`\n✅ SUCCESSFULLY SEEDED ${totalSaved} sample scoring records!`);
    } catch (error) {
        console.error('❌ Error seeding data:', error);
    } finally {
        process.exit(0);
    }
}

seedSampleData();
