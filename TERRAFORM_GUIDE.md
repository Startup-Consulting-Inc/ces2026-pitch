# Terraform Infrastructure Guide

Complete guide for deploying InvestorHub to Google Cloud using Terraform.

## Quick Start

```bash
# 1. Navigate to terraform directory
cd terraform

# 2. Set up your credentials
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your actual values

# 3. Authenticate with Google Cloud
gcloud auth application-default login
gcloud config set project ces2026-483021

# 4. Deploy
./deploy.sh
```

## What Gets Deployed

### Infrastructure Components

1. **Secret Manager Secrets**
   - Firebase service account key
   - Gemini API key
   - Firebase web API key

2. **IAM Service Account**
   - Dedicated service account for Cloud Run
   - Granted minimal required permissions

3. **Cloud Run Service**
   - Fully managed container deployment
   - Auto-scaling (0-10 instances)
   - Public HTTPS endpoint

4. **IAM Policies**
   - Secret access permissions
   - Firestore access
   - Firebase admin access

### Resource Configuration

```
Project: ces2026-483021 (Cloud Run)
Firestore: ces2026-87861
Region: us-central1
Service: investorhub
Resources: 1 vCPU, 512Mi RAM
```

## Prerequisites

### 1. Install Tools

```bash
# Install Terraform
brew install terraform

# Install Google Cloud SDK
brew install --cask google-cloud-sdk
```

### 2. Configure GCP Access

```bash
# Authenticate
gcloud auth application-default login

# Set default project
gcloud config set project ces2026-483021

# Verify access
gcloud projects get-iam-policy ces2026-483021
```

### 3. Gather Required Secrets

You'll need:

1. **Firebase Service Account Key**
   - Download from Firebase Console → Project Settings → Service Accounts
   - File: `serviceAccountKey.json`

2. **Gemini API Key**
   - Get from Google AI Studio: https://makersuite.google.com/app/apikey

3. **Firebase Configuration**
   - Get from Firebase Console → Project Settings → General
   - API Key, App ID, Messaging Sender ID

## Configuration

### Step 1: Create terraform.tfvars

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
```

### Step 2: Edit terraform.tfvars

```hcl
# GCP Configuration
project_id           = "ces2026-483021"
firestore_project_id = "ces2026-87861"
region               = "us-central1"
service_name         = "investorhub"

# Firebase Service Account (paste entire JSON)
firebase_service_account_key = <<-EOT
{
  "type": "service_account",
  "project_id": "ces2026-87861",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@ces2026-87861.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "..."
}
EOT

# API Keys
gemini_api_key                = "AIzaSy..."
firebase_api_key              = "AIzaSy..."
firebase_messaging_sender_id  = "123456789012"
firebase_app_id               = "1:123456789012:web:abc123def456"
```

**⚠️ IMPORTANT**: Never commit `terraform.tfvars` to git!

## Deployment

### Using the Helper Script (Recommended)

```bash
cd terraform

# Deploy everything
./deploy.sh

# Or individual commands
./deploy.sh init     # Initialize only
./deploy.sh plan     # Plan only
./deploy.sh apply    # Apply existing plan
./deploy.sh destroy  # Destroy infrastructure
```

### Manual Deployment

```bash
cd terraform

# 1. Initialize
terraform init

# 2. Review plan
terraform plan

# 3. Apply changes
terraform apply

# 4. View outputs
terraform output
```

## Post-Deployment

### Verify Deployment

```bash
# Get the Cloud Run URL
terraform output cloud_run_url

# Test the endpoint
curl $(terraform output -raw cloud_run_url)
```

### View Secrets

```bash
# List secrets
gcloud secrets list --project=ces2026-483021

# View secret metadata
gcloud secrets describe serviceAccountKey-ces2026 --project=ces2026-483021

# Access secret value (requires permissions)
gcloud secrets versions access latest --secret=serviceAccountKey-ces2026 --project=ces2026-483021
```

### Check Service Account

```bash
# Get service account email
terraform output service_account_email

# View IAM policies
gcloud projects get-iam-policy ces2026-87861 \
  --flatten="bindings[].members" \
  --filter="bindings.members:serviceAccount:$(terraform output -raw service_account_email)"
```

## Updating Infrastructure

### Update Secrets

```bash
# Edit terraform.tfvars with new values

# Update specific secret
terraform apply -target=google_secret_manager_secret_version.firebase_service_account_version

# Or update all secrets
terraform apply -target=google_secret_manager_secret_version.firebase_service_account_version \
  -target=google_secret_manager_secret_version.gemini_api_key_version
```

### Update Cloud Run Service

```bash
# Build new image
docker build -t gcr.io/ces2026-483021/investorhub:latest .
docker push gcr.io/ces2026-483021/investorhub:latest

# Update service
terraform apply -target=google_cloud_run_service.investorhub
```

### Update Environment Variables

Edit `main.tf` in the Cloud Run service configuration:

```hcl
env {
  name  = "NEW_VAR"
  value = "new_value"
}
```

Then apply:

```bash
terraform apply
```

## CI/CD Integration

### Enable Cloud Build Trigger

1. Update `terraform.tfvars`:

```hcl
enable_cloud_build_trigger = true
github_owner = "your-username"
github_repo  = "ces2026-pitch"
```

2. Apply Terraform:

```bash
terraform apply
```

3. Connect GitHub repository in Cloud Build console

4. Push to `main` branch triggers automatic deployment

## Troubleshooting

### Common Issues

#### 1. Authentication Error

```
Error: google: could not find default credentials
```

**Solution**:
```bash
gcloud auth application-default login
```

#### 2. API Not Enabled

```
Error: Error 403: Cloud Run API has not been used in project...
```

**Solution**:
```bash
gcloud services enable run.googleapis.com secretmanager.googleapis.com \
  --project=ces2026-483021
```

#### 3. Permission Denied

```
Error: Error 403: Permission denied
```

**Solution**: Ensure your account has required roles:
```bash
gcloud projects add-iam-policy-binding ces2026-483021 \
  --member="user:your-email@example.com" \
  --role="roles/editor"
```

#### 4. Secret Already Exists

```
Error: Error creating Secret: googleapi: Error 409: Secret already exists
```

**Solution**: Import existing secret:
```bash
terraform import google_secret_manager_secret.firebase_service_account \
  projects/ces2026-483021/secrets/serviceAccountKey-ces2026
```

### View Terraform Logs

```bash
# Enable debug logging
export TF_LOG=DEBUG
terraform apply

# Save logs to file
export TF_LOG_PATH=./terraform-debug.log
terraform apply
```

### Validate Configuration

```bash
# Check syntax
terraform validate

# Format code
terraform fmt

# Show current state
terraform show
```

## Cost Estimation

### Expected Monthly Costs

- **Cloud Run**: ~$0-5 (based on traffic, generous free tier)
- **Secret Manager**: ~$0.06 (3 secrets)
- **Firestore**: Included in Firebase free tier or ~$0-10
- **Container Registry**: ~$0.10-1.00 (storage)

**Total**: ~$0-20/month for low-moderate traffic

### Cost Optimization

1. **Reduce Cloud Run resources**:
   ```hcl
   resources {
     limits = {
       cpu    = "1000m"  # Change to "1000m" for lower cost
       memory = "256Mi"  # Reduce from 512Mi
     }
   }
   ```

2. **Adjust max instances**:
   ```hcl
   annotations = {
     "autoscaling.knative.dev/maxScale" = "5"  # Reduce from 10
   }
   ```

3. **Monitor usage**:
   ```bash
   gcloud run services describe investorhub \
     --region=us-central1 \
     --project=ces2026-483021
   ```

## State Management

### Local State (Default)

State stored in `terraform.tfstate` file locally.

**Pros**: Simple, no additional setup
**Cons**: Not suitable for teams, no locking

### Remote State (Recommended for Teams)

1. Create GCS bucket:
   ```bash
   gcloud storage buckets create gs://ces2026-terraform-state \
     --project=ces2026-483021 \
     --location=us-central1
   ```

2. Enable versioning:
   ```bash
   gcloud storage buckets update gs://ces2026-terraform-state \
     --versioning
   ```

3. Uncomment backend configuration in `main.tf`:
   ```hcl
   backend "gcs" {
     bucket = "ces2026-terraform-state"
     prefix = "terraform/state"
   }
   ```

4. Migrate state:
   ```bash
   terraform init -migrate-state
   ```

## Security Best Practices

1. **Never commit secrets**
   - Keep `terraform.tfvars` in `.gitignore`
   - Use environment variables for CI/CD

2. **Use least privilege**
   - Service accounts have minimal required permissions
   - Review IAM policies regularly

3. **Rotate secrets regularly**
   - Update Firebase service account key every 90 days
   - Rotate API keys periodically

4. **Enable audit logging**
   ```bash
   gcloud logging read "resource.type=cloud_run_revision" \
     --project=ces2026-483021 \
     --limit=50
   ```

5. **Use Secret Manager**
   - All secrets stored in Secret Manager
   - Automatic encryption at rest
   - Access audit trail

## Additional Resources

- [Terraform GCP Provider](https://registry.terraform.io/providers/hashicorp/google/latest/docs)
- [Cloud Run Pricing](https://cloud.google.com/run/pricing)
- [Secret Manager Best Practices](https://cloud.google.com/secret-manager/docs/best-practices)
- [Terraform Best Practices](https://www.terraform.io/docs/cloud/guides/recommended-practices/index.html)
