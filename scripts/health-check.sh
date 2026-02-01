#!/bin/bash

# Health Check Script for All Services
# Usage: ./scripts/health-check.sh [environment]
# Example: ./scripts/health-check.sh production

ENVIRONMENT=${1:-development}

if [ "$ENVIRONMENT" = "production" ]; then
    BASE_URL="https://api.yourdomain.com"
else
    BASE_URL="http://localhost"
fi

echo "🏥 Running health checks for $ENVIRONMENT environment..."
echo "Base URL: $BASE_URL"
echo ""

FAILED=0

check_service() {
    local service=$1
    local port=$2
    local url="${BASE_URL}:${port}/health"
    
    if [ "$ENVIRONMENT" = "production" ]; then
        url="${BASE_URL}/health"
    fi
    
    echo -n "Checking $service... "
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null)
    
    if [ "$response" = "200" ]; then
        echo "✅ OK"
    else
        echo "❌ FAILED (HTTP $response)"
        ((FAILED++))
    fi
}

# Check individual services
if [ "$ENVIRONMENT" != "production" ]; then
    check_service "API Gateway" 3010
    check_service "User Service" 3011
    check_service "Product Service" 3012
    check_service "Order Service" 3013
else
    check_service "API Gateway" ""
fi

# Check infrastructure
echo ""
echo "Checking infrastructure services..."

if [ "$ENVIRONMENT" != "production" ]; then
    # Consul
    echo -n "Checking Consul... "
    if curl -s http://localhost:8500/v1/status/leader > /dev/null 2>&1; then
        echo "✅ OK"
    else
        echo "❌ FAILED"
        ((FAILED++))
    fi

    # RabbitMQ
    echo -n "Checking RabbitMQ... "
    if curl -s -u admin:admin http://localhost:15672/api/overview > /dev/null 2>&1; then
        echo "✅ OK"
    else
        echo "❌ FAILED"
        ((FAILED++))
    fi

    # Prometheus
    echo -n "Checking Prometheus... "
    if curl -s http://localhost:9095/-/healthy > /dev/null 2>&1; then
        echo "✅ OK"
    else
        echo "❌ FAILED"
        ((FAILED++))
    fi
fi

echo ""
if [ $FAILED -eq 0 ]; then
    echo "✅ All health checks passed!"
    exit 0
else
    echo "❌ $FAILED health check(s) failed!"
    exit 1
fi
