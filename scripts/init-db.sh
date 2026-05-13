#!/bin/bash
# Initialize PostgreSQL database with schema

set -e

echo "Initializing database schema..."

# Wait a moment for PostgreSQL to be ready
sleep 2

# Load the schema
echo "Loading schema from /tmp/schema.sql..."
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f /tmp/schema.sql

echo "Database schema loaded successfully!"
