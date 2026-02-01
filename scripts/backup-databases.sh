#!/bin/bash

# Database Backup Script
# Creates backups of all PostgreSQL databases

set -e

BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

echo "🗄️  Starting database backups..."
echo "Backup directory: $BACKUP_DIR"
echo "Timestamp: $DATE"
echo ""

# Database credentials from environment or defaults
DB_USER=${DB_USER:-postgres}
DB_PASSWORD=${DB_PASSWORD:-postgres}

# Function to backup a database
backup_database() {
    local container=$1
    local database=$2
    local backup_file="${BACKUP_DIR}/${database}_${DATE}.sql"
    
    echo "Backing up $database from $container..."
    
    if docker exec "$container" pg_dump -U "$DB_USER" "$database" > "$backup_file" 2>/dev/null; then
        echo "✅ Backup created: $backup_file"
        
        # Compress the backup
        gzip "$backup_file"
        echo "✅ Compressed: ${backup_file}.gz"
    else
        echo "❌ Failed to backup $database"
        return 1
    fi
}

# Backup all databases
backup_database "postgres-user" "user_service_db"
backup_database "postgres-product" "product_service_db"
backup_database "postgres-order" "order_service_db"

echo ""
echo "📦 Creating archive of all backups..."
tar -czf "${BACKUP_DIR}/all_databases_${DATE}.tar.gz" -C "$BACKUP_DIR" \
    "user_service_db_${DATE}.sql.gz" \
    "product_service_db_${DATE}.sql.gz" \
    "order_service_db_${DATE}.sql.gz" 2>/dev/null

echo "✅ Archive created: ${BACKUP_DIR}/all_databases_${DATE}.tar.gz"

# Clean up individual compressed files
rm -f "${BACKUP_DIR}"/*_${DATE}.sql.gz

echo ""
echo "🧹 Cleaning up old backups (older than $RETENTION_DAYS days)..."
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete
echo "✅ Cleanup complete"

echo ""
echo "✅ All database backups completed successfully!"
echo "Total backup size: $(du -sh ${BACKUP_DIR}/all_databases_${DATE}.tar.gz | cut -f1)"
