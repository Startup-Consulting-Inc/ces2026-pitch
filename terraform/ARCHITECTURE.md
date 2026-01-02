# InvestorHub Infrastructure Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Internet / Users                             │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                                 │ HTTPS
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      Google Cloud Load Balancer                      │
│                    (Managed by Cloud Run)                            │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                                 ▼
                    ┌────────────────────────┐
                    │    Cloud Run Service   │
                    │    "investorhub"       │
                    │                        │
                    │  Container:            │
                    │  ┌──────────────────┐  │
                    │  │  Node.js 20      │  │
                    │  │  Express Backend │  │
                    │  │  React Frontend  │  │
                    │  │  (Static)        │  │
                    │  └──────────────────┘  │
                    │                        │
                    │  Resources:            │
                    │  • 1 vCPU              │
                    │  • 512Mi RAM           │
                    │  • Auto-scale: 0-10    │
                    └───┬────────────────┬───┘
                        │                │
          ┌─────────────┘                └──────────────┐
          │                                             │
          ▼                                             ▼
┌─────────────────────┐                    ┌────────────────────────┐
│  Secret Manager     │                    │  Service Account       │
│                     │                    │                        │
│  Secrets:           │                    │  investorhub-cloud-run │
│  • Firebase SA Key  │◄───────────────────┤                        │
│  • Gemini API Key   │    Read Access     │  Permissions:          │
│  • Firebase API Key │                    │  • Secret Accessor     │
│                     │                    │  • Firestore User      │
│  Encryption:        │                    │  • Firebase Admin      │
│  • At rest: AES-256 │                    └────────┬───────────────┘
│  • In transit: TLS  │                             │
└─────────────────────┘                             │
                                                    │
                                                    │ Auth
                                                    ▼
                              ┌─────────────────────────────────┐
                              │    Firestore Database           │
                              │    (Project: ces2026-87861)     │
                              │                                 │
                              │    Collections:                 │
                              │    • investments                │
                              │                                 │
                              │    Features:                    │
                              │    • Real-time updates          │
                              │    • Auto-scaling               │
                              │    • Multi-region replication   │
                              └─────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                      CI/CD Pipeline (Optional)                       │
│                                                                      │
│   GitHub Repo ──Push──► Cloud Build ──Build──► Container Registry  │
│                              │                          │            │
│                              └──────Deploy─────────────►│            │
│                                                    Cloud Run         │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Cloud Run Service

**Purpose**: Hosts the containerized full-stack application

**Configuration**:
- **Name**: `investorhub`
- **Region**: `us-central1`
- **Container**: Node.js 20 Alpine
- **Port**: 8080
- **Scaling**:
  - Min instances: 0 (scale to zero)
  - Max instances: 10
  - Concurrency: 80 requests/instance
- **Resources**:
  - CPU: 1 vCPU (1000m)
  - Memory: 512Mi
  - Request timeout: 300s

**Networking**:
- Ingress: All traffic allowed
- Access: Public (allUsers invoker)
- Protocol: HTTPS only (enforced)
- Domain: Auto-generated Cloud Run URL

**Environment Variables**:
```
NODE_ENV=production
GOOGLE_CLOUD_PROJECT=ces2026-87861
FRONTEND_URL=https://investorhub-*.run.app
PORT=8080
```

### 2. Secret Manager

**Purpose**: Secure storage for sensitive credentials

**Secrets Managed**:

1. **serviceAccountKey-ces2026**
   - Firebase Admin SDK service account
   - Used for Firestore and Firebase Auth access
   - Auto-rotated every 90 days (recommended)

2. **gemini-api-key**
   - Google Gemini AI API key
   - Used for AI features
   - Rotated periodically

3. **firebase-api-key**
   - Firebase web API key
   - Used for client-side Firebase SDK
   - Public but rate-limited

**Security Features**:
- Encryption at rest: Google-managed AES-256
- Encryption in transit: TLS 1.2+
- Access logging: Cloud Audit Logs
- Version control: All versions retained
- IAM-based access control

### 3. Service Account

**Purpose**: Identity for Cloud Run service with least-privilege access

**Details**:
- **Name**: `investorhub-cloud-run`
- **Email**: `investorhub-cloud-run@ces2026-483021.iam.gserviceaccount.com`
- **Type**: User-managed service account

**Permissions**:

In Project `ces2026-483021`:
- `roles/secretmanager.secretAccessor` - Read secrets
- `roles/logging.logWriter` - Write logs

In Project `ces2026-87861`:
- `roles/datastore.user` - Read/write Firestore
- `roles/firebase.admin` - Firebase Admin SDK access

**Security**:
- No service account keys generated
- Uses workload identity
- Scoped to specific resources
- Activity logged in Cloud Audit Logs

### 4. Firestore Database

**Purpose**: NoSQL database for investment data

**Configuration**:
- **Project**: `ces2026-87861`
- **Mode**: Native mode
- **Location**: Multi-region (nam5)
- **Collections**: `investments`

**Data Model**:
```json
{
  "investments": {
    "{investorEmail}_{companyName}_{projectId}": {
      "investorName": "string",
      "companyName": "string",
      "organization": "string",
      "projectId": "number",
      "scores": {
        "Problem and Solution": "number (1-5)",
        "Market Opportunity": "number (1-5)",
        "Team": "number (1-5)",
        "Business Model & Traction": "number (1-5)",
        "Competitive Advantage": "number (1-5)",
        "Presentation & Storytelling": "number (1-5)"
      },
      "overallComment": "string",
      "submissionTimestamp": "timestamp",
      "lastUpdatedBy": "string"
    }
  }
}
```

**Features**:
- Real-time listeners
- Atomic operations
- Automatic indexing
- Multi-region replication
- Daily backups

### 5. Container Registry / Artifact Registry

**Purpose**: Store Docker images

**Current**: Using Container Registry (GCR)
**Migration**: Artifact Registry (recommended)

**Image Storage**:
- **Location**: `gcr.io/ces2026-483021/investorhub`
- **Tags**: `latest`, versioned tags
- **Vulnerability scanning**: Enabled
- **Binary authorization**: Optional

### 6. Cloud Build (Optional)

**Purpose**: Automated CI/CD pipeline

**Trigger**:
- Source: GitHub repository
- Branch: `main`
- Action: Push events

**Pipeline Steps**:
1. Build Docker image
2. Push to Container Registry
3. Deploy to Cloud Run
4. Run health checks

**Configuration**: `cloudbuild.yaml`

## Network Architecture

### Request Flow

1. **User Request**
   ```
   User Browser → Cloud DNS → Google Load Balancer
   ```

2. **Load Balancing**
   ```
   Load Balancer → Cloud Run Instance (auto-selected)
   ```

3. **Application Processing**
   ```
   Cloud Run → Retrieve Secrets → Process Request
   ```

4. **Data Access**
   ```
   Cloud Run → Service Account Auth → Firestore
   ```

5. **Response**
   ```
   Firestore → Cloud Run → Load Balancer → User
   ```

### Security Layers

1. **Transport Security**
   - TLS 1.2+ enforced
   - Automatic certificate management
   - HSTS headers

2. **Authentication**
   - Firebase Authentication
   - Custom tokens for judges
   - Email-based access links

3. **Authorization**
   - JWT verification
   - Email whitelist
   - Per-request authorization

4. **Data Security**
   - Firestore security rules
   - Field-level encryption
   - Audit logging

## Monitoring & Observability

### Cloud Logging

**Log Types**:
- Application logs (stdout/stderr)
- Request logs (HTTP access)
- Audit logs (admin activity)

**Retention**: 30 days (default)

### Cloud Monitoring

**Metrics Tracked**:
- Request count
- Request latency (p50, p95, p99)
- Error rate
- Instance count
- CPU utilization
- Memory utilization

**Alerts** (Recommended):
- Error rate > 1%
- Latency p95 > 1000ms
- Instance count = max_instances

### Cloud Trace

**Tracing**:
- Request tracing enabled
- Latency breakdown
- Dependency analysis

## Disaster Recovery

### Backup Strategy

1. **Firestore**
   - Daily automated backups
   - Point-in-time recovery (7 days)
   - Export to Cloud Storage (optional)

2. **Secrets**
   - All versions retained
   - Encrypted backups
   - Cross-region replication

3. **Container Images**
   - Immutable tags
   - Multiple versions retained
   - Cross-region replication

### Recovery Procedures

1. **Service Failure**
   ```bash
   # Redeploy previous version
   gcloud run deploy investorhub \
     --image=gcr.io/ces2026-483021/investorhub:v1.2.3
   ```

2. **Data Corruption**
   ```bash
   # Restore Firestore backup
   gcloud firestore import gs://backup-bucket/backup-name
   ```

3. **Secret Compromise**
   ```bash
   # Rotate secret immediately
   terraform apply -target=google_secret_manager_secret_version.compromised_secret
   ```

### RTO/RPO Targets

- **RTO** (Recovery Time Objective): < 1 hour
- **RPO** (Recovery Point Objective): < 1 hour
- **Availability SLA**: 99.5% (Cloud Run tier)

## Cost Optimization

### Current Costs (Estimated)

| Service | Usage | Monthly Cost |
|---------|-------|--------------|
| Cloud Run | 100K requests, 100 GB-hours | $0-5 |
| Secret Manager | 3 secrets, 1K accesses | $0.06 |
| Firestore | 50K reads, 10K writes | $0-3 |
| Cloud Storage | 1 GB images | $0.02 |
| Networking | 10 GB egress | $1.20 |
| **Total** | | **~$1-10/month** |

### Optimization Strategies

1. **Reduce Cloud Run resources**
   - Lower memory: 512Mi → 256Mi
   - Reduce max instances: 10 → 5
   - Savings: ~30%

2. **Optimize container image**
   - Use multi-stage builds ✓
   - Minimize layers ✓
   - Alpine base image ✓
   - Savings: Faster deployments

3. **Firestore optimization**
   - Index optimization
   - Batch operations
   - Caching strategy
   - Savings: ~20-40%

4. **Cold start optimization**
   - Minimum instances: 0 → 1 (costs more)
   - Startup CPU boost: Enabled ✓
   - Trade-off: Cost vs. latency

## Security Best Practices

### Implemented

✅ **Least Privilege**: Service account has minimal permissions
✅ **Secret Management**: All secrets in Secret Manager
✅ **Encryption**: At rest and in transit
✅ **Authentication**: Firebase Auth with email verification
✅ **Audit Logging**: Cloud Audit Logs enabled
✅ **Network Security**: HTTPS only, no custom VPC needed
✅ **Container Security**: Non-root user, minimal base image

### Recommended Additions

- [ ] **WAF**: Cloud Armor for DDoS protection
- [ ] **Rate Limiting**: Application-level rate limits
- [ ] **Vulnerability Scanning**: Binary authorization
- [ ] **Secret Rotation**: Automated 90-day rotation
- [ ] **Security Scanning**: Container vulnerability scanning
- [ ] **Pen Testing**: Annual security assessment

## Compliance

### Data Residency

- Firestore: Multi-region US (nam5)
- Cloud Run: us-central1 (Iowa, USA)
- Secrets: Global with auto-replication
- Compliant with: US data residency requirements

### Privacy

- GDPR: User data can be exported/deleted
- CCPA: California privacy rights supported
- Data retention: Configurable per collection

## Future Enhancements

### Scalability

1. **CDN Integration**
   - Cloud CDN for static assets
   - Reduced latency globally
   - Lower bandwidth costs

2. **Multi-Region Deployment**
   - Deploy to multiple regions
   - Global load balancing
   - Improved availability

3. **Database Optimization**
   - Read replicas
   - Caching layer (Memorystore)
   - Query optimization

### Features

1. **Advanced Monitoring**
   - Custom dashboards
   - SLO/SLA tracking
   - Anomaly detection

2. **Advanced Security**
   - VPC Service Controls
   - Private Google Access
   - Customer-managed encryption keys

3. **CI/CD Enhancement**
   - Automated testing
   - Canary deployments
   - Blue/green deployments

## References

- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Secret Manager Best Practices](https://cloud.google.com/secret-manager/docs/best-practices)
- [Firestore Data Model](https://firebase.google.com/docs/firestore/data-model)
- [Terraform GCP Provider](https://registry.terraform.io/providers/hashicorp/google/latest/docs)
