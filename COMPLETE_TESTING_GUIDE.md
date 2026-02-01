# Complete Project Testing Guide

## 🚀 Quick Start After `docker-compose down -v`

### Step 1: Start All Services
```bash
cd /var/www/html/docker_project
docker-compose up -d
sleep 10  # Wait for services to initialize
```

### Step 2: Initialize Database Schemas

**Option A: Using SQL Migrations (Recommended)**
```bash
# User Service Database
docker exec -i postgres-user psql -U postgres -d user_service_db < migrations/user-service-schema.sql

# Product Service Database
docker exec -i postgres-product psql -U postgres -d product_service_db < migrations/product-service-schema.sql

# Order Service Database
docker exec -i postgres-order psql -U postgres -d order_service_db < migrations/order-service-schema.sql
```

**Option B: Using Sequelize Sync**
```bash
# User Service Database
docker exec user-service node -e "const {sequelize} = require('./src/database'); const {User} = require('./src/models/User'); sequelize.sync({force: false}).then(() => {console.log('✓ User DB synced'); process.exit(0);});"

# Product Service Database
docker exec product-service node -e "const {sequelize} = require('./src/database'); const {Product} = require('./src/models/Product'); sequelize.sync({force: false}).then(() => {console.log('✓ Product DB synced'); process.exit(0);});"

# Order Service Database
docker exec order-service node -e "const {sequelize} = require('./src/database'); const {Order} = require('./src/models/Order'); sequelize.sync({force: false}).then(() => {console.log('✓ Order DB synced'); process.exit(0);});"
```

### Step 3: Verify Services
```bash
curl -s http://localhost:3010/health | jq -r '"API Gateway: " + .data.status'
curl -s http://localhost:3011/health | jq -r '"User Service: " + .data.status'
curl -s http://localhost:3012/health | jq -r '"Product Service: " + .data.status'
curl -s http://localhost:3013/health | jq -r '"Order Service: " + .data.status'
```

---

## 📋 API Testing Examples

### 1. User Registration
```bash
curl -X POST http://localhost:3010/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123456","firstName":"Test","lastName":"User"}' | jq '.'
```
**Expected:** HTTP 201 with user data and JWT token

### 2. User Login
```bash
curl -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123456"}' | jq '.'
```
**Expected:** HTTP 200 with user data and JWT token

### 3. Create Product
```bash
TOKEN=$(curl -s -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123456"}' | jq -r '.data.token')

curl -X POST http://localhost:3010/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Laptop","description":"High-performance laptop","price":1299.99,"stock":50,"category":"Electronics","sku":"LAP-001"}' | jq '.'
```
**Expected:** HTTP 201 with product data

### 4. Get All Products
```bash
TOKEN=$(curl -s -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123456"}' | jq -r '.data.token')

curl http://localhost:3010/api/products -H "Authorization: Bearer $TOKEN" | jq '.'
```
**Expected:** HTTP 200 with products array

### 5. Create Order (Direct Service)
```bash
TOKEN=$(curl -s -X POST http://localhost:3011/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123456"}' | jq -r '.data.token')

USER_ID=$(curl -s -X POST http://localhost:3011/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123456"}' | jq -r '.data.user.id')

PRODUCT_ID=$(curl -s http://localhost:3012/api/products \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data.products[0].id')

curl -X POST http://localhost:3013/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"userId\":\"$USER_ID\",\"items\":[{\"productId\":\"$PRODUCT_ID\",\"quantity\":2,\"price\":1299.99}],\"totalAmount\":2599.98}" | jq '.'
```
**Expected:** HTTP 201 with order data

---

## 🌐 Service Endpoints

### API Gateway (Port 3010)
- Auth: `http://localhost:3010/api/auth/*`
- Users: `http://localhost:3010/api/users/*`
- Products: `http://localhost:3010/api/products/*`
- Orders: `http://localhost:3010/api/orders/*` ⚠️ (Use direct service)

### Direct Services
- User: `http://localhost:3011/api/*`
- Product: `http://localhost:3012/api/*`
- Order: `http://localhost:3013/api/*`

### Infrastructure
- Consul: http://localhost:8500
- RabbitMQ: http://localhost:15672 (admin/admin)
- Prometheus: http://localhost:9095
- Grafana: http://localhost:3100 (admin/admin)

---

## ✅ Working Features
- ✅ User registration and authentication via API Gateway
- ✅ Product CRUD operations via API Gateway
- ✅ Order operations via direct service access
- ✅ JWT authentication
- ✅ Database persistence
- ✅ Service health checks
- ✅ Metrics collection

## ⚠️ Known Issues
- Order service not discoverable via Consul (use direct port 3013)

---

## 🔍 Debugging Commands

```bash
# Check logs
docker logs api-gateway --tail 50
docker logs user-service --tail 50
docker logs product-service --tail 50
docker logs order-service --tail 50

# Check Consul services
curl -s http://localhost:8500/v1/catalog/services | jq 'keys'

# Check databases
docker exec postgres-user psql -U postgres -d user_service_db -c "\dt"
docker exec postgres-product psql -U postgres -d product_service_db -c "\dt"
docker exec postgres-order psql -U postgres -d order_service_db -c "\dt"
```
