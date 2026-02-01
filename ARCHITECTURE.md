# Microservices Architecture Documentation

## System Architecture

This project implements a production-grade microservices architecture following industry best practices and design patterns commonly used by senior software developers.

## Architecture Diagram

```
                                    ┌─────────────────┐
                                    │   API Gateway   │
                                    │   (Port 3000)   │
                                    └────────┬────────┘
                                             │
                    ┌────────────────────────┼────────────────────────┐
                    │                        │                        │
            ┌───────▼────────┐      ┌───────▼────────┐      ┌───────▼────────┐
            │  User Service  │      │Product Service │      │ Order Service  │
            │  (Port 3001)   │      │  (Port 3002)   │      │  (Port 3003)   │
            └───────┬────────┘      └───────┬────────┘      └───────┬────────┘
                    │                        │                        │
            ┌───────▼────────┐      ┌───────▼────────┐      ┌───────▼────────┐
            │  PostgreSQL    │      │  PostgreSQL    │      │  PostgreSQL    │
            │   (User DB)    │      │ (Product DB)   │      │  (Order DB)    │
            └────────────────┘      └───────┬────────┘      └───────┬────────┘
                                             │                        │
                                    ┌────────▼────────┐      ┌───────▼────────┐
                                    │     Redis       │      │   RabbitMQ     │
                                    │   (Caching)     │      │  (Messaging)   │
                                    └─────────────────┘      └────────────────┘

                    ┌─────────────────────────────────────────────┐
                    │         Infrastructure Services             │
                    ├─────────────────────────────────────────────┤
                    │  Consul  │  Prometheus  │  Grafana         │
                    │ (Service │  (Metrics)   │ (Dashboards)     │
                    │Discovery)│              │                   │
                    └─────────────────────────────────────────────┘
```

## Core Design Patterns

### 1. API Gateway Pattern
- **Purpose**: Single entry point for all client requests
- **Implementation**: Express.js with http-proxy-middleware
- **Features**:
  - Request routing to appropriate microservices
  - Rate limiting (100 requests per 15 minutes)
  - JWT authentication and authorization
  - Circuit breaker pattern (using Opossum)
  - Request/response transformation
  - CORS and security headers (Helmet.js)

### 2. Service Discovery Pattern
- **Purpose**: Dynamic service registration and discovery
- **Implementation**: HashiCorp Consul
- **Features**:
  - Automatic service registration on startup
  - Health check monitoring (10s intervals)
  - Service deregistration on shutdown
  - Load balancing across service instances
  - Failure detection and recovery

### 3. Database per Service Pattern
- **Purpose**: Data isolation and independence
- **Implementation**: Separate PostgreSQL instances
- **Benefits**:
  - Each service owns its data
  - Independent scaling
  - Technology flexibility
  - Fault isolation

### 4. Event-Driven Architecture
- **Purpose**: Asynchronous communication between services
- **Implementation**: RabbitMQ with topic exchanges
- **Use Cases**:
  - Order creation notifications
  - Order status updates
  - Email notifications
  - Audit logging

### 5. Circuit Breaker Pattern
- **Purpose**: Prevent cascading failures
- **Implementation**: Opossum library
- **Configuration**:
  - Timeout: 3 seconds
  - Error threshold: 50%
  - Reset timeout: 30 seconds

### 6. Caching Strategy
- **Purpose**: Improve performance and reduce database load
- **Implementation**: Redis
- **Strategy**:
  - Cache-aside pattern
  - TTL-based expiration (default 1 hour)
  - Cache invalidation on updates
  - Pattern-based cache clearing

## Service Details

### API Gateway (Port 3000)
**Responsibilities**:
- Route requests to appropriate services
- Authenticate and authorize requests
- Rate limiting and throttling
- Circuit breaking for service calls
- Metrics collection

**Key Dependencies**:
- express
- http-proxy-middleware
- jsonwebtoken
- express-rate-limit
- opossum
- helmet

### User Service (Port 3001)
**Responsibilities**:
- User registration and authentication
- User profile management
- JWT token generation
- Password hashing (bcrypt)

**Database Schema**:
- Users table with UUID primary keys
- Email uniqueness constraint
- Role-based access control (user, admin, moderator)
- Last login tracking

**Key Dependencies**:
- express
- sequelize
- pg (PostgreSQL)
- bcryptjs
- jsonwebtoken
- joi (validation)

### Product Service (Port 3002)
**Responsibilities**:
- Product catalog management
- Product search and filtering
- Inventory tracking
- Redis caching for performance

**Database Schema**:
- Products table with UUID primary keys
- SKU uniqueness constraint
- Stock management
- Category organization

**Caching Strategy**:
- Cache product lists (5 minutes TTL)
- Cache individual products (1 hour TTL)
- Invalidate on create/update/delete

**Key Dependencies**:
- express
- sequelize
- pg (PostgreSQL)
- redis
- joi (validation)

### Order Service (Port 3003)
**Responsibilities**:
- Order creation and management
- Order status tracking
- RabbitMQ event publishing
- Order history

**Database Schema**:
- Orders table with UUID primary keys
- JSONB for items and shipping address
- Order status enum
- Unique order numbers

**Event Publishing**:
- `order.created` - New order created
- `order.status_changed` - Status updated
- `order.cancelled` - Order cancelled

**Key Dependencies**:
- express
- sequelize
- pg (PostgreSQL)
- amqplib (RabbitMQ)
- joi (validation)

## Shared Libraries

### @microservices/logger
- Winston-based structured logging
- Daily log rotation
- Correlation ID tracking
- Multiple transports (console, file)

### @microservices/error-handler
- Custom error classes
- Standardized error responses
- Operational vs programming errors
- Stack trace management

### @microservices/service-registry
- Consul integration
- Service registration/deregistration
- Service discovery
- Health check management
- Graceful shutdown handling

### @microservices/monitoring
- Prometheus metrics collection
- HTTP request metrics
- Custom business metrics
- Active connection tracking

## Data Flow Examples

### User Registration Flow
1. Client → API Gateway (POST /api/auth/register)
2. API Gateway → User Service
3. User Service validates input (Joi)
4. User Service hashes password (bcrypt)
5. User Service saves to PostgreSQL
6. User Service generates JWT token
7. Response flows back to client

### Product Search with Caching
1. Client → API Gateway (GET /api/products?search=laptop)
2. API Gateway → Product Service
3. Product Service checks Redis cache
4. If cache miss: Query PostgreSQL
5. Store result in Redis (5 min TTL)
6. Return products to client

### Order Creation with Events
1. Client → API Gateway (POST /api/orders)
2. API Gateway → Order Service
3. Order Service validates order
4. Order Service saves to PostgreSQL
5. Order Service publishes to RabbitMQ (order.created)
6. Other services consume event asynchronously
7. Response returned to client

## Security Measures

1. **Authentication**: JWT tokens with expiration
2. **Authorization**: Role-based access control
3. **Rate Limiting**: Prevent abuse and DDoS
4. **Input Validation**: Joi schemas for all inputs
5. **SQL Injection Prevention**: Sequelize parameterized queries
6. **CORS**: Configured for allowed origins
7. **Helmet**: Security headers
8. **Password Hashing**: bcrypt with salt rounds

## Monitoring and Observability

### Metrics (Prometheus)
- HTTP request duration
- Request count by endpoint
- Error rates
- Active connections
- Custom business metrics

### Logging (Winston)
- Structured JSON logs
- Log levels (error, warn, info, debug)
- Correlation IDs for request tracing
- Daily log rotation

### Health Checks
- Each service exposes `/health` endpoint
- Consul monitors health every 10 seconds
- Automatic service deregistration on failure

## Scalability Considerations

1. **Horizontal Scaling**: Services can be replicated
2. **Load Balancing**: Consul provides service discovery
3. **Database Sharding**: Each service has own database
4. **Caching**: Redis reduces database load
5. **Async Processing**: RabbitMQ for background tasks
6. **Connection Pooling**: Sequelize connection pools

## Deployment Strategy

### Docker Compose (Development/Testing)
- All services in single compose file
- Shared network for inter-service communication
- Volume persistence for databases
- Easy to start/stop entire stack

### Production Considerations
- Kubernetes for orchestration
- Separate environments (dev, staging, prod)
- Secret management (Vault, AWS Secrets Manager)
- Database backups and replication
- CDN for static assets
- API Gateway with SSL/TLS

## Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **ORM**: Sequelize
- **Database**: PostgreSQL 15
- **Cache**: Redis 7
- **Message Broker**: RabbitMQ 3
- **Service Discovery**: Consul 1.16
- **Monitoring**: Prometheus + Grafana
- **Containerization**: Docker
