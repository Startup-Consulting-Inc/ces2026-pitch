variable "project_id" {
  description = "GCP project ID for Cloud Run deployment"
  type        = string
  default     = "ces2026-483021"
}

variable "firestore_project_id" {
  description = "GCP project ID for Firestore database"
  type        = string
  default     = "ces2026-87861"
}

variable "region" {
  description = "GCP region for resources"
  type        = string
  default     = "us-central1"
}

variable "service_name" {
  description = "Name of the Cloud Run service"
  type        = string
  default     = "investorhub"
}

variable "artifact_registry_repo" {
  description = "Artifact Registry repository name"
  type        = string
  default     = "investorhub-images"
}

variable "create_artifact_registry" {
  description = "Whether to create Artifact Registry repository"
  type        = bool
  default     = false
}

# Secrets
variable "firebase_service_account_key" {
  description = "Firebase service account key JSON content"
  type        = string
  sensitive   = true
}

variable "gemini_api_key" {
  description = "Gemini API key"
  type        = string
  sensitive   = true
}

variable "firebase_api_key" {
  description = "Firebase Web API key"
  type        = string
  sensitive   = true
}

variable "firebase_messaging_sender_id" {
  description = "Firebase messaging sender ID"
  type        = string
  default     = ""
}

variable "firebase_app_id" {
  description = "Firebase app ID"
  type        = string
  default     = ""
}

# Optional configurations
variable "frontend_url" {
  description = "Frontend URL (auto-generated if not provided)"
  type        = string
  default     = ""
}

variable "enable_cloud_build_trigger" {
  description = "Enable Cloud Build trigger for GitHub"
  type        = bool
  default     = false
}

variable "github_owner" {
  description = "GitHub repository owner"
  type        = string
  default     = ""
}

variable "github_repo" {
  description = "GitHub repository name"
  type        = string
  default     = ""
}
