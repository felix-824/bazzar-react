#!/bin/bash

set -e

# PRODUCTION
git checkout master
git pull --ff-only origin master

npm ci
npm run build