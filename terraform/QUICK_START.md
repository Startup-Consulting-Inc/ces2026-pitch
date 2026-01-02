# Terraform Quick Start Guide

Get your infrastructure deployed in 5 minutes.

## Prerequisites Checklist

- [ ] Google Cloud SDK installed (`gcloud`)
- [ ] Terraform installed (>= 1.0)
- [ ] Firebase service account key JSON file
- [ ] Gemini API key
- [ ] Firebase configuration (API key, App ID, Sender ID)

## Quick Deploy (5 Steps)

### 1. Authenticate with Google Cloud

```bash
gcloud auth application-default login
gcloud config set project ces2026-483021
```

### 2. Prepare Configuration

```bash
cd terraform
make setup
```

This creates `terraform.tfvars` from the example file.

### 3. Edit Configuration

```bash
# Edit with your preferred editor
nano terraform.tfvars
# or
code terraform.tfvars
```

**Minimum required values**:
```hcl
firebase_service_account_key = <<-EOT
{
  "type": "service_account",
  "project_id": "ces2026-87861",
  # ... paste your entire service account JSON ...
}
EOT

gemini_api_key   = "AIzaSy..."
firebase_api_key = "AIzaSy..."
```

### 4. Deploy

Choose your preferred method:

**Option A: Using Makefile (Recommended)**
```bash
make deploy
```

**Option B: Using deploy script**
```bash
./deploy.sh
```

**Option C: Using Terraform directly**
```bash
terraform init
terraform plan
terraform apply
```

### 5. Verify Deployment

```bash
# View outputs
make output

# Test the deployment
make test-deployment

# Or manually test
curl $(terraform output -raw cloud_run_url)
```

## Post-Deployment

### Get Your Application URL

```bash
terraform output cloud_run_url
```

### View All Secrets

```bash
make secrets-list
```

### Check Service Status

```bash
make describe
```

### View Logs

```bash
make logs
```

## Common Commands

```bash
# View all available commands
make help

# Update secrets only
make update-secrets

# Update Cloud Run service only
make update-cloudrun

# View current infrastructure
make show

# Destroy everything
make destroy
```

## Troubleshooting

### Authentication Error

**Problem**: `Error: google: could not find default credentials`

**Solution**:
```bash
gcloud auth application-default login
```

### API Not Enabled

**Problem**: `Error 403: Cloud Run API has not been used`

**Solution**:
```bash
gcloud services enable run.googleapis.com secretmanager.googleapis.com --project=ces2026-483021
```

### Permission Denied

**Problem**: `Error 403: Permission denied`

**Solution**: Verify you have Editor or Owner role:
```bash
gcloud projects get-iam-policy ces2026-483021 \
  --flatten="bindings[].members" \
  --filter="bindings.members:user:$(gcloud config get-value account)"
```

### Secret Already Exists

**Problem**: `Error: Secret already exists`

**Solution**: Import existing secret:
```bash
terraform import google_secret_manager_secret.firebase_service_account \
  projects/ces2026-483021/secrets/serviceAccountKey-ces2026
```

## File Structure

```
terraform/
├── main.tf                    # Main infrastructure config
├── variables.tf               # Input variables
├── outputs.tf                 # Output values
├── terraform.tfvars.example   # Example configuration
├── terraform.tfvars          # Your configuration (gitignored)
├── deploy.sh                 # Deployment script
├── Makefile                  # Make commands
├── README.md                 # Full documentation
├── ARCHITECTURE.md           # Architecture details
└── QUICK_START.md           # This file
```

## What Gets Created

- ✅ Secret Manager secrets (3)
- ✅ Service account with minimal permissions
- ✅ Cloud Run service (auto-scaling)
- ✅ IAM policies for secure access
- ✅ API enablement (Cloud Run, Secret Manager, etc.)

## Estimated Costs

**Monthly**: ~$1-10 for low-moderate traffic

- Cloud Run: $0-5
- Secret Manager: $0.06
- Firestore: $0-3
- Networking: ~$1

## Next Steps

1. **Configure Custom Domain** (Optional)
   ```bash
   gcloud run domain-mappings create \
     --service investorhub \
     --domain your-domain.com \
     --region us-central1
   ```

2. **Set Up Monitoring** (Recommended)
   - Create alerting policies
   - Set up dashboards
   - Configure log sinks

3. **Enable CI/CD** (Optional)
   - Set `enable_cloud_build_trigger = true`
   - Connect GitHub repository
   - Push to `main` auto-deploys

4. **Review Security**
   - Audit IAM permissions
   - Review firewall rules
   - Set up security scanning

## Getting Help

- **Terraform Issues**: See [README.md](README.md)
- **Architecture Questions**: See [ARCHITECTURE.md](ARCHITECTURE.md)
- **Full Documentation**: See [TERRAFORM_GUIDE.md](../TERRAFORM_GUIDE.md)

## Cheat Sheet

```bash
# Initial setup
make dev-init

# Deploy
make deploy

# Update
make update-cloudrun

# Monitor
make logs

# Test
make test-deployment

# Clean up
make destroy
```

## Important Notes

⚠️ **Never commit `terraform.tfvars`** - It contains secrets!

✅ **Always review `terraform plan`** before applying

🔒 **Secrets are encrypted** at rest and in transit

📊 **Monitor costs** regularly via GCP Console

🔄 **Rotate secrets** every 90 days (recommended)

## Support

For issues or questions:

1. Check [README.md](README.md) for detailed docs
2. Review [ARCHITECTURE.md](ARCHITECTURE.md) for system design
3. Run `make help` for available commands
4. Check Terraform logs: `export TF_LOG=DEBUG`
