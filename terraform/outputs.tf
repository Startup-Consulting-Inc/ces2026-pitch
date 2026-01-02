output "cloud_run_url" {
  description = "URL of the deployed Cloud Run service"
  value       = google_cloud_run_service.investorhub.status[0].url
}

output "service_account_email" {
  description = "Email of the Cloud Run service account"
  value       = google_service_account.cloud_run_sa.email
}

output "project_number" {
  description = "GCP project number"
  value       = data.google_project.project.number
}

output "firebase_secret_name" {
  description = "Name of the Firebase service account secret"
  value       = google_secret_manager_secret.firebase_service_account.secret_id
}

output "gemini_secret_name" {
  description = "Name of the Gemini API key secret"
  value       = google_secret_manager_secret.gemini_api_key.secret_id
}

output "firebase_api_secret_name" {
  description = "Name of the Firebase API key secret"
  value       = google_secret_manager_secret.firebase_api_key.secret_id
}

output "artifact_registry_repo" {
  description = "Artifact Registry repository URL"
  value       = var.create_artifact_registry ? "${var.region}-docker.pkg.dev/${var.project_id}/${var.artifact_registry_repo}" : "Not created"
}
