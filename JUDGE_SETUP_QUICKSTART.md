# Judge Authentication - Quick Start Guide

Generate unique authentication URLs for judges to access the pitch evaluation platform.

## 🚀 Quick Setup (3 Steps)

### Step 1: Configure Judge Emails

Edit the judge email addresses in these files:
- `backend/create-judge-users.js`
- `backend/generate-judge-links.js`

Update the `JUDGES` array with actual email addresses:

```javascript
const JUDGES = [
  { email: 'judge1@actual-email.com', displayName: 'Judge Name 1' },
  { email: 'judge2@actual-email.com', displayName: 'Judge Name 2' },
  { email: 'judge3@actual-email.com', displayName: 'Judge Name 3' },
  // Add all judges...
];
```

### Step 2: Create Firebase Users

```bash
cd backend
npm run create-judges
```

This creates Firebase user accounts for all judges (only needs to be done once).

### Step 3: Generate Authentication Links

```bash
# For production
npm run generate-links

# For local testing
npm run generate-links:local
```

This generates unique URLs for each judge. Links are saved to:
- `backend/judge-links-TIMESTAMP.json` (detailed info)
- `backend/judge-links-TIMESTAMP.txt` (just the links)

## 📧 Distribute Links to Judges

Send each judge their unique link via email:

**Example:**
```
Dear Judge Song,

Access the CES 2026 Pitch evaluation platform:
https://pitchhub-226295708852.us-central1.run.app?token=eyJhbGc...

This link expires in 1 hour.

Best regards,
CES 2026 Team
```

## 🔄 Regenerating Links

If links expire or judges lose them:

```bash
cd backend
npm run generate-links
```

New links will be generated for all judges.

## 🛠️ Interactive Manager

Use the interactive management tool:

```bash
cd backend
npm run manage-judges
```

This provides a menu-driven interface to:
1. Create Firebase users
2. Generate production links
3. Generate local links
4. View existing users

## 📋 Current Judge Configuration

Your current setup uses these placeholder emails:
- `jsong@koreatous.com`
- `judge2@example.com`
- `judge3@example.com`
- `judge4@example.com`
- `judge5@example.com`

**⚠️ Important**: Update these with actual judge email addresses!

## 🔐 How It Works

1. **Firebase Users**: Each judge gets a Firebase user account
2. **Custom Tokens**: Time-limited tokens (1 hour) are generated
3. **Authentication URLs**: Tokens are embedded in URL parameters
4. **Auto-Login**: Platform exchanges token for session on first visit
5. **Secure Access**: Backend validates Firebase ID tokens on all API requests

## ✅ Production Checklist

Before sending links to judges:

- [ ] Update judge emails in both scripts
- [ ] Run `npm run create-judges` to create Firebase users
- [ ] Update `backend/index.js` to allow all judge emails
- [ ] Deploy backend to production
- [ ] Run `npm run generate-links` for production URLs
- [ ] Test at least one link
- [ ] Send links to judges via secure email

## 🆘 Troubleshooting

**"Email not authorized" error**

Update the allowed emails in `backend/index.js` (line 76):
```javascript
const allowedEmails = [
  'judge1@actual-email.com',
  'judge2@actual-email.com',
  // ... all judge emails
];
```

**"Link expired" error**

Generate new links:
```bash
npm run generate-links
```

**"User not found" error**

Create judge users:
```bash
npm run create-judges
```

## 📚 Detailed Documentation

For comprehensive documentation, see:
- [backend/JUDGE_AUTH_GUIDE.md](backend/JUDGE_AUTH_GUIDE.md)

## 🔧 Manual Generation

You can also use the existing API endpoint:

```bash
curl -X POST https://pitchhub-226295708852.us-central1.run.app/auth/generate-link \
  -H "Content-Type: application/json" \
  -d '{"email":"judge@example.com"}'
```

## 💡 Tips

1. **Generate links just before sending** - They expire in 1 hour
2. **Keep a record** - Save the generated files for reference
3. **Test first** - Always test one link before distributing to all judges
4. **Secure channels** - Send links via encrypted email
5. **Have backups** - Be ready to regenerate if needed

## 📊 Monitoring

View judge authentication in Firebase Console:
- https://console.firebase.google.com/project/ces2026-87861/authentication/users

Or check Cloud Run logs:
```bash
gcloud logging read "resource.type=cloud_run_revision" \
  --project=ces2026-483021 \
  --limit=50
```
