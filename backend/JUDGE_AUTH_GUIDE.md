# Judge Authentication Guide

Complete guide for setting up and managing judge authentication in production.

## Overview

The system uses Firebase Custom Tokens to generate unique, time-limited authentication links for each judge. These links allow judges to access the platform without needing to sign in manually.

## Setup Steps

### 1. Configure Judge Email Addresses

Edit both `create-judge-users.js` and `generate-judge-links.js` to update the `JUDGES` array with actual judge email addresses:

```javascript
const JUDGES = [
  { email: 'judge1@actual-email.com', displayName: 'Judge Name 1' },
  { email: 'judge2@actual-email.com', displayName: 'Judge Name 2' },
  { email: 'judge3@actual-email.com', displayName: 'Judge Name 3' },
  // ... add all judges
];
```

### 2. Create Firebase Users for Judges

Run this script to create Firebase user accounts for all judges:

```bash
cd backend
node create-judge-users.js
```

This will:
- Create Firebase user accounts for each judge
- Set `emailVerified: true`
- Add custom claims: `{ role: 'judge', email: 'judge@email.com' }`
- Save results to `judge-users.json`

**Note**: This only needs to be run once, or when adding new judges.

### 3. Generate Authentication Links

Generate unique authentication URLs for all judges:

```bash
# For production
node generate-judge-links.js

# For local testing
node generate-judge-links.js --local
```

This will:
- Generate custom tokens for each judge (valid for 1 hour)
- Create unique authentication URLs
- Save links to `judge-links-TIMESTAMP.json` and `judge-links-TIMESTAMP.txt`

### 4. Distribute Links to Judges

Send each judge their unique authentication link:

**Example Email Template:**

```
Subject: Your CES 2026 Pitch Evaluation Access

Dear [Judge Name],

Please use the following link to access the CES 2026 Pitch evaluation platform:

[UNIQUE_AUTH_LINK]

This link is valid for 1 hour and will automatically log you in.

Important notes:
- This link is unique to you and should not be shared
- If the link expires, please contact the organizers for a new one
- You can evaluate pitches from any device with a web browser

Best regards,
CES 2026 Organizing Team
```

## Authentication Flow

1. Judge receives unique authentication link via email
2. Judge clicks link → redirected to platform with token in URL
3. Platform exchanges custom token for Firebase ID token
4. Judge is authenticated and can submit evaluations

## Security Features

- ✅ Custom tokens expire after 1 hour
- ✅ Tokens are single-use (automatically exchanged on first use)
- ✅ Each judge has a unique Firebase UID
- ✅ Backend verifies Firebase ID tokens on every API request
- ✅ Email-based authorization whitelist

## Updating Backend Authorization

Update the backend to accept all judge emails. Edit `backend/index.js`:

```javascript
// Before (line 76):
const allowedEmails = ['jsong@slventures.io', 'elee@slventures.io'];

// After:
const allowedEmails = [
  'judge1@actual-email.com',
  'judge2@actual-email.com',
  'judge3@actual-email.com',
  // ... all judge emails
];
```

Or use a more flexible approach:

```javascript
// Check if user has 'judge' role in custom claims
const decodedToken = await admin.auth().verifyIdToken(idToken);
if (decodedToken.role !== 'judge') {
  return res.status(403).json({ error: 'Not authorized' });
}
```

## Regenerating Links

If links expire or judges lose their links:

```bash
# Generate new links
node generate-judge-links.js
```

**Note**: New links will have different tokens but authenticate the same Firebase users.

## Production Deployment Checklist

- [ ] Update judge emails in both scripts
- [ ] Run `create-judge-users.js` to create Firebase users
- [ ] Update backend authorization to accept judge emails
- [ ] Deploy backend to production
- [ ] Run `generate-judge-links.js` for production URLs
- [ ] Send links to judges
- [ ] Test at least one link before sending to all judges

## Monitoring Judge Access

View authentication logs in Firebase Console:

1. Go to Firebase Console → Authentication
2. Check "Users" tab to see all judge accounts
3. View "Sign-in method" logs for authentication attempts

Or use Cloud Logging:

```bash
gcloud logging read "resource.type=cloud_run_revision AND \
  textPayload=~\"Authentication\"" \
  --project=ces2026-483021 \
  --limit=50
```

## Troubleshooting

### Link Expired

**Problem**: Judge clicks link and gets "token expired" error

**Solution**: Generate new links:
```bash
node generate-judge-links.js
```

### User Not Found

**Problem**: Backend returns "user not found" error

**Solution**: Run create-judge-users.js again:
```bash
node create-judge-users.js
```

### Email Not Authorized

**Problem**: Backend returns "email not authorized" error

**Solution**:
1. Verify judge email is in `allowedEmails` array in `backend/index.js`
2. Redeploy backend
3. Or update backend to check `role` claim instead

### Invalid Custom Token

**Problem**: Firebase rejects custom token

**Solution**:
1. Check that service account has correct permissions
2. Verify Firebase project ID matches in service account JSON
3. Ensure Firebase Admin SDK is initialized correctly

## Best Practices

1. **Generate links just before sending**: Tokens expire in 1 hour
2. **Track link distribution**: Keep record of when links were sent
3. **Have backup plan**: Be ready to generate new links quickly
4. **Test first**: Always test one link before sending to all judges
5. **Secure communication**: Send links via secure channels (email with TLS)

## Alternative: API Endpoint

Instead of running scripts, you can use the existing API endpoint:

```bash
# Generate link for a specific judge
curl -X POST https://pitchhub-226295708852.us-central1.run.app/auth/generate-link \
  -H "Content-Type: application/json" \
  -d '{"email":"judge@example.com"}'
```

**Note**: This requires the email to be in the `allowedEmails` array.

## Security Considerations

1. **Token Lifetime**: 1 hour is recommended for balance between security and usability
2. **Link Distribution**: Use secure channels (encrypted email)
3. **Link Tracking**: Monitor who has received/used their links
4. **Revoking Access**: If needed, disable user in Firebase Console
5. **Audit Logging**: All authentication attempts are logged

## Support

For issues or questions:
1. Check Firebase Console → Authentication for user status
2. View Cloud Run logs for backend errors
3. Check `judge-users.json` for user creation results
4. Review `judge-links-*.json` for link generation results
