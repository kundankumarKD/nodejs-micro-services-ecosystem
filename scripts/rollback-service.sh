#!/bin/bash

# Service Rollback Script
# Usage: ./scripts/rollback-service.sh <service-name> [previous-version]
# Example: ./scripts/rollback-service.sh user-service v1.2.2

set -e

SERVICE=$1
PREVIOUS_VERSION=${2:-previous}

if [ -z "$SERVICE" ]; then
    echo "❌ Error: Service name required"
    echo "Usage: ./scripts/rollback-service.sh <service-name> [previous-version]"
    exit 1
fi

SERVICE_DIR="services/$SERVICE"

if [ ! -d "$SERVICE_DIR" ]; then
    echo "❌ Error: Service '$SERVICE' not found"
    exit 1
fi

echo "⏪ Rolling back $SERVICE to version: $PREVIOUS_VERSION"
echo ""

# Stop current version
echo "🛑 Stopping current version..."
docker-compose -f "$SERVICE_DIR/docker-compose.yml" down

# Deploy previous version
echo "🔄 Deploying previous version..."
export VERSION=$PREVIOUS_VERSION
docker-compose -f "$SERVICE_DIR/docker-compose.yml" up -d

echo ""
echo "⏳ Waiting for service to start..."
sleep 5

# Verify
CONTAINER_NAME="${SERVICE}-1"
if docker ps | grep -q "$CONTAINER_NAME"; then
    echo "✅ Rollback successful!"
    docker ps --filter "name=$CONTAINER_NAME" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
else
    echo "❌ Rollback failed. Check logs:"
    docker-compose -f "$SERVICE_DIR/docker-compose.yml" logs --tail 50
    exit 1
fi
