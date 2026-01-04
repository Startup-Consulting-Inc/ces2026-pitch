const admin = require('firebase-admin');
const fs = require('fs');
const readline = require('readline');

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

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function listOrganizations() {
  console.log('\n📊 Organizations List:\n');
  const snapshot = await db.collection('organizations')
    .orderBy('displayOrder', 'asc')
    .get();

  snapshot.forEach(doc => {
    const data = doc.data();
    const status = data.isActive ? '✅ Active' : '❌ Inactive';
    console.log(`${status} | Order: ${data.displayOrder} | ${data.name}`);
  });
  console.log(`\nTotal: ${snapshot.size} organizations\n`);
}

async function listCompanies(organizationName) {
  console.log(`\n🏢 Companies for: ${organizationName}\n`);

  let query = db.collection('companies');

  if (organizationName) {
    query = query.where('organizationName', '==', organizationName);
  }

  const snapshot = await query.orderBy('displayOrder', 'asc').get();

  snapshot.forEach(doc => {
    const data = doc.data();
    const status = data.isActive ? '✅ Active' : '❌ Inactive';
    console.log(`${status} | Order: ${data.displayOrder} | ${data.name} (${data.organizationName})`);
  });

  console.log(`\nTotal: ${snapshot.size} companies\n`);
}

async function toggleOrganization(organizationName, dryRun = false) {
  const snapshot = await db.collection('organizations')
    .where('name', '==', organizationName)
    .limit(1)
    .get();

  if (snapshot.empty) {
    console.log(`❌ Organization "${organizationName}" not found.`);
    return;
  }

  const doc = snapshot.docs[0];
  const currentStatus = doc.data().isActive;
  const newStatus = !currentStatus;

  console.log(`\n📝 Organization: ${organizationName}`);
  console.log(`   Current status: ${currentStatus ? 'Active' : 'Inactive'}`);
  console.log(`   New status: ${newStatus ? 'Active' : 'Inactive'}`);

  if (dryRun) {
    console.log('\n⚠️  DRY RUN - No changes will be made\n');
    return;
  }

  const confirm = await prompt('Proceed? (yes/no): ');
  if (confirm.toLowerCase() !== 'yes') {
    console.log('❌ Operation cancelled.\n');
    return;
  }

  await doc.ref.update({
    isActive: newStatus,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  console.log(`✅ Organization status updated successfully.\n`);
}

async function toggleCompany(companyName, dryRun = false) {
  const snapshot = await db.collection('companies')
    .where('name', '==', companyName)
    .limit(1)
    .get();

  if (snapshot.empty) {
    console.log(`❌ Company "${companyName}" not found.`);
    return;
  }

  const doc = snapshot.docs[0];
  const data = doc.data();
  const currentStatus = data.isActive;
  const newStatus = !currentStatus;

  console.log(`\n📝 Company: ${companyName}`);
  console.log(`   Organization: ${data.organizationName}`);
  console.log(`   Current status: ${currentStatus ? 'Active' : 'Inactive'}`);
  console.log(`   New status: ${newStatus ? 'Active' : 'Inactive'}`);

  if (dryRun) {
    console.log('\n⚠️  DRY RUN - No changes will be made\n');
    return;
  }

  const confirm = await prompt('Proceed? (yes/no): ');
  if (confirm.toLowerCase() !== 'yes') {
    console.log('❌ Operation cancelled.\n');
    return;
  }

  await doc.ref.update({
    isActive: newStatus,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  console.log(`✅ Company status updated successfully.\n`);
}

async function deactivateOrganizationWithCascade(organizationName, dryRun = false) {
  // Find organization
  const orgSnapshot = await db.collection('organizations')
    .where('name', '==', organizationName)
    .limit(1)
    .get();

  if (orgSnapshot.empty) {
    console.log(`❌ Organization "${organizationName}" not found.`);
    return;
  }

  const orgDoc = orgSnapshot.docs[0];
  const orgId = orgDoc.id;

  // Find all companies in this organization
  const companiesSnapshot = await db.collection('companies')
    .where('organizationId', '==', orgId)
    .get();

  console.log(`\n⚠️  CASCADE DEACTIVATION`);
  console.log(`   Organization: ${organizationName}`);
  console.log(`   This will deactivate:`);
  console.log(`   - 1 organization`);
  console.log(`   - ${companiesSnapshot.size} companies`);

  if (dryRun) {
    console.log('\n⚠️  DRY RUN - No changes will be made\n');
    console.log('Companies that would be deactivated:');
    companiesSnapshot.forEach(doc => {
      console.log(`   - ${doc.data().name}`);
    });
    return;
  }

  const confirm = await prompt('\nThis action will deactivate the organization and ALL its companies. Proceed? (yes/no): ');
  if (confirm.toLowerCase() !== 'yes') {
    console.log('❌ Operation cancelled.\n');
    return;
  }

  // Deactivate organization
  await orgDoc.ref.update({
    isActive: false,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  // Deactivate all companies in batch
  const batch = db.batch();
  companiesSnapshot.forEach(doc => {
    batch.update(doc.ref, {
      isActive: false,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
  });
  await batch.commit();

  console.log(`✅ Organization and ${companiesSnapshot.size} companies deactivated successfully.\n`);
}

async function showHelp() {
  console.log(`
🛠️  Organization & Company Management Tool

Usage:
  node manage-org-company.js <command> [arguments] [--dry-run]

Commands:
  list-orgs                           List all organizations
  list-companies [org-name]           List all companies (optionally filter by organization)
  toggle-org "Organization Name"      Toggle organization active status
  toggle-company "Company Name"       Toggle company active status
  deactivate-org "Org Name" --cascade Deactivate organization and all its companies

Flags:
  --dry-run                          Show what would happen without making changes

Examples:
  node manage-org-company.js list-orgs
  node manage-org-company.js list-companies "Daejeon Metropolitan City"
  node manage-org-company.js toggle-org "Gangwon Technopark"
  node manage-org-company.js toggle-company "Cool Micro"
  node manage-org-company.js deactivate-org "KIST" --cascade --dry-run
`);
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const dryRun = args.includes('--dry-run');
  const cascade = args.includes('--cascade');

  try {
    switch (command) {
      case 'list-orgs':
        await listOrganizations();
        break;

      case 'list-companies':
        const orgName = args[1];
        await listCompanies(orgName);
        break;

      case 'toggle-org':
        if (!args[1]) {
          console.log('❌ Please provide organization name');
          showHelp();
          break;
        }
        await toggleOrganization(args[1], dryRun);
        break;

      case 'toggle-company':
        if (!args[1]) {
          console.log('❌ Please provide company name');
          showHelp();
          break;
        }
        await toggleCompany(args[1], dryRun);
        break;

      case 'deactivate-org':
        if (!args[1]) {
          console.log('❌ Please provide organization name');
          showHelp();
          break;
        }
        if (cascade) {
          await deactivateOrganizationWithCascade(args[1], dryRun);
        } else {
          await toggleOrganization(args[1], dryRun);
        }
        break;

      case 'help':
      case '--help':
      case '-h':
        showHelp();
        break;

      default:
        console.log('❌ Unknown command');
        showHelp();
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    rl.close();
    process.exit(0);
  }
}

main();
