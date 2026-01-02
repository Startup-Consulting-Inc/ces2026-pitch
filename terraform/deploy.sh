#!/bin/bash

# InvestorHub Terraform Deployment Script
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

check_requirements() {
    print_info "Checking requirements..."

    if ! command -v terraform &> /dev/null; then
        print_error "Terraform is not installed. Please install it first."
        exit 1
    fi

    if ! command -v gcloud &> /dev/null; then
        print_error "gcloud CLI is not installed. Please install it first."
        exit 1
    fi

    print_success "All requirements met"
}

check_auth() {
    print_info "Checking GCP authentication..."

    if ! gcloud auth application-default print-access-token &> /dev/null; then
        print_error "Not authenticated with GCP. Please run: gcloud auth application-default login"
        exit 1
    fi

    print_success "GCP authentication verified"
}

check_tfvars() {
    if [ ! -f "terraform.tfvars" ]; then
        print_error "terraform.tfvars not found!"
        print_info "Copy terraform.tfvars.example and fill in your values:"
        echo "  cp terraform.tfvars.example terraform.tfvars"
        exit 1
    fi
    print_success "terraform.tfvars found"
}

init_terraform() {
    print_info "Initializing Terraform..."
    terraform init
    print_success "Terraform initialized"
}

plan_terraform() {
    print_info "Creating Terraform plan..."
    terraform plan -out=tfplan
    print_success "Plan created successfully"
}

apply_terraform() {
    print_info "Applying Terraform configuration..."
    terraform apply tfplan
    rm -f tfplan
    print_success "Infrastructure deployed successfully"
}

show_outputs() {
    print_info "Deployment outputs:"
    echo ""
    terraform output
}

# Main script
echo "========================================="
echo "  InvestorHub Terraform Deployment"
echo "========================================="
echo ""

# Check if running from terraform directory
if [ ! -f "main.tf" ]; then
    print_error "Please run this script from the terraform directory"
    exit 1
fi

# Run checks
check_requirements
check_auth
check_tfvars

# Deployment steps
case "${1:-deploy}" in
    init)
        init_terraform
        ;;
    plan)
        init_terraform
        plan_terraform
        ;;
    deploy)
        init_terraform
        plan_terraform

        echo ""
        print_info "Review the plan above. Do you want to apply these changes? (yes/no)"
        read -r response

        if [ "$response" = "yes" ]; then
            apply_terraform
            show_outputs
        else
            print_info "Deployment cancelled"
            rm -f tfplan
            exit 0
        fi
        ;;
    apply)
        apply_terraform
        show_outputs
        ;;
    destroy)
        echo ""
        print_error "WARNING: This will destroy all infrastructure!"
        print_info "Are you sure you want to continue? (type 'destroy' to confirm)"
        read -r response

        if [ "$response" = "destroy" ]; then
            terraform destroy
            print_success "Infrastructure destroyed"
        else
            print_info "Destroy cancelled"
            exit 0
        fi
        ;;
    *)
        echo "Usage: $0 {init|plan|deploy|apply|destroy}"
        echo ""
        echo "Commands:"
        echo "  init    - Initialize Terraform"
        echo "  plan    - Create execution plan"
        echo "  deploy  - Plan and apply (default)"
        echo "  apply   - Apply existing plan"
        echo "  destroy - Destroy all infrastructure"
        exit 1
        ;;
esac

echo ""
print_success "Done!"
