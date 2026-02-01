#!/bin/bash

# Security Audit Script for Microservices
# Run this before deploying to production

set -e

echo "🔒 Starting Security Audit..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# Function to print error
error() {
    echo -e "${RED}❌ ERROR: $1${NC}"
    ((ERRORS++))
}

# Function to print warning
warning() {
    echo -e "${YELLOW}⚠️  WARNING: $1${NC}"
    ((WARNINGS++))
}

# Function to print success
success() {
    echo -e "${GREEN}✅ $1${NC}"
}

echo "1. Checking for hardcoded secrets..."
if grep -r "your-super-secret" . --exclude-dir=node_modules --exclude-dir=.git --exclude="*.md" --exclude="security-audit.sh" > /dev/null 2>&1; then
    error "Found hardcoded default secrets in code"
else
    success "No hardcoded default secrets found"
fi

echo ""
echo "2. Checking environment files..."
if [ -f ".env" ]; then
    if grep -q "your-super-secret\|postgres\|admin\|password123" .env; then
        error ".env file contains insecure default values"
    else
        success ".env file looks secure"
    fi
else
    warning ".env file not found (okay for production with env vars)"
fi

echo ""
echo "3. Checking JWT secret length..."
if [ -f ".env" ]; then
    JWT_SECRET=$(grep "^JWT_SECRET=" .env | cut -d'=' -f2)
    if [ ${#JWT_SECRET} -lt 32 ]; then
        error "JWT_SECRET is too short (minimum 32 characters)"
    else
        success "JWT_SECRET length is adequate"
    fi
fi

echo ""
echo "4. Running npm audit..."
if npm audit --audit-level=moderate > /dev/null 2>&1; then
    success "No moderate or higher vulnerabilities found"
else
    warning "npm audit found vulnerabilities - review with 'npm audit'"
fi

echo ""
echo "5. Checking for exposed ports in production..."
if grep -q "ports:" docker-compose.prod.yml | grep -v "#"; then
    warning "Some services expose ports directly in production compose file"
else
    success "No unnecessary port exposure in production"
fi

echo ""
echo "6. Checking Dockerfile security..."
for dockerfile in $(find services -name "Dockerfile"); do
    if grep -q "FROM.*:latest" "$dockerfile"; then
        warning "$dockerfile uses :latest tag (pin specific versions)"
    fi
    
    if ! grep -q "USER" "$dockerfile"; then
        warning "$dockerfile doesn't set non-root USER"
    fi
done

echo ""
echo "7. Checking for SSL/TLS configuration..."
if [ -d "nginx/ssl" ]; then
    if [ -f "nginx/ssl/cert.pem" ] && [ -f "nginx/ssl/key.pem" ]; then
        success "SSL certificates found"
    else
        warning "SSL certificate files not found in nginx/ssl/"
    fi
else
    warning "nginx/ssl directory not found"
fi

echo ""
echo "8. Checking CORS configuration..."
if grep -rq "cors()" services/api-gateway/src --exclude-dir=node_modules; then
    warning "Review CORS configuration in API Gateway for production"
fi

echo ""
echo "9. Checking for debug/development code..."
if grep -r "console.log\|debugger" services --exclude-dir=node_modules | grep -v "logger\|createLogger" > /dev/null 2>&1; then
    warning "Found console.log or debugger statements (review for production)"
fi

echo ""
echo "10. Checking database connection security..."
for config in $(find services -name "config" -type d); do
    if grep -q "ssl.*false" "$config"/*.js 2>/dev/null; then
        warning "Database SSL might be disabled in $config"
    fi
done

echo ""
echo "═══════════════════════════════════════"
echo "Security Audit Complete"
echo "═══════════════════════════════════════"
echo -e "Errors: ${RED}$ERRORS${NC}"
echo -e "Warnings: ${YELLOW}$WARNINGS${NC}"
echo ""

if [ $ERRORS -gt 0 ]; then
    echo -e "${RED}❌ Security audit FAILED. Fix errors before deploying to production.${NC}"
    exit 1
elif [ $WARNINGS -gt 0 ]; then
    echo -e "${YELLOW}⚠️  Security audit passed with warnings. Review warnings before deploying.${NC}"
    exit 0
else
    echo -e "${GREEN}✅ Security audit PASSED. System is ready for production deployment.${NC}"
    exit 0
fi
