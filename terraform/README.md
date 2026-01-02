# Terraform Infrastructure for PitchHub

This directory contains Terraform configuration for deploying the PitchHub application to Google Cloud Platform.

## Prerequisites

1. **Google Cloud SDK**: Install and configure `gcloud`

   ```bash
   gcloud auth application-default login
   gcloud config set project ces2026-483021
   ```

2. **Terraform**: Install Terraform CLI (version >= 1.0)

   ```bash
   brew install terraform
   ```

3. **Required permissions**: Project Editor/Owner, Secret Manager Admin, Cloud Run Admin.

## Setup

1. **Configure Variables**:

   ```bash
   cd terraform
   cp terraform.tfvars.example terraform.tfvars
   ```

   Edit `terraform.tfvars` with your Firebase and Gemini keys.

2. **Initialize and Apply**:

   ```bash
   terraform init
   terraform apply
   ```

## What Gets Created

- **Secret Manager Secrets**: `serviceAccountKey-ces2026`, `gemini-api-key`, `firebase-api-key`.
- **Service Account**: `investorhub-cloud-run@ces2026-483021.iam.gserviceaccount.com` (Note: SA name is investorhub for legacy reasons).
- **Cloud Run Service**: `pitchhub` in `us-central1`.
- **IAM Policies**: Firestore access, Secret Access, Firebase Admin.

## Outputs

- `cloud_run_url`: The public URL of the application.
- `service_account_email`: The email of the Cloud Run service account.

## Troubleshooting

If Cloud Run fails to pull the image, ensure it has been pushed via Cloud Build first:

```bash
gcloud builds submit --project=ces2026-483021 --config=cloudbuild.yaml ...
```
