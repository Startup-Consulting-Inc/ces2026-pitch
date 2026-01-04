const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

// Initialize Firebase Admin
let serviceAccount;
if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  serviceAccount = JSON.parse(
    fs.readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8')
  );
} else {
  serviceAccount = require('./serviceAccountKey.json');
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Data from constants.ts
const ORGANIZATIONS = [
  'Daejeon Metropolitan City',
  'Gangwon Technopark',
  'KIST(Korea Institute of Science and Technology)',
  'Jeollabuk-Do'
];

const COMPANIES_BY_ORGANIZATION = {
  'Daejeon Metropolitan City': [
    'Cool Micro',
    'Linsol',
    'Quantum Eye',
    'MyLink',
    'Wi-Power-One',
    'QuantumCat',
    'Korea Nano Oat',
    'CT',
    'Lumen Lab',
    'LiBEST',
    'Dalo Aerospace',
    'Stone Lab',
    'GeneOn Biotech',
    'Uniplatech',
    'Everyshim'
  ],
  'Gangwon Technopark': [
    'Real Time Medi Check',
    'the Little Cat',
    'Mezoo',
    'VISIT',
    'Scent of Sound',
    'SIMSTECH',
    'Solum Advanced Materials',
    'Smart E&C',
    'FDTECH',
    'AIDOT',
    'Undermilli',
    'AIMneXt',
    'Audiso',
    'Y-TECH',
    'Woodang Network',
    'Ustation',
    'Tricomtek',
    'Team Elysium',
    'Pawzmedi',
  ],
  'KIST(Korea Institute of Science and Technology)': [
    '(AI)²',
    'Meta-CPS SmartEnergy',
    'oOoBOT',
    'FluxiHeal',
    'AHRxD',
    'AI for Earth System',
    'Lithium Niobate Quantum Photonic Chi. CTScan',
    'Hynova™',
    'Nano-gap Biosensor for Alzheimer\'s',
    'NPI-Finder.Nanotube Fibers & Textiles',
    'Bedivere',
    'Full-Cycle AI Rehabilitation 4DEY',
    'PhytoWorks Nitro',
  ],
  'Jeollabuk-Do': [
    'DeepSales',
    'AirLab',
    'Crosshub',
  ],
};

async function seedOrganizationsAndCompanies(dryRun = false) {
  console.log('🚀 Starting organization and company seeding process...');
  console.log(`Mode: ${dryRun ? 'DRY RUN (no changes will be made)' : 'LIVE'}`);
  console.log('');

  const stats = {
    organizations: { created: 0, skipped: 0 },
    companies: { created: 0, skipped: 0 }
  };

  const orgMap = new Map(); // Maps org name -> org doc ID

  try {
    // Step 1: Seed Organizations
    console.log('📊 Step 1: Processing Organizations...');

    for (let i = 0; i < ORGANIZATIONS.length; i++) {
      const orgName = ORGANIZATIONS[i];
      const orgRef = db.collection('organizations').doc();

      // Check if organization already exists
      const existingOrg = await db.collection('organizations')
        .where('name', '==', orgName)
        .limit(1)
        .get();

      if (!existingOrg.empty) {
        console.log(`   ⏭️  Organization "${orgName}" already exists`);
        stats.organizations.skipped++;
        // Store existing org ID for company references
        orgMap.set(orgName, existingOrg.docs[0].id);
        continue;
      }

      const orgData = {
        name: orgName,
        displayOrder: i,
        isActive: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };

      if (!dryRun) {
        await orgRef.set(orgData);
        orgMap.set(orgName, orgRef.id);
      }

      console.log(`   ✅ Created organization: "${orgName}" (order: ${i})`);
      stats.organizations.created++;
    }

    console.log('');
    console.log('🏢 Step 2: Processing Companies...');

    // Step 2: Seed Companies
    let totalCompaniesProcessed = 0;

    for (const [orgName, companies] of Object.entries(COMPANIES_BY_ORGANIZATION)) {
      const organizationId = orgMap.get(orgName);

      if (!organizationId && !dryRun) {
        console.log(`   ⚠️  Warning: Organization "${orgName}" not found. Skipping companies.`);
        continue;
      }

      console.log(`\n   Processing companies for: ${orgName}`);

      for (let i = 0; i < companies.length; i++) {
        const companyName = companies[i];

        // Check if company already exists
        const existingCompany = await db.collection('companies')
          .where('name', '==', companyName)
          .where('organizationName', '==', orgName)
          .limit(1)
          .get();

        if (!existingCompany.empty) {
          console.log(`      ⏭️  Company "${companyName}" already exists`);
          stats.companies.skipped++;
          continue;
        }

        const companyData = {
          name: companyName,
          organizationId: organizationId || 'DRY_RUN_ID',
          organizationName: orgName,
          displayOrder: i,
          isActive: true,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        if (!dryRun) {
          const companyRef = db.collection('companies').doc();
          await companyRef.set(companyData);
        }

        console.log(`      ✅ Created company: "${companyName}" (order: ${i})`);
        stats.companies.created++;
        totalCompaniesProcessed++;
      }
    }

    console.log('');
    console.log('═══════════════════════════════════════');
    console.log('📋 Migration Summary:');
    console.log('═══════════════════════════════════════');
    console.log(`Organizations:`);
    console.log(`   ✅ Created: ${stats.organizations.created}`);
    console.log(`   ⏭️  Skipped: ${stats.organizations.skipped}`);
    console.log('');
    console.log(`Companies:`);
    console.log(`   ✅ Created: ${stats.companies.created}`);
    console.log(`   ⏭️  Skipped: ${stats.companies.skipped}`);
    console.log('═══════════════════════════════════════');
    console.log('');

    if (dryRun) {
      console.log('⚠️  DRY RUN COMPLETE - No changes were made to the database');
    } else {
      console.log('✅ MIGRATION COMPLETE');
      console.log('');
      console.log('📝 Next Steps:');
      console.log('   1. Verify data in Firestore console');
      console.log('   2. Create required indexes:');
      console.log('      - companies: (organizationId, isActive, displayOrder)');
      console.log('      - companies: (organizationName, isActive, displayOrder)');
      console.log('      - organizations: (isActive, displayOrder)');
      console.log('   3. Test API endpoints');
    }

    // Save migration report
    if (!dryRun) {
      const reportPath = path.join(__dirname, `migration-report-${new Date().toISOString().split('T')[0]}.json`);
      fs.writeFileSync(reportPath, JSON.stringify({
        timestamp: new Date().toISOString(),
        stats,
        organizations: ORGANIZATIONS,
        totalCompanies: totalCompaniesProcessed
      }, null, 2));
      console.log(`   4. Migration report saved: ${reportPath}`);
    }

  } catch (error) {
    console.error('❌ Error during migration:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

// Run the seeding process
seedOrganizationsAndCompanies(dryRun);
