terraform {
  required_version = ">= 1.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }

  # Optional: Configure backend for remote state
  # backend "gcs" {
  #   bucket = "ces2026-terraform-state"
  #   prefix = "terraform/state"
  # }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# Enable required APIs
resource "google_project_service" "required_apis" {
  for_each = toset([
    "run.googleapis.com",
    "secretmanager.googleapis.com",
    "firestore.googleapis.com",
    "cloudbuild.googleapis.com",
    "containerregistry.googleapis.com",
    "compute.googleapis.com",
    "iam.googleapis.com",
  ])

  service            = each.value
  disable_on_destroy = false
}

# Create Secret Manager secret for Firebase service account
resource "google_secret_manager_secret" "firebase_service_account" {
  secret_id = "serviceAccountKey-ces2026"

  replication {
    auto {}
  }

  depends_on = [google_project_service.required_apis]
}

# Store the Firebase service account key as a secret version
# Note: You'll need to provide the actual key content via terraform.tfvars
resource "google_secret_manager_secret_version" "firebase_service_account_version" {
  secret      = google_secret_manager_secret.firebase_service_account.id
  secret_data = var.firebase_service_account_key
}

# Create Secret Manager secret for Gemini API key
resource "google_secret_manager_secret" "gemini_api_key" {
  secret_id = "gemini-api-key"

  replication {
    auto {}
  }

  depends_on = [google_project_service.required_apis]
}

resource "google_secret_manager_secret_version" "gemini_api_key_version" {
  secret      = google_secret_manager_secret.gemini_api_key.id
  secret_data = var.gemini_api_key
}

# Create Secret Manager secret for Firebase API key
resource "google_secret_manager_secret" "firebase_api_key" {
  secret_id = "firebase-api-key"

  replication {
    auto {}
  }

  depends_on = [google_project_service.required_apis]
}

resource "google_secret_manager_secret_version" "firebase_api_key_version" {
  secret      = google_secret_manager_secret.firebase_api_key.id
  secret_data = var.firebase_api_key
}

# Service account for Cloud Run
resource "google_service_account" "cloud_run_sa" {
  account_id   = "investorhub-cloud-run"
  display_name = "InvestorHub Cloud Run Service Account"
  description  = "Service account for InvestorHub Cloud Run service"
}

# Grant Secret Manager access to Cloud Run service account
resource "google_secret_manager_secret_iam_member" "cloud_run_secret_access" {
  for_each = {
    firebase_service_account = google_secret_manager_secret.firebase_service_account.id
    gemini_api_key          = google_secret_manager_secret.gemini_api_key.id
    firebase_api_key        = google_secret_manager_secret.firebase_api_key.id
  }

  secret_id = each.value
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# Grant Firestore access to Cloud Run service account
resource "google_project_iam_member" "cloud_run_firestore_user" {
  project = var.firestore_project_id
  role    = "roles/datastore.user"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# Grant Firebase Admin SDK access
resource "google_project_iam_member" "cloud_run_firebase_admin" {
  project = var.firestore_project_id
  role    = "roles/firebase.admin"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

# Cloud Run service
resource "google_cloud_run_service" "investorhub" {
  name     = var.service_name
  location = var.region

  template {
    spec {
      service_account_name = google_service_account.cloud_run_sa.email

      containers {
        image = "gcr.io/${var.project_id}/${var.service_name}:latest"

        ports {
          container_port = 8080
        }

        env {
          name  = "NODE_ENV"
          value = "production"
        }

        env {
          name  = "GOOGLE_CLOUD_PROJECT"
          value = var.firestore_project_id
        }

        env {
          name  = "FRONTEND_URL"
          value = var.frontend_url != "" ? var.frontend_url : "https://${var.service_name}-${data.google_project.project.number}.${var.region}.run.app"
        }

        resources {
          limits = {
            cpu    = "1000m"
            memory = "512Mi"
          }
        }
      }
    }

    metadata {
      annotations = {
        "autoscaling.knative.dev/maxScale"      = "10"
        "run.googleapis.com/client-name"        = "terraform"
        "run.googleapis.com/startup-cpu-boost"  = "true"
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }

  autogenerate_revision_name = true

  depends_on = [
    google_project_service.required_apis,
    google_secret_manager_secret_version.firebase_service_account_version,
  ]
}

# Allow unauthenticated access to Cloud Run service
resource "google_cloud_run_service_iam_member" "public_access" {
  service  = google_cloud_run_service.investorhub.name
  location = google_cloud_run_service.investorhub.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# Data source to get project number
data "google_project" "project" {
  project_id = var.project_id
}

# Cloud Build trigger for automated deployments (optional)
resource "google_cloudbuild_trigger" "github_trigger" {
  count = var.enable_cloud_build_trigger ? 1 : 0

  name        = "investorhub-deploy"
  description = "Deploy InvestorHub on push to main branch"

  github {
    owner = var.github_owner
    name  = var.github_repo
    push {
      branch = "^main$"
    }
  }

  filename = "cloudbuild.yaml"

  substitutions = {
    _REGION      = var.region
    _SERVICE     = var.service_name
    _PROJECT_ID  = var.project_id
  }

  depends_on = [google_project_service.required_apis]
}

# Artifact Registry repository for Docker images
resource "google_artifact_registry_repository" "docker_repo" {
  count = var.create_artifact_registry ? 1 : 0

  location      = var.region
  repository_id = var.artifact_registry_repo
  description   = "Docker repository for InvestorHub"
  format        = "DOCKER"

  depends_on = [google_project_service.required_apis]
}
