# Independent Service Deployment Guide

This guide explains how to deploy, update, and rollback individual microservices independently without affecting other services.

## Overview

Independent deployment allows you to:
- Deploy/update one service without touching others
- Version services independently
- Rollback individual services
- Scale services independently
- Reduce deployment risk and downtime

## Architecture

Each service has:
- **Own docker-compose.yml** - Independent deployment configuration
- **Own versioning** - Semantic versioning per service
- **Own resources** - CPU/memory limits
- **Shared network** - Communication via external network
- **Service discovery** - Consul for dynamic discovery

## Prerequisites

1. **Infrastructure must be running** (databases, Consul, Redis, RabbitMQ)
2. **Shared network must exist**
3. **Environment variables configured**

### Setup Infrastructure

```bash
# Start infrastructure services (one-time setup)
docker-compose up -d postgres-user postgres-product postgres-order redis rabbitmq consul prometheus grafana

# Create shared network (if not exists)
docker network create docker_project_microservices-network
```

## Independent Deployment

### Deploy a Single Service

```bash
# Using deployment script (recommended)
./scripts/deploy-service.sh user-service v1.2.3

# Or manually
cd services/user-service
VERSION=v1.2.3 docker-compose up -d
```

### Deploy Multiple Instances (Scaling)

```bash
# Deploy instance 1
INSTANCE=1 PORT=3011 ./scripts/deploy-service.sh user-service v1.2.3

# Deploy instance 2
INSTANCE=2 PORT=3021 ./scripts/deploy-service.sh user-service v1.2.3

# Deploy instance 3
INSTANCE=3 PORT=3031 ./scripts/deploy-service.sh user-service v1.2.3
```

### Update a Service

```bash
# Build new version
cd services/user-service
docker build -t user-service:v1.3.0 -f Dockerfile ../..

# Deploy new version
VERSION=v1.3.0 docker-compose up -d

# Or use script
./scripts/deploy-service.sh user-service v1.3.0
```

### Rollback a Service

```bash
# Rollback to previous version
./scripts/rollback-service.sh user-service v1.2.2

# Or manually
cd services/user-service
VERSION=v1.2.2 docker-compose up -d --force-recreate
```

## Service-Specific Deployment

### API Gateway

```bash
# Deploy
./scripts/deploy-service.sh api-gateway v2.1.0

# Check status
docker logs -f api-gateway-1

# Verify Consul registration
curl http://localhost:8500/v1/catalog/service/api-gateway
```

### User Service

```bash
# Deploy
./scripts/deploy-service.sh user-service v1.5.0

# Run database migrations (if needed)
docker exec user-service-1 npm run migrate

# Test endpoint
curl http://localhost:3011/health
```

### Product Service

```bash
# Deploy
./scripts/deploy-service.sh product-service v1.8.2

# Clear Redis cache after deployment
docker exec redis redis-cli FLUSHDB

# Test
curl http://localhost:3012/health
```

### Order Service

```bash
# Deploy
./scripts/deploy-service.sh order-service v2.0.1

# Check RabbitMQ connection
docker exec order-service-1 wget -qO- http://rabbitmq:15672/api/overview

# Test
curl http://localhost:3013/health
```

## Versioning Strategy

### Semantic Versioning

Use semantic versioning: `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes (v1.0.0 → v2.0.0)
- **MINOR**: New features, backward compatible (v1.0.0 → v1.1.0)
- **PATCH**: Bug fixes (v1.0.0 → v1.0.1)

### Version Tags

```bash
# Tag image with version
docker tag user-service:latest user-service:v1.2.3
docker tag user-service:latest user-service:v1.2
docker tag user-service:latest user-service:v1
docker tag user-service:latest user-service:latest

# Push to registry
docker push your-registry.com/user-service:v1.2.3
```

## Blue-Green Deployment

Deploy new version alongside old version, then switch traffic:

```bash
# Deploy green (new version)
INSTANCE=green PORT=3021 VERSION=v2.0.0 \
  docker-compose -f services/user-service/docker-compose.yml up -d

# Test green instance
curl http://localhost:3021/health

# If tests pass, update API Gateway to route to green
# Then stop blue (old version)
docker stop user-service-1
docker rm user-service-1

# Rename green to primary
docker rename user-service-green user-service-1
```

## Canary Deployment

Gradually roll out new version to subset of users:

```bash
# Deploy canary (10% of traffic)
INSTANCE=canary PORT=3021 VERSION=v2.0.0 \
  docker-compose -f services/user-service/docker-compose.yml up -d

# Monitor metrics for canary
# If successful, deploy to more instances
# If issues, rollback canary

./scripts/rollback-service.sh user-service v1.9.0
```

## Zero-Downtime Deployment

### Strategy 1: Rolling Update

```bash
# Deploy new version with different instance name
INSTANCE=2 PORT=3021 VERSION=v2.0.0 \
  ./scripts/deploy-service.sh user-service

# Wait for health check to pass
sleep 10

# Stop old version
docker stop user-service-1

# Rename new version to primary
docker rename user-service-2 user-service-1
```

### Strategy 2: Overlapping Deployment

```bash
# Start new version (both running simultaneously)
INSTANCE=new VERSION=v2.0.0 \
  docker-compose -f services/user-service/docker-compose.yml up -d

# Consul will load balance between both versions
# Monitor for 5 minutes

# If stable, stop old version
docker stop user-service-1
docker rm user-service-1
docker rename user-service-new user-service-1
```

## Monitoring During Deployment

### Check Service Health

```bash
# Health endpoint
curl http://localhost:3011/health

# Consul health
curl http://localhost:8500/v1/health/service/user-service

# Container status
docker ps --filter "name=user-service"

# Logs
docker logs -f user-service-1 --tail 100
```

### Monitor Metrics

```bash
# Prometheus metrics
curl http://localhost:3011/metrics

# Check error rate
curl http://localhost:9095/api/v1/query?query=rate(http_requests_total{status=~"5.."}[5m])

# Check latency
curl http://localhost:9095/api/v1/query?query=http_request_duration_seconds
```

## Troubleshooting

### Service Won't Start

```bash
# Check logs
docker logs user-service-1

# Check environment variables
docker exec user-service-1 env

# Check network connectivity
docker exec user-service-1 ping postgres-user
docker exec user-service-1 ping consul
```

### Service Not Registering with Consul

```bash
# Check Consul logs
docker logs consul

# Verify SERVICE_HOST is set
docker exec user-service-1 env | grep SERVICE_HOST

# Check Consul API
curl http://localhost:8500/v1/catalog/services
```

### Database Connection Issues

```bash
# Test database connection
docker exec user-service-1 pg_isready -h postgres-user -U postgres

# Check database logs
docker logs postgres-user

# Verify credentials
docker exec user-service-1 env | grep DB_
```

### Port Conflicts

```bash
# Check what's using the port
lsof -i :3011

# Use different port
PORT=3021 ./scripts/deploy-service.sh user-service v1.2.3
```

## Best Practices

### 1. Always Version Your Deployments

```bash
# ❌ Bad - using latest
./scripts/deploy-service.sh user-service latest

# ✅ Good - explicit version
./scripts/deploy-service.sh user-service v1.2.3
```

### 2. Test Before Production

```bash
# Deploy to test environment first
NODE_ENV=staging ./scripts/deploy-service.sh user-service v1.2.3

# Run integration tests
npm run test:integration

# Then deploy to production
NODE_ENV=production ./scripts/deploy-service.sh user-service v1.2.3
```

### 3. Keep Previous Version Available

```bash
# Don't delete old images immediately
docker images | grep user-service

# Keep last 3 versions for quick rollback
```

### 4. Monitor After Deployment

```bash
# Watch logs for 5 minutes
docker logs -f user-service-1

# Check error rates in Grafana
# Monitor Consul health checks
```

### 5. Document Deployment

```bash
# Create deployment log
echo "$(date): Deployed user-service v1.2.3 by $(whoami)" >> deployments.log

# Tag in git
git tag user-service-v1.2.3
git push origin user-service-v1.2.3
```

## Deployment Checklist

Before deploying:

- [ ] Code reviewed and approved
- [ ] Tests passing (unit, integration, e2e)
- [ ] Version number incremented
- [ ] Changelog updated
- [ ] Database migrations ready (if needed)
- [ ] Environment variables configured
- [ ] Rollback plan documented
- [ ] Team notified

During deployment:

- [ ] Deploy to staging first
- [ ] Run smoke tests
- [ ] Monitor metrics for 5-10 minutes
- [ ] Check Consul registration
- [ ] Verify health endpoints

After deployment:

- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Verify integrations working
- [ ] Update documentation
- [ ] Notify team of completion

## Emergency Rollback

If something goes wrong:

```bash
# Quick rollback
./scripts/rollback-service.sh user-service v1.2.2

# Or manual rollback
docker stop user-service-1
docker rm user-service-1
VERSION=v1.2.2 docker-compose -f services/user-service/docker-compose.yml up -d

# Check status
docker ps | grep user-service
curl http://localhost:3011/health
```

## Advanced: CI/CD Integration

### GitHub Actions Example

```yaml
# Deploy specific service on tag push
on:
  push:
    tags:
      - 'user-service-v*'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Extract version
        id: version
        run: echo "VERSION=${GITHUB_REF#refs/tags/user-service-}" >> $GITHUB_OUTPUT
      
      - name: Deploy service
        run: |
          ./scripts/deploy-service.sh user-service ${{ steps.version.outputs.VERSION }}
```

## Summary

Independent deployment gives you:

✅ **Flexibility** - Deploy services on different schedules  
✅ **Safety** - Isolate deployment failures  
✅ **Speed** - Faster deployments (only changed service)  
✅ **Scalability** - Scale services independently  
✅ **Rollback** - Quick rollback of individual services  

Use the provided scripts for consistent, reliable deployments:
- `./scripts/deploy-service.sh` - Deploy or update a service
- `./scripts/rollback-service.sh` - Rollback to previous version
