#!/bin/bash

set -e

cd "$(dirname "$0")"

# PRODUCTION
git checkout main
git pull --ff-only origin main

npm ci
npm run build

# Publish frontend
cp -a dist/. /var/www/bazzar/

echo "Frontend deployment completed"
