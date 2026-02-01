# Production Readiness Checklist

Use this checklist before deploying to production to ensure your microservices architecture is secure, reliable, and performant.

## Security

### Secrets & Credentials
- [ ] All default passwords changed (database, RabbitMQ, Redis, Grafana)
- [ ] JWT secret is at least 32 characters and randomly generated
- [ ] `.env` file created with production values (never commit to git)
- [ ] Secrets stored in secure vault (e.g., HashiCorp Vault, AWS Secrets Manager)
- [ ] No hardcoded credentials in source code
- [ ] SSL/TLS certificates obtained and configured
- [ ] Certificate auto-renewal configured (e.g., Let's Encrypt)

### Access Control
- [ ] Database access restricted to internal network only
- [ ] RabbitMQ management interface not publicly accessible
- [ ] Consul UI access restricted or disabled in production
- [ ] Prometheus/Grafana behind authentication
- [ ] API rate limiting configured and tested
- [ ] CORS configured with specific allowed origins (not `*`)

### Code Security
- [ ] Run `npm audit` and fix all moderate/high vulnerabilities
- [ ] Run security audit script: `./scripts/security-audit.sh`
- [ ] No `console.log` or debug statements in production code
- [ ] Input validation implemented on all endpoints
- [ ] SQL injection protection verified (using Sequelize parameterized queries)
- [ ] XSS protection enabled (Helmet.js configured)

## Configuration

### Environment Variables
- [ ] `NODE_ENV=production` set for all services
- [ ] All required environment variables documented
- [ ] Environment variable validation runs on startup
- [ ] Service discovery configured (Consul)
- [ ] Database connection pooling configured
- [ ] Redis connection configured with password

### Docker & Containers
- [ ] Production docker-compose file reviewed (`docker-compose.prod.yml`)
- [ ] Resource limits set for all containers (CPU, memory)
- [ ] Health checks configured for all services
- [ ] Restart policies set to `always` or `unless-stopped`
- [ ] Non-root users configured in Dockerfiles
- [ ] Docker images scanned for vulnerabilities

### Networking
- [ ] Only necessary ports exposed
- [ ] Nginx reverse proxy configured
- [ ] SSL/TLS termination at load balancer/proxy
- [ ] Internal service communication uses service names
- [ ] Network policies configured (if using Kubernetes)

## Database

### PostgreSQL
- [ ] Database backups automated (see `scripts/backup-databases.sh`)
- [ ] Backup retention policy defined (default: 30 days)
- [ ] Backup restoration tested
- [ ] Database indexes created for frequently queried fields
- [ ] Connection pooling configured (max 5 per service)
- [ ] Database migrations ready (if using migrations)
- [ ] SSL/TLS enabled for database connections

### Redis
- [ ] Redis password configured
- [ ] Persistence enabled (RDB or AOF)
- [ ] Memory limits configured
- [ ] Eviction policy set appropriately

## Monitoring & Logging

### Observability
- [ ] Prometheus metrics collection verified
- [ ] Grafana dashboards configured
- [ ] Alert rules defined in Prometheus
- [ ] Alert notifications configured (email, Slack, PagerDuty)
- [ ] Log aggregation configured (optional: ELK stack)
- [ ] Correlation IDs implemented for request tracing
- [ ] Health check endpoints tested: `/health`

### Metrics to Monitor
- [ ] Service uptime and availability
- [ ] Request rate and latency (p50, p95, p99)
- [ ] Error rates and types
- [ ] Database connection pool usage
- [ ] Memory and CPU usage
- [ ] Disk space usage
- [ ] Queue depth (RabbitMQ)

## Performance

### Optimization
- [ ] Database queries optimized with indexes
- [ ] Redis caching implemented for frequently accessed data
- [ ] Response compression enabled (gzip)
- [ ] Static assets served efficiently
- [ ] Connection pooling configured
- [ ] Rate limiting prevents abuse

### Load Testing
- [ ] Load tests performed with expected traffic
- [ ] Stress tests performed to find breaking points
- [ ] Auto-scaling tested (if configured)
- [ ] Database performance under load verified
- [ ] Memory leaks checked

## High Availability

### Redundancy
- [ ] Multiple replicas of each service (minimum 2)
- [ ] Database replication configured (if needed)
- [ ] Load balancing configured
- [ ] Graceful shutdown handlers implemented
- [ ] Circuit breakers configured in API Gateway

### Disaster Recovery
- [ ] Backup and restore procedures documented
- [ ] Recovery Time Objective (RTO) defined
- [ ] Recovery Point Objective (RPO) defined
- [ ] Disaster recovery plan tested
- [ ] Rollback procedure documented

## Deployment

### CI/CD Pipeline
- [ ] Automated tests run on every commit
- [ ] Docker images built and pushed automatically
- [ ] Vulnerability scanning in CI pipeline
- [ ] Staging environment deployment automated
- [ ] Production deployment requires approval
- [ ] Rollback procedure automated

### Kubernetes (if applicable)
- [ ] Namespace created: `microservices-prod`
- [ ] ConfigMaps and Secrets configured
- [ ] Resource requests and limits set
- [ ] Horizontal Pod Autoscaling configured
- [ ] Ingress controller configured
- [ ] Network policies applied
- [ ] Pod disruption budgets set

### Documentation
- [ ] Architecture documentation up to date
- [ ] API documentation complete (Swagger/OpenAPI)
- [ ] Deployment guide reviewed (`PRODUCTION_DEPLOYMENT.md`)
- [ ] Runbook created for common issues
- [ ] On-call procedures documented
- [ ] Contact information for escalations

## Testing

### Test Coverage
- [ ] Unit tests written and passing
- [ ] Integration tests written and passing
- [ ] End-to-end tests written and passing
- [ ] Security tests performed
- [ ] Performance tests completed
- [ ] Smoke tests for production deployment

### Pre-Deployment Tests
- [ ] Health checks pass: `./scripts/health-check.sh`
- [ ] Security audit passes: `./scripts/security-audit.sh`
- [ ] All services register with Consul
- [ ] Database migrations run successfully
- [ ] API endpoints respond correctly
- [ ] Authentication and authorization work

## Compliance & Legal

### Data Protection
- [ ] GDPR compliance verified (if applicable)
- [ ] Data encryption at rest configured
- [ ] Data encryption in transit (TLS)
- [ ] Personal data handling documented
- [ ] Data retention policies implemented
- [ ] Privacy policy updated

### Audit & Compliance
- [ ] Audit logging enabled
- [ ] Compliance requirements met
- [ ] Security policies documented
- [ ] Incident response plan created

## Operations

### Monitoring & Alerts
- [ ] 24/7 monitoring configured
- [ ] On-call rotation established
- [ ] Incident response procedures documented
- [ ] Status page configured (optional)
- [ ] Customer communication plan ready

### Maintenance
- [ ] Maintenance windows scheduled
- [ ] Update procedures documented
- [ ] Dependency update schedule defined
- [ ] Security patch process established

## Pre-Launch Final Checks

### 24 Hours Before Launch
- [ ] All team members notified
- [ ] Backup verification completed
- [ ] Rollback plan reviewed
- [ ] Monitoring dashboards prepared
- [ ] On-call schedule confirmed

### Launch Day
- [ ] Final security audit: `./scripts/security-audit.sh`
- [ ] Final health check: `./scripts/health-check.sh`
- [ ] Database backup created
- [ ] All services scaled to production capacity
- [ ] Monitoring alerts active
- [ ] Team on standby for issues

### Post-Launch (First 24 Hours)
- [ ] Monitor error rates closely
- [ ] Check performance metrics
- [ ] Verify all integrations working
- [ ] Review logs for anomalies
- [ ] Confirm backups running
- [ ] Document any issues encountered

## Quick Start Commands

### Run Security Audit
```bash
./scripts/security-audit.sh
```

### Run Health Checks
```bash
./scripts/health-check.sh production
```

### Deploy to Production (Docker)
```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with production values

# Deploy
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps
```

### Deploy to Production (Kubernetes)
```bash
# Create secrets
kubectl create secret generic db-credentials \
  --from-literal=username=prod_user \
  --from-literal=password=<secure-password> \
  -n microservices-prod

# Deploy
kubectl apply -f k8s/ -n microservices-prod

# Check status
kubectl get pods -n microservices-prod
```

### Create Database Backup
```bash
./scripts/backup-databases.sh
```

---

## Sign-Off

Before going to production, ensure the following stakeholders have reviewed and approved:

- [ ] **Tech Lead**: Architecture and code review complete
- [ ] **DevOps Engineer**: Infrastructure and deployment ready
- [ ] **Security Team**: Security audit passed
- [ ] **QA Team**: All tests passed
- [ ] **Product Owner**: Features verified and approved

**Deployment Date**: _______________

**Deployed By**: _______________

**Approved By**: _______________

---

## Support Contacts

- **On-Call Engineer**: [Contact Info]
- **DevOps Team**: [Contact Info]
- **Security Team**: [Contact Info]
- **Database Admin**: [Contact Info]

## Emergency Procedures

### Rollback
```bash
# Docker Compose
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --force-recreate

# Kubernetes
kubectl rollout undo deployment/<service-name> -n microservices-prod
```

### Emergency Contacts
- **Critical Issues**: [Emergency Contact]
- **Security Incidents**: [Security Team Contact]
- **Infrastructure Issues**: [DevOps Team Contact]
