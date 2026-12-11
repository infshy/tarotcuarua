#!/usr/bin/env bash
# Cai dat hoac cap nhat Turtle Tarot tren Ubuntu 24.04: Nginx (cong 80) -> Spring Boot (8080) -> PostgreSQL.
# Chay bang tai khoan co sudo: bash deploy-vps.sh      (chay lai de cap nhat ban moi tu GitHub)
# Tuy chon: SHOP_SAMPLE=no  khong nap san pham mau (chi co tac dung o lan cai dau)
#           FORCE=yes       thay cau hinh Nginx ke ca khi dang co trang khac
set -euo pipefail

REPO=https://github.com/infshy/tarotcuarua.git
SRC="$HOME/turtle-src"
JAVA_DIR=/usr/lib/jvm/java-21-openjdk-amd64
SHOP_SAMPLE="${SHOP_SAMPLE:-yes}"

step() { printf '\n===== %s =====\n' "$*"; }

step "1/7 Kiem tra Nginx dang co"
if [ -d /etc/nginx ] && [ "${FORCE:-no}" != yes ]; then
  others=$(sudo find /etc/nginx/sites-enabled /etc/nginx/conf.d -mindepth 1 ! -name default ! -name turtle)
  custom=""
  if [ -f /etc/nginx/sites-enabled/default ]; then
    custom=$(sudo grep -vE '^[[:space:]]*#' /etc/nginx/sites-enabled/default | grep -E 'proxy_pass|return|server_name[[:space:]]+[^_;[:space:]]|root[[:space:]]' | grep -vE 'root[[:space:]]+/var/www/html;' || true)
  fi
  if [ -n "$others$custom" ]; then
    echo "Nginx dang co cau hinh rieng, script DUNG de khong ghi de:"
    echo "$others"
    echo "$custom"
    exit 1
  fi
fi

step "2/7 Cai phan mem"
sudo apt-get update -q
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -q git curl unzip openssl nginx postgresql openjdk-21-jdk-headless nodejs npm

step "3/7 Tai ma nguon va build"
if [ -d "$SRC/.git" ]; then
  git -C "$SRC" pull --ff-only
else
  git clone "$REPO" "$SRC"
fi
cd "$SRC"
npm ci --no-audit --no-fund
npm run build
cd backend
JAVA_HOME="$JAVA_DIR" ./mvnw -q -B -DskipTests package

step "4/7 Co so du lieu va mat khau"
id turtle >/dev/null 2>&1 || sudo useradd --system --home /opt/turtle --shell /usr/sbin/nologin turtle
sudo mkdir -p /opt/turtle/uploads /var/www/turtle
if ! sudo test -f /etc/turtle.env; then
  tmp=$(mktemp)
  {
    echo "SPRING_PROFILES_ACTIVE=prod"
    echo "DB_URL=jdbc:postgresql://localhost:5432/turtle"
    echo "DB_USER=turtle"
    echo "DB_PASSWORD=$(openssl rand -hex 16)"
    echo "ADMIN_PASSWORD=$(openssl rand -hex 8)"
    echo "UPLOAD_DIR=/opt/turtle/uploads"
    echo "SERVER_ADDRESS=127.0.0.1"
    if [ "$SHOP_SAMPLE" = yes ]; then
      echo "SPRING_FLYWAY_LOCATIONS=classpath:db/migration,classpath:db/sample"
    fi
  } > "$tmp"
  sudo install -m 600 -o root -g root "$tmp" /etc/turtle.env
  rm -f "$tmp"
fi
db_pass=$(sudo grep '^DB_PASSWORD=' /etc/turtle.env | cut -d= -f2-)
sudo systemctl enable --now postgresql
cd /tmp
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='turtle'" | grep -q 1; then
  sudo -u postgres psql -qc "CREATE ROLE turtle LOGIN"
fi
echo "ALTER ROLE turtle PASSWORD '$db_pass';" | sudo -u postgres psql -q
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='turtle'" | grep -q 1; then
  sudo -u postgres createdb -O turtle turtle
fi

step "5/7 Dich vu backend"
sudo install -m 644 "$SRC/backend/target/turtle-shop-0.0.1-SNAPSHOT.jar" /opt/turtle/app.jar
sudo chown -R turtle:turtle /opt/turtle
sudo tee /etc/systemd/system/turtle.service >/dev/null <<'UNIT'
[Unit]
Description=Turtle Tarot
After=network.target postgresql.service

[Service]
User=turtle
WorkingDirectory=/opt/turtle
EnvironmentFile=/etc/turtle.env
ExecStart=/usr/lib/jvm/java-21-openjdk-amd64/bin/java -Xmx512m -jar /opt/turtle/app.jar
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable turtle
sudo systemctl restart turtle

step "6/7 Web va Nginx"
sudo tar -czf "/root/nginx-truoc-turtle-$(date +%Y%m%d-%H%M%S).tar.gz" -C /etc nginx
sudo rm -rf /var/www/turtle
sudo mkdir -p /var/www/turtle
sudo cp -r "$SRC/dist/." /var/www/turtle/
sudo chmod -R a+rX /var/www/turtle
sudo tee /etc/nginx/sites-available/turtle >/dev/null <<'NGINX'
# Khi dung sau Cloudflare, moi khach co dia chi rieng nam trong CF-Connecting-IP
map $http_cf_connecting_ip $turtle_client { default $http_cf_connecting_ip; "" $binary_remote_addr; }
map $http_x_forwarded_proto $turtle_proto { default $http_x_forwarded_proto; "" $scheme; }
limit_req_zone $turtle_client zone=turtle_sensitive:10m rate=10r/m;

server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;
    root /var/www/turtle;
    client_max_body_size 4m;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $turtle_proto;

    # Chan do mat khau va spam don hang
    location ~ ^/api/(auth/login|auth/register|orders)$ {
        limit_req zone=turtle_sensitive burst=5 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:8080;
    }
    location /api/ {
        proxy_pass http://127.0.0.1:8080;
    }
    location / {
        try_files $uri /index.html;
    }
}
NGINX
sudo ln -sfn /etc/nginx/sites-available/turtle /etc/nginx/sites-enabled/turtle
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl reload-or-restart nginx

step "7/7 Kiem tra"
ok=no
for _ in $(seq 1 60); do
  if curl -fsS http://127.0.0.1/api/products >/dev/null 2>&1; then ok=yes; break; fi
  sleep 3
done
if [ "$ok" != yes ]; then
  echo "Backend CHUA chay. Nhat ky gan nhat:"
  sudo journalctl -u turtle -n 60 --no-pager
  exit 1
fi
echo "API san pham: $(curl -fsS http://127.0.0.1/api/products | grep -o '"slug"' | wc -l) san pham"
echo "Trang chu: $(curl -fsS http://127.0.0.1/ | grep -o '<title>.*</title>')"
echo "Trang quan tri khong dang nhap (mong doi 401): $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/api/admin/orders)"
echo
echo "XONG. Xem mat khau quan tri (tai khoan admin), KHONG gui dong nay cho ai:"
echo "  sudo grep ADMIN_PASSWORD /etc/turtle.env"
