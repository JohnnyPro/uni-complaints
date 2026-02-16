#!/bin/sh
set -e

echo "Running database seed..."
node dist/seed.js

echo "Starting API server..."
exec node dist/main.js
