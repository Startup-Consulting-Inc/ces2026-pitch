// Script to generate pre-authenticated links for judges
const API_URL = process.env.API_URL || 'http://localhost:8080';

const JUDGES = [
  'jsong@slventures.io',
  'elee@slventures.io'
];

async function generateLinks() {
  console.log('🔐 Generating authentication links for CES 2026 judges...\n');

  for (const email of JUDGES) {
    try {
      const response = await fetch(`${API_URL}/auth/generate-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(`✅ ${email}`);
        console.log(`   Link: ${data.link}`);
        console.log(`   Expires: ${data.expiresIn}\n`);
      } else {
        console.error(`❌ ${email}: ${data.error}\n`);
      }
    } catch (error) {
      console.error(`❌ ${email}: ${error.message}\n`);
    }
  }

  console.log('\n📧 Send these links to the respective judges via email.');
  console.log('⏰ Links expire in 1 hour for security.');
  console.log('🔄 You can re-run this script to generate new links if needed.\n');
}

generateLinks().catch(error => {
  console.error('Failed to generate links:', error);
  process.exit(1);
});
