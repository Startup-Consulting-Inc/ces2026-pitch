# Complete Deployment Guide

Step-by-step guide to deploy PitchHub to Google Cloud.

## Prerequisites ✅

- [x] Terraform configured
- [x] GCP authentication set up
- [x] APIs enabled
- [x] `terraform.tfvars` configured with secrets

## Step 1: Build and Push Docker Image

### Option A: Using Google Cloud Build (Recommended)

```bash
# Build and deploy in one step
gcloud builds submit --project=ces2026-483021 --config=cloudbuild.yaml .
```

This will:
1. Build the Docker image
2. Push to Container Registry (gcr.io)
3. Deploy to Cloud Run automatically

### Option B: Build Locally and Push

```bash
# 1. Configure Docker for GCP
gcloud auth configure-docker gcr.io

# 2. Build the image
docker build -t gcr.io/ces2026-483021/pitchhub:latest .

# 3. Push to Container Registry
docker push gcr.io/ces2026-483021/pitchhub:latest
```

## Step 2: Update Terraform Configuration

Since we're using Container Registry (not Artifact Registry), update the image path:

### Edit `terraform/main.tf`

Find the Cloud Run service container image line (around line 130) and change:

```hcl
# FROM:
image = "${var.region}-docker.pkg.dev/${var.project_id}/${var.artifact_registry_repo}/${var.service_name}:latest"

# TO:
image = "gcr.io/${var.project_id}/${var.service_name}:latest"
```

## Step 3: Deploy Infrastructure with Terraform

```bash
cd terraform

# Create execution plan
terraform plan -out=tfplan

# Review the plan, then apply
terraform apply tfplan

# Or use the helper
make deploy
```

## Step 4: Verify Deployment

```bash
# Get the Cloud Run URL
terraform output cloud_run_url

# Test the endpoint
curl $(terraform output -raw cloud_run_url)

# View logs
gcloud run services logs read pitchhub \
  --project=ces2026-483021 \
  --region=us-central1 \
  --limit=50
```

## Alternative: Deploy Infrastructure First, Then Image

If you prefer to create infrastructure before deploying the app:

### Step 1: Create a Dummy Cloud Run Service

Temporarily comment out the Cloud Run service in `terraform/main.tf` or apply without it:

```bash
terraform apply -target=google_secret_manager_secret.firebase_service_account \
  -target=google_secret_manager_secret.gemini_api_key \
  -target=google_secret_manager_secret.firebase_api_key \
  -target=google_service_account.cloud_run_sa
```

### Step 2: Build and Deploy with gcloud

```bash
# This will create the Cloud Run service automatically
gcloud builds submit --project=ces2026-483021 --config=cloudbuild.yaml .
```

### Step 3: Import Cloud Run Service to Terraform

```bash
terraform import google_cloud_run_service.investorhub projects/ces2026-483021/locations/us-central1/services/pitchhub
```

## Recommended Approach: Use Cloud Build

The easiest way is to use Cloud Build, which handles everything:

```bash
# One command deployment
gcloud builds submit --project=ces2026-483021 --config=cloudbuild.yaml .
```

Then manage secrets with Terraform:

```bash
cd terraform
terraform apply -target=google_secret_manager_secret.firebase_service_account \
  -target=google_secret_manager_secret_version.firebase_service_account_version \
  -target=google_secret_manager_secret.gemini_api_key \
  -target=google_secret_manager_secret_version.gemini_api_key_version
```

## Post-Deployment

### View Service Details

```bash
gcloud run services describe pitchhub \
  --project=ces2026-483021 \
  --region=us-central1 \
  --format=yaml
```

### Update Service

```bash
# Rebuild and redeploy
gcloud builds submit --project=ces2026-483021 --config=cloudbuild.yaml .

# Or update with Terraform
cd terraform
terraform apply
```

### Monitor Logs

```bash
# Real-time logs
gcloud run services logs tail pitchhub \
  --project=ces2026-483021 \
  --region=us-central1

# Recent logs
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=pitchhub" \
  --project=ces2026-483021 \
  --limit=50 \
  --format=json
```

## Troubleshooting

### Image Not Found Error

If you get "image not found", ensure:
1. Image is built: `docker images | grep pitchhub`
2. Image is pushed: `gcloud container images list --project=ces2026-483021`
3. Service account has permissions

### Permission Denied

Ensure service account has required roles:
```bash
gcloud projects add-iam-policy-binding ces2026-87861 \
  --member="serviceAccount:investorhub-cloud-run@ces2026-483021.iam.gserviceaccount.com" \
  --role="roles/datastore.user"
```

### Secret Access Error

Verify secret permissions:
```bash
gcloud secrets get-iam-policy serviceAccountKey-ces2026 --project=ces2026-483021
```

## Cost Monitoring

Track your costs:
```bash
# View current month costs
gcloud billing projects describe ces2026-483021

# Set up budget alerts (recommended)
# Visit: https://console.cloud.google.com/billing/budgets
```

## Cleanup

To destroy all infrastructure:
```bash
cd terraform
terraform destroy

# Or delete Cloud Run service only
gcloud run services delete pitchhub \
  --project=ces2026-483021 \
  --region=us-central1
```
