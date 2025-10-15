#!/bin/bash

# Database backup script

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups"
BACKUP_FILE="$BACKUP_DIR/polyglotdb_$DATE.sql"

mkdir -p $BACKUP_DIR

echo "Starting database backup..."

pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME > $BACKUP_FILE

if [ $? -eq 0 ]; then
    echo "Backup successful: $BACKUP_FILE"
    
    # Compress backup
    gzip $BACKUP_FILE
    echo "Compressed to: $BACKUP_FILE.gz"
    
    # Remove backups older than 30 days
    find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete
    echo "Cleaned up old backups"
else
    echo "Backup failed!"
    exit 1
fi