#!/bin/bash

set -e

# PRODUCTION
git checkout main
git pull --ff-only origin main

npm ci
npm run build