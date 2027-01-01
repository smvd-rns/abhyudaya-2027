# Abhyudaya 2027 — Local Setup & Hostinger VPS Deployment

This single repository contains both parts of the website:
- `client/` — React + Vite + Tailwind frontend
- `server/` — Express + TypeScript + PostgreSQL backend (PM2 cluster-ready)

> **Security:** Never commit `.env` files or real passwords to Git. Always keep real passwords only inside `server/.env`.

---

## 1. Run Locally (Windows)

Local PostgreSQL 18 runs on port **5433**.
If setting up on a new computer, create the local DB in **pgAdmin** or **SQL Shell (psql)** as `postgres`:

```sql
CREATE USER abhyudaya WITH PASSWORD '<YOUR_LOCAL_DB_PASSWORD>';
CREATE DATABASE abhyudaya_2027 OWNER abhyudaya;
GRANT ALL PRIVILEGES ON DATABASE abhyudaya_2027 TO abhyudaya;
```

Copy `server/.env.example` → `server/.env` and `client/.env.example` → `client/.env`, fill in your local `DATABASE_URL` and secrets, then run:

```powershell
npm run install:all
npm run db:migrate
npm run db:seed
npm run dev
```

- Frontend: `http://localhost:5173/`
- Backend API: `http://127.0.0.1:5000/api/health`

---

## 2. Host Everything Together on Hostinger VPS (Ubuntu)

### Step A — Install required software (one time)
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx postgresql postgresql-contrib redis-server git curl certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### Step B — Create the PostgreSQL database (one time)
```bash
sudo -u postgres psql
```
```sql
CREATE USER abhyudaya WITH PASSWORD '<STRONG_DB_PASSWORD>';
CREATE DATABASE abhyudaya_2027 OWNER abhyudaya;
GRANT ALL PRIVILEGES ON DATABASE abhyudaya_2027 TO abhyudaya;
\q
```

### Step C — Clone your Git repo onto the server
```bash
sudo mkdir -p /var/www
cd /var/www
git clone <YOUR_GITHUB_REPO_URL> abhyudaya
cd abhyudaya
```

### Step D — Create production `server/.env`
Copy the template and edit it:
```bash
cp server/.env.example server/.env
nano server/.env
```

Generate 3 random security secrets (run this command and paste the 3 values into `JWT_SECRET`, `OTP_SECRET`, and `QR_HMAC_SECRET`):
```bash
node -e "for (let i=0;i<3;i++) console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Important production values in `server/.env`:
```env
NODE_ENV=production
PORT=5000
FRONTEND_ORIGIN=https://yourdomain.com
TRUST_PROXY=1

# Ubuntu PostgreSQL uses port 5432 (URL-encode special chars like @ as %40)
DATABASE_URL=postgresql://abhyudaya:<URL_ENCODED_DB_PASSWORD>@127.0.0.1:5432/abhyudaya_2027
DB_POOL_MAX=20

# Required when running PM2 multi-core cluster mode
REDIS_URL=redis://127.0.0.1:6379

JWT_SECRET=<RANDOM_SECRET_1>
OTP_SECRET=<RANDOM_SECRET_2>
QR_HMAC_SECRET=<RANDOM_SECRET_3>

# Enable real email OTPs before launch!
ENABLE_EMAIL_OTP=true
SMTP_HOST=<YOUR_SMTP_HOST>
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<YOUR_SMTP_USER>
SMTP_PASS=<YOUR_SMTP_PASS>
SMTP_FROM="Abhyudaya 2027 <noreply@yourdomain.com>"

ADMIN_SEED_NAME=Abhyudaya Admin
ADMIN_SEED_EMAIL=admin@yourdomain.com
ADMIN_SEED_MOBILE=<ADMIN_MOBILE>
ADMIN_SEED_PASSWORD=<STRONG_ADMIN_PASSWORD>
```

Also create `client/.env`:
```bash
cp client/.env.example client/.env
```
*(Leave `VITE_API_BASE_URL=` empty so Nginx serves the frontend and `/api` on the exact same domain.)*

### Step E — First-time install, build, migrate, seed, and start
```bash
bash deploy.sh --seed
```
*(For every future update after you push to GitHub, just run `bash deploy.sh`!)*

Enable PM2 auto-start on server reboot:
```bash
pm2 save
pm2 startup
```

### Step F — Configure Nginx (Frontend + `/api` on one domain)
Create `/etc/nginx/sites-available/abhyudaya`:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    root /var/www/abhyudaya/client/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable Nginx and turn on free HTTPS SSL (required for mobile camera QR scanning):
```bash
sudo ln -s /etc/nginx/sites-available/abhyudaya /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 3. Updating Your Live Site Later

Whenever you push new changes to GitHub:
```bash
cd /var/www/abhyudaya
bash deploy.sh
```
