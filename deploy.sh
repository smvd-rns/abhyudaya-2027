#!/usr/bin/env bash
set -euo pipefail

# One-command deploy / update script for Hostinger VPS
# First-time setup:  bash deploy.sh --seed
# Future updates:    bash deploy.sh

echo "=== 1. Pulling latest code from Git ==="
if [ -d ".git" ]; then
  git pull
else
  echo "Skipping git pull (no .git directory)."
fi

echo "=== 2. Installing dependencies ==="
npm --prefix server install
npm --prefix client install

echo "=== 3. Building backend and frontend ==="
npm --prefix server run build
npm --prefix client run build

echo "=== 4. Running PostgreSQL schema migration ==="
npm --prefix server run migrate

if [[ "${1:-}" == "--seed" ]]; then
  echo "=== 5. Seeding initial Admin user ==="
  npm --prefix server run seed:admin
fi

echo "=== 6. Starting / reloading backend with PM2 ==="
cd server
if pm2 describe abhyudaya-api >/dev/null 2>&1; then
  pm2 reload ecosystem.config.cjs --update-env
else
  pm2 start ecosystem.config.cjs
fi
cd ..

echo "=== Deploy complete! ==="
pm2 status abhyudaya-api
