# Enterprise Microservices Architecture

A production-grade microservices architecture built with **Node.js (JavaScript)**, demonstrating industry best practices and patterns used by senior software developers.

## Architecture Overview

This project implements a complete microservices ecosystem with:

### Core Services
- **API Gateway** - Entry point with rate limiting, authentication, circuit breakers, and request routing
- **User Service** - User management with Sequelize and PostgreSQL
- **Product Service** - Product catalog with Sequelize, PostgreSQL, and Redis caching
- **Order Service** - Order processing with Sequelize, PostgreSQL, and RabbitMQ integration

### Infrastructure Components
- **Service Discovery** - Consul for dynamic service registration and discovery
- **Message Queue** - RabbitMQ for async communication and event-driven architecture
- **Caching** - Redis for distributed caching
- **Monitoring** - Prometheus + Grafana for metrics and observability
- **Logging** - Winston with structured logging and correlation IDs
- **Database** - PostgreSQL with Sequelize ORM (separate database per service)

## Key Features & Best Practices

### 1. Service Discovery
- Dynamic service registration with Consul
- Health checks and automatic failover
- Load balancing across service instances

### 2. API Gateway Pattern
- Centralized authentication and authorization
- Rate limiting and throttling
- Request/response transformation
- Circuit breaker pattern

### 3. Database per Service
- Each service owns its data
- PostgreSQL for all services with Sequelize ORM
- Separate database instances for isolation

### 4. Event-Driven Architecture
- RabbitMQ for async messaging
- Event sourcing patterns
- CQRS implementation

### 5. Resilience Patterns
- Circuit breakers (using Opossum)
- Retry logic with exponential backoff
- Timeout handling
- Bulkhead isolation

### 6. Security
- JWT-based authentication
- API key validation
- CORS configuration
- Helmet.js security headers
- Input validation and sanitization

### 7. Observability
- Structured logging with correlation IDs
- Prometheus metrics
- Health check endpoints
- Distributed tracing

### 8. Development Best Practices
- Modern JavaScript (ES6+) with Node.js 18+
- ESLint + Prettier for code quality
- Jest for testing
- Docker for containerization
- Sequelize ORM for database management
- CI/CD ready configuration

## Project Structure

```
microservices/
├── services/
│   ├── api-gateway/
│   ├── user-service/
│   ├── product-service/
│   └── order-service/
├── shared/
│   ├── logger/
│   ├── error-handler/
│   ├── service-registry/
│   └── monitoring/
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm 9+
- Docker & Docker Compose
- Make (optional, for convenience commands)

### Quick Start with Docker (Recommended)

1. **Clone the repository**
```bash
cd /var/www/html/docker_project
```

2. **Start all services with Docker Compose**
```bash
docker-compose up -d
```

This will start:
- All microservices (API Gateway, User, Product, Order services)
- PostgreSQL databases (3 separate instances)
- Redis cache
- RabbitMQ message broker
- Consul service registry
- Prometheus monitoring
- Grafana dashboards

3. **Access Services**
- **API Gateway**: http://localhost:3000
- **User Service**: http://localhost:3001
- **Product Service**: http://localhost:3002
- **Order Service**: http://localhost:3003
- **Consul UI**: http://localhost:8500
- **RabbitMQ Management**: http://localhost:15672 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3100 (admin/admin)

### Local Development Setup

1. **Install dependencies**
```bash
npm install
npm run install:all
```

2. **Start infrastructure services**
```bash
docker-compose up -d postgres-user postgres-product postgres-order redis rabbitmq consul
```

3. **Configure environment variables**
```bash
# Copy .env.example to .env in each service
cp services/api-gateway/.env.example services/api-gateway/.env
cp services/user-service/.env.example services/user-service/.env
cp services/product-service/.env.example services/product-service/.env
cp services/order-service/.env.example services/order-service/.env
```

4. **Start services in development mode**
```bash
npm run dev
```

### Using Makefile Commands

```bash
make install    # Install all dependencies
make dev        # Start in development mode
make build      # Build Docker images
make start      # Start with Docker Compose
make stop       # Stop all services
make restart    # Restart all services
make logs       # View logs
make clean      # Clean up everything
make test       # Run tests
```

## API Documentation

### Authentication
```bash
POST /api/auth/register
POST /api/auth/login
```

### Users
```bash
GET /api/users
GET /api/users/:id
PUT /api/users/:id
DELETE /api/users/:id
```

### Products
```bash
GET /api/products
GET /api/products/:id
POST /api/products
PUT /api/products/:id
DELETE /api/products/:id
```

### Orders
```bash
GET /api/orders
GET /api/orders/:id
POST /api/orders
PUT /api/orders/:id
```

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run integration tests
npm run test:integration

# Run e2e tests
npm run test:e2e
```

## Monitoring

- **Prometheus Metrics**: http://localhost:9090
- **Grafana Dashboards**: http://localhost:3100 (admin/admin)
- **Health Checks**: http://localhost:3000/health

## Deployment

### Docker Compose (Development)
```bash
docker-compose up --build
```

### Kubernetes (Production)
```bash
kubectl apply -f k8s/
```

## Environment Variables

Each service requires specific environment variables. See `.env.example` in each service directory.

## Contributing

1. Follow the coding standards
2. Write tests for new features
3. Update documentation
4. Submit pull requests

## License

MIT
