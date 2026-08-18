#!/bin/sh
set -e

echo "Running bootstrap (sync + seed)..."
node dist/bootstrap.js

echo "Starting server..."
exec node dist/app.js
