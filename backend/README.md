# PitchHub Backend

This directory contains the Express server and administrative scripts for PitchHub.

## Scripts

### 1. Judge User Creation (`create-judge-users.js`)

Creates or updates judge users in Firebase Authentication and Firestore.

- **Syncs `displayName`**: Ensures the judge's name is updated in Firebase Auth for header display.
- **Generates `accessCode`**: Creates a unique 16-character alphanumeric code for each judge if one doesn't exist.
- **Sets Roles**: Assigns the `judge` custom claim.

**Usage:**

```bash
node create-judge-users.js
```

### 2. Judge Link Generation (`generate-judge-links.js`)

Generates the unique, short authentication links for judges.

- **Formats URLs**: Creates links in the format `https://[URL]?code=[accessCode]`.
- **Saves Results**: Outputs the links to `.txt` and `.json` files for easy distribution.

**Usage:**

```bash
# Generate links for production
node generate-judge-links.js

# Generate links for local development
node generate-judge-links.js --local
```

## API Endpoints

- `POST /auth/verify-code`: Exchanges a 16-character access code for a Firebase Custom Token.
- `POST /investments`: Secure endpoint to record judge evaluations.
- `POST /auth/generate-link`: (Legacy) Generates long token auth links.

## Configuration

- `serviceAccountKey.json`: Required for administrative tasks (must be in `.gitignore`).
- Environment variables are managed via Secret Manager in production.
