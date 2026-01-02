#!/bin/bash

# Judge Authentication Management Script
set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

print_header() {
    echo ""
    echo "========================================="
    echo "  Judge Authentication Manager"
    echo "========================================="
    echo ""
}

check_service_account() {
    if [ ! -f "serviceAccountKey.json" ]; then
        print_error "serviceAccountKey.json not found!"
        print_info "Please add your Firebase service account key to the backend directory"
        exit 1
    fi
    print_success "Service account key found"
}

show_menu() {
    echo "Select an option:"
    echo ""
    echo "  1) Create Firebase users for judges"
    echo "  2) Generate authentication links (production)"
    echo "  3) Generate authentication links (local)"
    echo "  4) Do both (create users + generate links)"
    echo "  5) View existing judge users"
    echo "  6) Exit"
    echo ""
    read -p "Enter choice [1-6]: " choice
}

create_users() {
    print_info "Creating Firebase users for judges..."
    node create-judge-users.js
    print_success "Users created successfully!"
}

generate_links_prod() {
    print_info "Generating production authentication links..."
    node generate-judge-links.js
    print_success "Links generated successfully!"
    echo ""
    print_info "Links saved to backend directory (check judge-links-*.txt)"
}

generate_links_local() {
    print_info "Generating local authentication links..."
    node generate-judge-links.js --local
    print_success "Links generated successfully!"
    echo ""
    print_info "Links saved to backend directory (check judge-links-*.txt)"
}

view_users() {
    if [ -f "judge-users.json" ]; then
        print_info "Current judge users:"
        cat judge-users.json | jq '.[].email' 2>/dev/null || cat judge-users.json
    else
        print_error "No judge users found. Run option 1 first."
    fi
}

# Main script
print_header

# Check if in backend directory
if [ ! -f "package.json" ]; then
    print_error "Please run this script from the backend directory"
    exit 1
fi

check_service_account

while true; do
    show_menu

    case $choice in
        1)
            create_users
            ;;
        2)
            generate_links_prod
            ;;
        3)
            generate_links_local
            ;;
        4)
            create_users
            echo ""
            generate_links_prod
            ;;
        5)
            view_users
            ;;
        6)
            print_info "Goodbye!"
            exit 0
            ;;
        *)
            print_error "Invalid choice. Please try again."
            ;;
    esac

    echo ""
    read -p "Press Enter to continue..."
    echo ""
done
