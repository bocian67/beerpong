#!/bin/sh
set -e

# Ensure data directory exists
mkdir -p /app/data

# If the database doesn't exist, create it and apply all migrations
if [ ! -f /app/data/beerpong.db ]; then
  echo "Database not found — running migrations..."
  npx drizzle-kit migrate
  echo "Database initialized at /app/data/beerpong.db"
else
  echo "Database already exists — skipping migrations."
fi

# Start the Next.js server
exec npm start
