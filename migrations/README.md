# Database Migrations Guide

This directory contains SQL migration scripts for initializing database schemas for all microservices.

## 📁 Migration Files

- `user-service-schema.sql` - User service database schema
- `product-service-schema.sql` - Product service database schema
- `order-service-schema.sql` - Order service database schema

## 🚀 Quick Start

### Initialize All Databases

Run this single command to initialize all database schemas:

```bash
cd /var/www/html/docker_project

# Initialize all databases
docker exec -i postgres-user psql -U postgres -d user_service_db < migrations/user-service-schema.sql && \
docker exec -i postgres-product psql -U postgres -d product_service_db < migrations/product-service-schema.sql && \
docker exec -i postgres-order psql -U postgres -d order_service_db < migrations/order-service-schema.sql && \
echo "✓ All databases initialized successfully"
```

### Initialize Individual Databases

**User Service:**
```bash
docker exec -i postgres-user psql -U postgres -d user_service_db < migrations/user-service-schema.sql
```

**Product Service:**
```bash
docker exec -i postgres-product psql -U postgres -d product_service_db < migrations/product-service-schema.sql
```

**Order Service:**
```bash
docker exec -i postgres-order psql -U postgres -d order_service_db < migrations/order-service-schema.sql
```

## 🔍 Verify Migrations

Check that tables were created successfully:

```bash
# User Service
docker exec postgres-user psql -U postgres -d user_service_db -c "\dt"

# Product Service
docker exec postgres-product psql -U postgres -d product_service_db -c "\dt"

# Order Service
docker exec postgres-order psql -U postgres -d order_service_db -c "\dt"
```

## 📊 Database Schemas

### User Service (user_service_db)

**Table: `users`**
- `id` (UUID, Primary Key)
- `email` (VARCHAR, Unique, Not Null)
- `password` (VARCHAR, Not Null)
- `first_name` (VARCHAR, Not Null)
- `last_name` (VARCHAR, Not Null)
- `role` (ENUM: 'user', 'admin', 'moderator', Default: 'user')
- `is_active` (BOOLEAN, Default: true)
- `last_login` (TIMESTAMP)
- `created_at` (TIMESTAMP, Default: CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, Auto-updated)

**Indexes:**
- Primary key on `id`
- Index on `email`
- Index on `role`
- Unique constraint on `email`

### Product Service (product_service_db)

**Table: `products`**
- `id` (UUID, Primary Key)
- `name` (VARCHAR, Not Null)
- `description` (TEXT)
- `price` (DECIMAL(10,2), Not Null, >= 0)
- `stock` (INTEGER, Not Null, Default: 0, >= 0)
- `category` (VARCHAR, Not Null)
- `sku` (VARCHAR, Unique, Not Null)
- `image_url` (VARCHAR)
- `is_active` (BOOLEAN, Default: true)
- `created_at` (TIMESTAMP, Default: CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, Auto-updated)

**Indexes:**
- Primary key on `id`
- Index on `category`
- Unique index on `sku`
- Index on `is_active`

### Order Service (order_service_db)

**Table: `orders`**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Not Null)
- `order_number` (VARCHAR, Unique, Not Null)
- `status` (ENUM: 'pending', 'processing', 'completed', 'cancelled', 'failed', Default: 'pending')
- `total_amount` (DECIMAL(10,2), Not Null, >= 0)
- `items` (JSONB, Not Null)
- `shipping_address` (JSONB, Not Null)
- `payment_method` (VARCHAR, Not Null)
- `notes` (TEXT)
- `created_at` (TIMESTAMP, Default: CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, Auto-updated)

**Indexes:**
- Primary key on `id`
- Index on `user_id`
- Index on `status`
- Unique index on `order_number`
- Index on `created_at` (DESC)

## 🔄 Reset Databases

To drop all tables and recreate them:

```bash
# Drop and recreate user service database
docker exec postgres-user psql -U postgres -d user_service_db -c "DROP TABLE IF EXISTS users CASCADE;"
docker exec -i postgres-user psql -U postgres -d user_service_db < migrations/user-service-schema.sql

# Drop and recreate product service database
docker exec postgres-product psql -U postgres -d product_service_db -c "DROP TABLE IF EXISTS products CASCADE;"
docker exec -i postgres-product psql -U postgres -d product_service_db < migrations/product-service-schema.sql

# Drop and recreate order service database
docker exec postgres-order psql -U postgres -d order_service_db -c "DROP TABLE IF EXISTS orders CASCADE;"
docker exec -i postgres-order psql -U postgres -d order_service_db < migrations/order-service-schema.sql
```

## 🛠️ Troubleshooting

### Check if databases exist
```bash
docker exec postgres-user psql -U postgres -l
docker exec postgres-product psql -U postgres -l
docker exec postgres-order psql -U postgres -l
```

### Connect to database directly
```bash
# User Service
docker exec -it postgres-user psql -U postgres -d user_service_db

# Product Service
docker exec -it postgres-product psql -U postgres -d product_service_db

# Order Service
docker exec -it postgres-order psql -U postgres -d order_service_db
```

### View table structure
```bash
# Inside psql
\dt              # List all tables
\d users         # Describe users table
\d products      # Describe products table
\d orders        # Describe orders table
```

## 📝 Notes

- All tables include automatic `created_at` and `updated_at` timestamps
- `updated_at` is automatically updated via database triggers
- UUIDs are used for primary keys (generated via `gen_random_uuid()`)
- Proper indexes are created for performance optimization
- Check constraints ensure data integrity (e.g., price >= 0, stock >= 0)
- ENUM types are used for role and status fields

## ✅ Advantages of SQL Migrations

1. **Version Control** - SQL files can be tracked in git
2. **Reproducible** - Same schema across all environments
3. **Fast** - Direct SQL execution is faster than ORM sync
4. **Explicit** - Clear visibility of database structure
5. **No Dependencies** - Doesn't require Node.js or service code
6. **Portable** - Can be used with any PostgreSQL client
