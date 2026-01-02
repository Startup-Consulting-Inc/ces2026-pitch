.PHONY: help init plan apply deploy destroy validate format clean check-auth setup

# Default project configuration
PROJECT_ID ?= ces2026-483021
REGION ?= us-central1
SERVICE_NAME ?= investorhub

# Colors for output
GREEN := \033[0;32m
YELLOW := \033[1;33m
RED := \033[0;31m
NC := \033[0m # No Color

help: ## Show this help message
	@echo "$(GREEN)InvestorHub Terraform Makefile$(NC)"
	@echo ""
	@echo "$(YELLOW)Usage:$(NC)"
	@echo "  make [target]"
	@echo ""
	@echo "$(YELLOW)Targets:$(NC)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-15s$(NC) %s\n", $$1, $$2}'

check-auth: ## Check GCP authentication
	@echo "$(YELLOW)Checking GCP authentication...$(NC)"
	@gcloud auth application-default print-access-token > /dev/null 2>&1 || \
		(echo "$(RED)Not authenticated. Run: gcloud auth application-default login$(NC)" && exit 1)
	@echo "$(GREEN)✓ Authenticated$(NC)"

setup: check-auth ## Initial setup - copy example tfvars
	@if [ ! -f terraform.tfvars ]; then \
		cp terraform.tfvars.example terraform.tfvars; \
		echo "$(GREEN)✓ Created terraform.tfvars from example$(NC)"; \
		echo "$(YELLOW)⚠ Please edit terraform.tfvars with your actual values$(NC)"; \
	else \
		echo "$(YELLOW)terraform.tfvars already exists$(NC)"; \
	fi

init: check-auth ## Initialize Terraform
	@echo "$(YELLOW)Initializing Terraform...$(NC)"
	@terraform init
	@echo "$(GREEN)✓ Terraform initialized$(NC)"

validate: ## Validate Terraform configuration
	@echo "$(YELLOW)Validating configuration...$(NC)"
	@terraform validate
	@echo "$(GREEN)✓ Configuration is valid$(NC)"

format: ## Format Terraform files
	@echo "$(YELLOW)Formatting Terraform files...$(NC)"
	@terraform fmt -recursive
	@echo "$(GREEN)✓ Files formatted$(NC)"

plan: init ## Create Terraform execution plan
	@echo "$(YELLOW)Creating Terraform plan...$(NC)"
	@terraform plan -out=tfplan
	@echo "$(GREEN)✓ Plan created$(NC)"

apply: ## Apply Terraform plan
	@if [ ! -f tfplan ]; then \
		echo "$(RED)No plan file found. Run 'make plan' first$(NC)"; \
		exit 1; \
	fi
	@echo "$(YELLOW)Applying Terraform plan...$(NC)"
	@terraform apply tfplan
	@rm -f tfplan
	@echo "$(GREEN)✓ Infrastructure deployed$(NC)"
	@$(MAKE) output

deploy: plan ## Plan and apply in one step
	@echo ""
	@echo "$(YELLOW)Review the plan above. Continue? [yes/no]$(NC)"
	@read -r response; \
	if [ "$$response" = "yes" ]; then \
		$(MAKE) apply; \
	else \
		echo "$(YELLOW)Deployment cancelled$(NC)"; \
		rm -f tfplan; \
	fi

destroy: check-auth ## Destroy all infrastructure
	@echo "$(RED)WARNING: This will destroy all infrastructure!$(NC)"
	@echo "$(YELLOW)Type 'destroy' to confirm:$(NC)"
	@read -r response; \
	if [ "$$response" = "destroy" ]; then \
		terraform destroy; \
		echo "$(GREEN)✓ Infrastructure destroyed$(NC)"; \
	else \
		echo "$(YELLOW)Destroy cancelled$(NC)"; \
	fi

output: ## Show Terraform outputs
	@echo ""
	@echo "$(GREEN)═══════════════════════════════════════$(NC)"
	@echo "$(GREEN)         Deployment Outputs            $(NC)"
	@echo "$(GREEN)═══════════════════════════════════════$(NC)"
	@terraform output

show: ## Show current Terraform state
	@terraform show

state-list: ## List all resources in state
	@terraform state list

clean: ## Clean up temporary files
	@echo "$(YELLOW)Cleaning up temporary files...$(NC)"
	@rm -f tfplan
	@rm -f terraform-debug.log
	@echo "$(GREEN)✓ Cleaned$(NC)"

update-secrets: init ## Update only secrets
	@echo "$(YELLOW)Updating secrets...$(NC)"
	@terraform apply \
		-target=google_secret_manager_secret_version.firebase_service_account_version \
		-target=google_secret_manager_secret_version.gemini_api_key_version \
		-target=google_secret_manager_secret_version.firebase_api_key_version
	@echo "$(GREEN)✓ Secrets updated$(NC)"

update-cloudrun: init ## Update only Cloud Run service
	@echo "$(YELLOW)Updating Cloud Run service...$(NC)"
	@terraform apply -target=google_cloud_run_service.investorhub
	@echo "$(GREEN)✓ Cloud Run service updated$(NC)"

logs: ## View Cloud Run logs
	@echo "$(YELLOW)Fetching Cloud Run logs...$(NC)"
	@gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=$(SERVICE_NAME)" \
		--project=$(PROJECT_ID) \
		--limit=50 \
		--format=json

services: ## List deployed Cloud Run services
	@gcloud run services list --project=$(PROJECT_ID) --region=$(REGION)

describe: ## Describe Cloud Run service
	@gcloud run services describe $(SERVICE_NAME) \
		--project=$(PROJECT_ID) \
		--region=$(REGION)

secrets-list: ## List all secrets
	@gcloud secrets list --project=$(PROJECT_ID)

test-deployment: output ## Test the deployed service
	@echo "$(YELLOW)Testing deployment...$(NC)"
	@URL=$$(terraform output -raw cloud_run_url); \
	if curl -f -s "$$URL" > /dev/null; then \
		echo "$(GREEN)✓ Service is responding$(NC)"; \
	else \
		echo "$(RED)✗ Service is not responding$(NC)"; \
		exit 1; \
	fi

cost-estimate: ## Estimate monthly costs
	@echo "$(YELLOW)Current infrastructure:$(NC)"
	@echo "  - Cloud Run: ~\$$0-5 (based on traffic)"
	@echo "  - Secret Manager: ~\$$0.06 (3 secrets)"
	@echo "  - Firestore: ~\$$0-10 (free tier)"
	@echo "  - Container Registry: ~\$$0.10-1.00"
	@echo ""
	@echo "$(GREEN)Estimated total: ~\$$0-20/month$(NC)"

# Development helpers
dev-init: setup init validate format ## Complete dev setup

ci-deploy: init validate plan apply ## CI/CD deployment (no prompts)

quick-deploy: ## Quick deploy (skip plan review)
	@$(MAKE) init
	@terraform apply -auto-approve
	@$(MAKE) output
