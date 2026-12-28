#!/usr/bin/env bash
set -euo pipefail

# Bootstrap script for Ubuntu 22.04 / 24.04 EC2 instances.
# Installs Node.js 20 LTS, Nginx, PM2, and prepares app/log directories & firewall rules.

APP_DIR="/var/www/mern-ecommerce"
LOG_DIR="/var/log/pm2"

echo "==> [1/6] Updating system packages..."
sudo apt-get update -y
sudo apt-get install -y curl git build-essential ca-certificates gnupg ufw

echo "==> [2/6] Installing Node.js 20 LTS..."
if ! command -v node >/dev/null 2>&1 || [[ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
echo "Node.js: $(node -v) | npm: $(npm -v)"

echo "==> [3/6] Installing PM2 globally..."
sudo npm install -g pm2
echo "PM2: $(pm2 -v)"

echo "==> [4/6] Installing and enabling Nginx..."
sudo apt-get install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx

echo "==> [5/6] Preparing application and PM2 log directories..."
sudo mkdir -p "$APP_DIR" "$LOG_DIR"
sudo chown -R "$USER":"$USER" "$APP_DIR" "$LOG_DIR"

echo "==> [6/6] Configuring UFW firewall (ports 22, 80, 443)..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
sudo ufw status

echo ""
echo "Setup complete! Next steps:"
echo "  1. Clone/copy this repo into $APP_DIR"
echo "  2. Create $APP_DIR/backend/.env from .env.example"
echo "  3. cd $APP_DIR/backend && npm ci --omit=dev && npm run seed"
echo "  4. cd $APP_DIR/frontend && npm ci && npm run build"
echo "  5. pm2 start $APP_DIR/deploy/ecosystem.config.cjs --env production && pm2 save"
echo "  6. sudo cp $APP_DIR/deploy/nginx.conf /etc/nginx/sites-available/mern-ecommerce"
echo "  7. sudo ln -sf /etc/nginx/sites-available/mern-ecommerce /etc/nginx/sites-enabled/mern-ecommerce"
echo "  8. sudo rm -f /etc/nginx/sites-enabled/default && sudo nginx -t && sudo systemctl reload nginx"
