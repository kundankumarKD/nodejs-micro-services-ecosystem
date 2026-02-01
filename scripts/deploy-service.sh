#!/bin/bash

# Independent Service Deployment Script
# Usage: ./scripts/deploy-service.sh <service-name> [version] [instance]
# Example: ./scripts/deploy-service.sh user-service v1.2.3 1

set -e

SERVICE=$1
VERSION=${2:-latest}
INSTANCE=${3:-1}

if [ -z "$SERVICE" ]; then
    echo "❌ Error: Service name required"
    echo "Usage: ./scripts/deploy-service.sh <service-name> [version] [instance]"
    echo ""
    echo "Available services:"
    echo "  - api-gateway"
    echo "  - user-service"
    echo "  - product-service"
    echo "  - order-service"
    exit 1
fi

SERVICE_DIR="services/$SERVICE"

if [ ! -d "$SERVICE_DIR" ]; then
    echo "❌ Error: Service '$SERVICE' not found in services/"
    exit 1
fi

if [ ! -f "$SERVICE_DIR/docker-compose.yml" ]; then
    echo "❌ Error: docker-compose.yml not found for $SERVICE"
    exit 1
fi

echo "🚀 Deploying $SERVICE (version: $VERSION, instance: $INSTANCE)"
echo ""

# Export environment variables
export VERSION=$VERSION
export INSTANCE=$INSTANCE

# Build and deploy
echo "📦 Building $SERVICE..."
docker-compose -f "$SERVICE_DIR/docker-compose.yml" build

echo ""
echo "🏷️  Tagging image as $SERVICE:$VERSION"
docker tag "$SERVICE:latest" "$SERVICE:$VERSION"

echo ""
echo "🔄 Deploying $SERVICE..."
docker-compose -f "$SERVICE_DIR/docker-compose.yml" up -d

echo ""
echo "⏳ Waiting for service to be healthy..."
sleep 5

# Check if service is running
CONTAINER_NAME="${SERVICE}-${INSTANCE}"
if docker ps | grep -q "$CONTAINER_NAME"; then
    echo "✅ $SERVICE deployed successfully!"
    echo ""
    echo "Container: $CONTAINER_NAME"
    echo "Image: $SERVICE:$VERSION"
    echo ""
    docker ps --filter "name=$CONTAINER_NAME" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
else
    echo "❌ Deployment failed. Checking logs..."
    docker-compose -f "$SERVICE_DIR/docker-compose.yml" logs --tail 50
    exit 1
fi

echo ""
echo "📊 Service health check..."
# Give it a moment to register with Consul
sleep 3

# Check Consul registration
if command -v curl &> /dev/null; then
    if curl -s http://localhost:8500/v1/catalog/service/$SERVICE | grep -q "$SERVICE"; then
        echo "✅ Service registered with Consul"
    else
        echo "⚠️  Warning: Service not yet registered with Consul"
    fi
fi

echo ""
echo "🎉 Deployment complete!"
echo ""
echo "To view logs: docker logs -f $CONTAINER_NAME"
echo "To rollback: ./scripts/rollback-service.sh $SERVICE"
