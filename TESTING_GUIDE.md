# Complete Testing Guide for Microservices

This guide provides all commands, queries, and API endpoints to test the microservices architecture.

## Table of Contents
1. [Docker Commands](#docker-commands)
2. [Health Check APIs](#health-check-apis)
3. [Authentication APIs](#authentication-apis)
4. [User Service APIs](#user-service-apis)
5. [Product Service APIs](#product-service-apis)
6. [Order Service APIs](#order-service-apis)
7. [Infrastructure Testing](#infrastructure-testing)
8. [Database Queries](#database-queries)
9. [Monitoring & Metrics](#monitoring--metrics)

---

## Docker Commands

### Start/Stop Services
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart all services
docker-compose restart

# View running containers
docker-compose ps

# View logs (all services)
docker-compose logs -f

# View logs (specific service)
docker-compose logs -f api-gateway
docker-compose logs -f user-service
docker-compose logs -f product-service
docker-compose logs -f order-service

# Rebuild and restart
docker-compose up -d --build

# Stop and remove everything (including volumes)
docker-compose down -v
```

### Container Management
```bash
# Execute command in container
docker exec -it api-gateway sh
docker exec -it user-service sh
docker exec -it postgres-user psql -U postgres -d user_service_db

# Check container resource usage
docker stats

# Inspect container
docker inspect api-gateway
```

---

## Health Check APIs

### Check All Services Health
```bash
# API Gateway
curl http://localhost:3010/health

# User Service
curl http://localhost:3011/health

# Product Service
curl http://localhost:3012/health

# Order Service
curl http://localhost:3013/health
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-02-01T06:37:27.960Z",
    "uptime": 19.26
  }
}
```

---

## Authentication APIs

### 1. Register a New User
```bash
curl -X POST http://localhost:3010/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "isActive": true,
      "createdAt": "2026-02-01T06:40:00.000Z",
      "updatedAt": "2026-02-01T06:40:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login
```bash
curl -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123"
  }'
```

**Save the token from response:**
```bash
export TOKEN="your-jwt-token-here"
```

### 3. Get Current User Profile
```bash
curl http://localhost:3010/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## User Service APIs

### 1. Get All Users (Paginated)
```bash
curl "http://localhost:3010/api/users?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### 2. Search Users
```bash
curl "http://localhost:3010/api/users?search=john" \
  -H "Authorization: Bearer $TOKEN"
```

### 3. Get User by ID
```bash
curl http://localhost:3010/api/users/{user-id} \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Create User
```bash
curl -X POST http://localhost:3010/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane.smith@example.com",
    "password": "Password123",
    "firstName": "Jane",
    "lastName": "Smith",
    "role": "user"
  }'
```

### 5. Update User
```bash
curl -X PUT http://localhost:3010/api/users/{user-id} \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jane Updated",
    "isActive": true
  }'
```

### 6. Delete User
```bash
curl -X DELETE http://localhost:3010/api/users/{user-id} \
  -H "Authorization: Bearer $TOKEN"
```

---

## Product Service APIs

### 1. Get All Products (Public - No Auth Required)
```bash
curl "http://localhost:3010/api/products?page=1&limit=10"
```

### 2. Search Products
```bash
curl "http://localhost:3010/api/products?search=laptop"
```

### 3. Filter by Category
```bash
curl "http://localhost:3010/api/products?category=electronics"
```

### 4. Get Product by ID
```bash
curl http://localhost:3010/api/products/{product-id}
```

### 5. Create Product (Requires Auth)
```bash
curl -X POST http://localhost:3010/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MacBook Pro 16",
    "description": "High-performance laptop for professionals",
    "price": 2499.99,
    "stock": 25,
    "category": "electronics",
    "sku": "MBP-16-2024",
    "imageUrl": "https://example.com/macbook.jpg"
  }'
```

### 6. Update Product
```bash
curl -X PUT http://localhost:3010/api/products/{product-id} \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 2299.99,
    "stock": 30,
    "isActive": true
  }'
```

### 7. Delete Product
```bash
curl -X DELETE http://localhost:3010/api/products/{product-id} \
  -H "Authorization: Bearer $TOKEN"
```

---

## Order Service APIs

### 1. Get All Orders
```bash
curl "http://localhost:3010/api/orders?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### 2. Filter Orders by User
```bash
curl "http://localhost:3010/api/orders?userId={user-id}" \
  -H "Authorization: Bearer $TOKEN"
```

### 3. Filter Orders by Status
```bash
curl "http://localhost:3010/api/orders?status=pending" \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Get Order by ID
```bash
curl http://localhost:3010/api/orders/{order-id} \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Create Order
```bash
curl -X POST http://localhost:3010/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-uuid-here",
    "items": [
      {
        "productId": "product-uuid-here",
        "quantity": 2,
        "price": 2499.99
      },
      {
        "productId": "another-product-uuid",
        "quantity": 1,
        "price": 99.99
      }
    ],
    "shippingAddress": {
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "paymentMethod": "credit_card",
    "notes": "Please deliver before 5 PM"
  }'
```

### 6. Update Order Status
```bash
curl -X PUT http://localhost:3010/api/orders/{order-id} \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "processing",
    "notes": "Order is being prepared"
  }'
```

### 7. Cancel Order
```bash
curl -X DELETE http://localhost:3010/api/orders/{order-id} \
  -H "Authorization: Bearer $TOKEN"
```

---

## Infrastructure Testing

### Consul Service Discovery

#### 1. List All Registered Services
```bash
curl http://localhost:8500/v1/catalog/services
```

#### 2. Get Service Details
```bash
curl http://localhost:8500/v1/catalog/service/user-service
curl http://localhost:8500/v1/catalog/service/product-service
curl http://localhost:8500/v1/catalog/service/order-service
curl http://localhost:8500/v1/catalog/service/api-gateway
```

#### 3. Check Service Health
```bash
curl http://localhost:8500/v1/health/service/user-service
```

#### 4. Access Consul UI
```
http://localhost:8500
```

### RabbitMQ Message Queue

#### 1. Access RabbitMQ Management UI
```
http://localhost:15672
Username: admin
Password: admin
```

#### 2. List Queues
```bash
curl -u admin:admin http://localhost:15672/api/queues
```

#### 3. List Exchanges
```bash
curl -u admin:admin http://localhost:15672/api/exchanges
```

#### 4. Check Queue Messages
```bash
curl -u admin:admin http://localhost:15672/api/queues/%2F/order_processing
```

### Redis Cache

#### 1. Connect to Redis CLI
```bash
docker exec -it redis redis-cli
```

#### 2. Redis Commands
```bash
# Inside Redis CLI
PING                          # Test connection
KEYS *                        # List all keys
GET products:1:10::          # Get cached products
TTL products:1:10::          # Check TTL
FLUSHALL                     # Clear all cache (use carefully!)
INFO                         # Redis server info
```

#### 3. Test Redis from Host
```bash
redis-cli -h localhost -p 6380 PING
```

---

## Database Queries

### PostgreSQL - User Service

```bash
# Connect to User Service Database
docker exec -it postgres-user psql -U postgres -d user_service_db

# Inside psql:
\dt                          # List tables
\d users                     # Describe users table

SELECT * FROM users;
SELECT * FROM users WHERE email = 'john.doe@example.com';
SELECT COUNT(*) FROM users;
SELECT * FROM users WHERE role = 'admin';
SELECT * FROM users ORDER BY created_at DESC LIMIT 10;
```

### PostgreSQL - Product Service

```bash
# Connect to Product Service Database
docker exec -it postgres-product psql -U postgres -d product_service_db

# Inside psql:
SELECT * FROM products;
SELECT * FROM products WHERE category = 'electronics';
SELECT * FROM products WHERE stock > 0;
SELECT * FROM products ORDER BY price DESC;
SELECT COUNT(*) as total_products FROM products;
SELECT category, COUNT(*) FROM products GROUP BY category;
```

### PostgreSQL - Order Service

```bash
# Connect to Order Service Database
docker exec -it postgres-order psql -U postgres -d order_service_db

# Inside psql:
SELECT * FROM orders;
SELECT * FROM orders WHERE status = 'pending';
SELECT * FROM orders WHERE user_id = 'user-uuid-here';
SELECT COUNT(*), status FROM orders GROUP BY status;
SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;
SELECT SUM(total_amount) as total_revenue FROM orders WHERE status = 'completed';
```

---

## Monitoring & Metrics

### Prometheus

#### 1. Access Prometheus UI
```
http://localhost:9095
```

#### 2. Query Metrics
```bash
# HTTP request duration
curl 'http://localhost:9095/api/v1/query?query=http_request_duration_seconds'

# Total HTTP requests
curl 'http://localhost:9095/api/v1/query?query=http_requests_total'

# Active connections
curl 'http://localhost:9095/api/v1/query?query=active_connections'

# Error rate
curl 'http://localhost:9095/api/v1/query?query=rate(http_request_errors_total[5m])'
```

#### 3. Prometheus Queries (in UI)
```promql
# Request rate per service
rate(http_requests_total[5m])

# Average request duration
rate(http_request_duration_seconds_sum[5m]) / rate(http_request_duration_seconds_count[5m])

# Error rate
rate(http_request_errors_total[5m])

# 95th percentile latency
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))
```

### Grafana

#### 1. Access Grafana UI
```
http://localhost:3100
Username: admin
Password: admin
```

#### 2. Add Prometheus Data Source
- Go to Configuration → Data Sources
- Add Prometheus
- URL: http://prometheus:9090
- Save & Test

### Service Metrics Endpoints

```bash
# Get metrics from each service
curl http://localhost:3010/metrics  # API Gateway
curl http://localhost:3011/metrics  # User Service
curl http://localhost:3012/metrics  # Product Service
curl http://localhost:3013/metrics  # Order Service
```

---

## Complete Testing Workflow

### 1. Setup Test Data
```bash
# Register users
curl -X POST http://localhost:3010/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123","firstName":"Admin","lastName":"User"}'

# Save token
export TOKEN="paste-token-here"

# Create products
curl -X POST http://localhost:3010/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","description":"Gaming laptop","price":1500,"stock":10,"category":"electronics","sku":"LAP-001"}'

curl -X POST http://localhost:3010/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Mouse","description":"Wireless mouse","price":29.99,"stock":50,"category":"accessories","sku":"MOU-001"}'
```

### 2. Test Product Caching
```bash
# First request (cache miss)
time curl http://localhost:3010/api/products

# Second request (cache hit - should be faster)
time curl http://localhost:3010/api/products

# Check Redis cache
docker exec -it redis redis-cli KEYS "products:*"
```

### 3. Test Order Flow with RabbitMQ
```bash
# Create an order
curl -X POST http://localhost:3010/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId":"user-id-here",
    "items":[{"productId":"product-id-here","quantity":1,"price":1500}],
    "shippingAddress":{"street":"123 Main","city":"NYC","state":"NY","zipCode":"10001","country":"USA"},
    "paymentMethod":"credit_card"
  }'

# Check RabbitMQ for messages
curl -u admin:admin http://localhost:15672/api/queues/%2F/order_processing

# Check order service logs
docker-compose logs order-service | grep "order.created"
```

### 4. Test Service Discovery
```bash
# Check Consul for registered services
curl http://localhost:8500/v1/catalog/services

# Verify all 4 microservices are registered
curl http://localhost:8500/v1/health/service/api-gateway?passing=true
curl http://localhost:8500/v1/health/service/user-service?passing=true
curl http://localhost:8500/v1/health/service/product-service?passing=true
curl http://localhost:8500/v1/health/service/order-service?passing=true
```

### 5. Load Testing
```bash
# Install Apache Bench (if not installed)
sudo apt-get install apache2-utils

# Test API Gateway
ab -n 1000 -c 10 http://localhost:3010/health

# Test Product Service
ab -n 1000 -c 10 http://localhost:3010/api/products

# Monitor metrics in Prometheus during load test
```

---

## Troubleshooting Commands

```bash
# Check if all containers are running
docker-compose ps

# Check container logs for errors
docker-compose logs --tail=100 api-gateway
docker-compose logs --tail=100 user-service

# Check database connectivity
docker exec -it postgres-user pg_isready -U postgres

# Check Redis connectivity
docker exec -it redis redis-cli PING

# Check RabbitMQ connectivity
docker exec -it rabbitmq rabbitmq-diagnostics ping

# Restart a specific service
docker-compose restart user-service

# View real-time logs
docker-compose logs -f --tail=50

# Check network connectivity between services
docker exec -it api-gateway ping user-service
docker exec -it api-gateway ping product-service
```

---

## Performance Testing

### Using curl with timing
```bash
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:3010/api/products
```

Create `curl-format.txt`:
```
    time_namelookup:  %{time_namelookup}\n
       time_connect:  %{time_connect}\n
    time_appconnect:  %{time_appconnect}\n
   time_pretransfer:  %{time_pretransfer}\n
      time_redirect:  %{time_redirect}\n
 time_starttransfer:  %{time_starttransfer}\n
                    ----------\n
         time_total:  %{time_total}\n
```

### Stress Testing with wrk
```bash
# Install wrk
sudo apt-get install wrk

# Run load test
wrk -t4 -c100 -d30s http://localhost:3010/api/products
```

---

## Quick Reference

### Service URLs
- API Gateway: `http://localhost:3010`
- User Service: `http://localhost:3011`
- Product Service: `http://localhost:3012`
- Order Service: `http://localhost:3013`
- Consul UI: `http://localhost:8500`
- RabbitMQ UI: `http://localhost:15672` (admin/admin)
- Prometheus: `http://localhost:9095`
- Grafana: `http://localhost:3100` (admin/admin)

### Database Ports
- PostgreSQL User: `localhost:5432`
- PostgreSQL Product: `localhost:5433`
- PostgreSQL Order: `localhost:5434`
- Redis: `localhost:6380`

### Common Status Codes
- 200: Success
- 201: Created
- 400: Bad Request (Validation Error)
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 429: Rate Limit Exceeded
- 500: Internal Server Error
- 503: Service Unavailable
