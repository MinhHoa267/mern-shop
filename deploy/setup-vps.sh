#!/bin/bash
# Chạy trên VPS Ubuntu 24.04 với quyền root:  bash setup-vps.sh
set -e

echo "==> Cập nhật hệ thống + cài git, curl, gnupg"
apt-get update
apt-get upgrade -y
apt-get install -y git curl gnupg ca-certificates

echo "==> Tạo swap 2GB (nếu chưa có)"
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> Cài Node.js 20"
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

echo "==> Cài MongoDB 8.0"
curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | gpg --yes -o /usr/share/keyrings/mongodb-server-8.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" > /etc/apt/sources.list.d/mongodb-org-8.0.list
apt-get update
apt-get install -y mongodb-org
systemctl enable --now mongod

echo "==> Cài PM2, Nginx, Certbot"
npm install -g pm2
apt-get install -y nginx certbot python3-certbot-nginx

echo "==> Firewall (mở SSH 24700 trước khi bật)"
ufw allow 24700/tcp
ufw allow 'Nginx Full'
ufw --force enable

echo
echo "HOÀN TẤT. Kiểm tra:"
node -v
mongosh --quiet --eval "db.runCommand({ ping: 1 })"