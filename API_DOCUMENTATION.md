# API Documentation

Base URL: `http://localhost:3000/api`

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "data": {
    // Response data here
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "statusCode": 400
  }
}
```

## Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "isActive": true
    },
    "token": "jwt-token"
  }
}
```

### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { /* user object */ },
    "token": "jwt-token"
  }
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

## User Endpoints

### Get All Users
```http
GET /api/users?page=1&limit=10&search=john
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search by email

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [/* array of users */],
    "pagination": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10
    }
  }
}
```

### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <token>
```

### Create User
```http
POST /api/users
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "user"
}
```

### Update User
```http
PUT /api/users/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "isActive": true
}
```

### Delete User
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

## Product Endpoints

### Get All Products
```http
GET /api/products?page=1&limit=10&search=laptop&category=electronics
```

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `search` (optional): Search by name
- `category` (optional): Filter by category

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "uuid",
        "name": "Product Name",
        "description": "Product description",
        "price": "99.99",
        "stock": 50,
        "category": "electronics",
        "sku": "PROD-001",
        "isActive": true
      }
    ],
    "pagination": { /* pagination info */ }
  },
  "cached": false
}
```

### Get Product by ID
```http
GET /api/products/:id
```

### Create Product
```http
POST /api/products
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Laptop",
  "description": "High-performance laptop",
  "price": 999.99,
  "stock": 25,
  "category": "electronics",
  "sku": "LAP-001",
  "imageUrl": "https://example.com/image.jpg"
}
```

### Update Product
```http
PUT /api/products/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "price": 899.99,
  "stock": 30,
  "isActive": true
}
```

### Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer <token>
```

## Order Endpoints

### Get All Orders
```http
GET /api/orders?page=1&limit=10&userId=uuid&status=pending
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `userId` (optional): Filter by user
- `status` (optional): Filter by status (pending, processing, completed, cancelled, failed)

### Get Order by ID
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "items": [
    {
      "productId": "product-uuid",
      "quantity": 2,
      "price": 99.99
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "credit_card",
  "notes": "Please deliver before 5 PM"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "order": {
      "id": "uuid",
      "orderNumber": "ORD-1234567890-ABC",
      "userId": "user-uuid",
      "status": "pending",
      "totalAmount": "199.98",
      "items": [/* items array */],
      "shippingAddress": {/* address object */},
      "paymentMethod": "credit_card"
    }
  }
}
```

### Update Order
```http
PUT /api/orders/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "processing",
  "notes": "Updated notes"
}
```

### Cancel Order
```http
DELETE /api/orders/:id
Authorization: Bearer <token>
```

## Health Check Endpoints

Each service exposes a health check endpoint:

```http
GET /health
```

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-02-01T10:00:00.000Z",
    "uptime": 3600
  }
}
```

## Metrics Endpoints

Each service exposes Prometheus metrics:

```http
GET /metrics
```

## Error Codes

- `VALIDATION_ERROR` (400): Invalid input data
- `UNAUTHORIZED` (401): Missing or invalid authentication
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `CONFLICT` (409): Resource already exists
- `RATE_LIMIT_EXCEEDED` (429): Too many requests
- `INTERNAL_ERROR` (500): Server error
- `SERVICE_UNAVAILABLE` (503): Service temporarily unavailable

## Rate Limiting

API Gateway enforces rate limiting:
- **Window**: 15 minutes
- **Max Requests**: 100 per IP address

When rate limit is exceeded, you'll receive a 429 status code.

## Pagination

List endpoints support pagination with these query parameters:
- `page`: Page number (starts at 1)
- `limit`: Items per page (default: 10, max: 100)

Pagination info is included in the response:
```json
{
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 10,
    "totalPages": 15
  }
}
```

## Testing with cURL

### Register a user:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get products:
```bash
curl http://localhost:3000/api/products
```

### Create order (with auth):
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "userId": "user-uuid",
    "items": [{"productId": "product-uuid", "quantity": 1, "price": 99.99}],
    "shippingAddress": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "paymentMethod": "credit_card"
  }'
```
