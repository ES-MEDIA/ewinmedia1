#!/usr/bin/env bash
# ============================================================
# Trend World — VPS Production Deploy Script
# Tested on Ubuntu 22.04 / Debian 12
# Usage: sudo bash deploy-vps.sh yourdomain.com
# ============================================================

set -e
DOMAIN=${1:-yourdomain.com}
APP_DIR=/var/www/trendworld
DB_NAME=trendworld
DB_USER=trendworld
DB_PASS=$(openssl rand -base64 32 | tr -d '=+/' | cut -c1-24)

echo "🚀 Deploying Trend World to $DOMAIN"
echo "==========================================="

# ─── System packages ─────────────────────────────────────────────────────────
apt-get update -qq
apt-get install -y -qq \
    python3.12 python3.12-venv python3-pip \
    nodejs npm \
    postgresql postgresql-contrib \
    nginx certbot python3-certbot-nginx \
    git curl

# ─── PostgreSQL ──────────────────────────────────────────────────────────────
echo "Setting up PostgreSQL..."
sudo -u postgres psql -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASS';" 2>/dev/null || true
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;" 2>/dev/null || true
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" 2>/dev/null || true

# ─── App directory ───────────────────────────────────────────────────────────
mkdir -p $APP_DIR
cd $APP_DIR

# Copy source (assumes you cloned to current dir)
echo "Copying source files..."
cp -r . $APP_DIR/ 2>/dev/null || true

# ─── Backend ─────────────────────────────────────────────────────────────────
echo "Installing backend..."
cd $APP_DIR/backend
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip -q
pip install -r requirements.txt -q

# Create .env
cat > $APP_DIR/.env << EOF
DATABASE_URL=postgresql://$DB_USER:$DB_PASS@localhost:5432/$DB_NAME
SECRET_KEY=$(openssl rand -hex 32)
JWT_SECRET_KEY=$(openssl rand -hex 32)
FLASK_ENV=production
SITE_URL=https://$DOMAIN
CORS_ORIGINS=https://$DOMAIN
STORAGE_MODE=local
SUPER_ADMIN_EMAIL=admin@$DOMAIN
SUPER_ADMIN_PASSWORD=$(openssl rand -base64 12)
EOF

cp $APP_DIR/.env $APP_DIR/backend/.env
echo "✅ .env created"

# ─── Frontend ────────────────────────────────────────────────────────────────
echo "Building frontend..."
cd $APP_DIR/frontend
echo "VITE_API_URL=/api" > .env
npm ci --silent
npm run build

# ─── Systemd service ─────────────────────────────────────────────────────────
cp $APP_DIR/trendworld.service /etc/systemd/system/
sed -i "s|/var/www/trendworld|$APP_DIR|g" /etc/systemd/system/trendworld.service
systemctl daemon-reload
systemctl enable trendworld
systemctl start trendworld

# ─── Nginx ───────────────────────────────────────────────────────────────────
cp $APP_DIR/nginx-production.conf /etc/nginx/sites-available/trendworld
sed -i "s|yourdomain.com|$DOMAIN|g" /etc/nginx/sites-available/trendworld
sed -i "s|/var/www/trendworld|$APP_DIR|g" /etc/nginx/sites-available/trendworld
ln -sf /etc/nginx/sites-available/trendworld /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

# ─── SSL ─────────────────────────────────────────────────────────────────────
echo "Getting SSL certificate..."
certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN || \
    echo "⚠ SSL setup failed — run certbot manually"

# ─── Seed demo data ──────────────────────────────────────────────────────────
cd $APP_DIR/backend
source venv/bin/activate
python seed_demo.py || echo "⚠ Demo seed failed (may already exist)"

echo ""
echo "✅ Deployment complete!"
echo "==========================================="
echo "  Website: https://$DOMAIN"
echo "  Admin:   https://$DOMAIN/admin/login"
echo ""
echo "  Admin credentials in: $APP_DIR/.env"
echo "  SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD"
echo ""
echo "  Manage service: systemctl [start|stop|restart] trendworld"
echo "  View logs:      journalctl -u trendworld -f"
