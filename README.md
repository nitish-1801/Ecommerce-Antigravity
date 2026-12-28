# Atelier Goods — Production MERN E-Commerce (AWS EC2 Ready)

Full-stack e-commerce application built with **MongoDB, Express.js, React (Vite + Tailwind CSS), and Node.js**, complete with **JWT authentication**, **Zod validation**, **Helmet security headers**, **interactive Swagger / OpenAPI 3.0 docs**, and ready-to-use **Nginx + PM2** configs for AWS EC2 (Ubuntu).

## Project Structure

```text
mern-ecommerce/
├── backend/    # Express REST API, Mongoose models, Swagger UI, seed script, integration tests
├── frontend/   # React 18 (Vite), Tailwind CSS v4, Context API, Axios, React Router DOM
├── deploy/     # Nginx reverse proxy config, PM2 ecosystem config, Ubuntu EC2 setup script
└── README.md
```

---

## Local Development

### Prerequisites
- **Node.js 20 LTS+** and `npm`
- **MongoDB** (local instance or MongoDB Atlas connection URI)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update MONGO_URI, JWT_SECRET, and CLIENT_URL (e.g. CLIENT_URL=http://localhost:5173)
npm install
npm run seed          # Seeds 1 admin, 1 customer, and 8 sample products
npm run dev           # Starts API on http://localhost:5000
```

- Health Check: `http://localhost:5000/api/health`
- Swagger UI: `http://localhost:5000/api-docs`
- Raw OpenAPI JSON: `http://localhost:5000/api-docs.json`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev           # Starts Vite dev server on http://localhost:5173 (proxies /api -> :5000)
```

### 3. Running Backend Integration Tests
Uses `mongodb-memory-server` automatically when `MONGO_URI` is unset:
```bash
cd backend
npm test
```

### Seeded Demo Accounts
| Role | Email | Password |
|---|---|---|
| Admin | `admin@store.example` | `Admin@12345` |
| Customer | `customer@store.example` | `Customer@12345` |

---

## AWS EC2 (Ubuntu) Production Deployment Guide

### Step 1: Launch EC2 & Configure Security Group
Launch an **Ubuntu 22.04 LTS** or **24.04 LTS** instance (`t3.small` or `t2.micro` minimum) and configure inbound rules in the EC2 **Security Group**:

| Type | Protocol | Port Range | Source | Purpose |
|---|---|---|---|---|
| SSH | TCP | `22` | Your IP (`My IP`) | SSH server access |
| HTTP | TCP | `80` | `0.0.0.0/0` | Web storefront, API & Swagger UI |
| HTTPS | TCP | `443` | `0.0.0.0/0` | TLS / SSL (with Certbot) |

> Keep port `5000` **closed** externally—Nginx proxies `/api` and `/api-docs` locally over `127.0.0.1:5000`.

### Step 2: Whitelist EC2 IP in MongoDB Atlas
1. Open your MongoDB Atlas cluster → **Network Access** → **Add IP Address**.
2. Add your EC2 instance's **Elastic / Public IPv4 address** (e.g., `<EC2_PUBLIC_IP>/32`).
3. Ensure your database user has `readWrite` permissions on the target database.

### Step 3: Bootstrap the EC2 Server
SSH into your instance and run the setup script:
```bash
ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>

git clone <YOUR_REPO_URL> /var/www/mern-ecommerce
cd /var/www/mern-ecommerce
chmod +x deploy/setup-ec2.sh
./deploy/setup-ec2.sh
```
This installs Node.js 20 LTS, PM2, Nginx, prepares `/var/log/pm2`, and enables UFW for ports `22`, `80`, and `443`.

### Step 4: Configure Backend Environment & Seed MongoDB
```bash
cd /var/www/mern-ecommerce/backend
cp .env.example .env
nano .env
```
Set your production values:
```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mern_ecommerce?retryWrites=true&w=majority
JWT_SECRET=<generate-with-openssl-rand-hex-32>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://<EC2_PUBLIC_IP>
```
Generate a strong secret if needed:
```bash
openssl rand -hex 32
```
Install production dependencies and seed the database:
```bash
npm ci --omit=dev
npm run seed
```

### Step 5: Build the React Frontend
```bash
cd /var/www/mern-ecommerce/frontend
npm ci
npm run build
```
Confirm the production bundle exists at `/var/www/mern-ecommerce/frontend/dist`.

### Step 6: Start the API with PM2
```bash
pm2 start /var/www/mern-ecommerce/deploy/ecosystem.config.cjs --env production
pm2 save
pm2 startup systemd   # Run the sudo command printed by PM2
```
Useful PM2 commands:
```bash
pm2 status
pm2 logs mern-ecommerce-api
pm2 reload mern-ecommerce-api
```

### Step 7: Enable Nginx Reverse Proxy
```bash
sudo cp /var/www/mern-ecommerce/deploy/nginx.conf /etc/nginx/sites-available/mern-ecommerce
sudo ln -sf /etc/nginx/sites-available/mern-ecommerce /etc/nginx/sites-enabled/mern-ecommerce
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

> If you attached a custom domain, update `server_name _;` in `/etc/nginx/sites-available/mern-ecommerce` and run Certbot for free HTTPS:
> ```bash
> sudo apt-get install -y certbot python3-certbot-nginx
> sudo certbot --nginx -d yourdomain.com
> ```
> Then update `CLIENT_URL=https://yourdomain.com` in `backend/.env` and run `pm2 reload mern-ecommerce-api --update-env`.

### Step 8: Verify Production Endpoints & Swagger UI
- Storefront: `http://<EC2_PUBLIC_IP>/`
- Health Check: `http://<EC2_PUBLIC_IP>/api/health`
- Interactive Swagger UI: `http://<EC2_PUBLIC_IP>/api-docs`
- OpenAPI 3.0 Spec JSON: `http://<EC2_PUBLIC_IP>/api-docs.json`

#### Testing Protected Endpoints in Swagger UI
1. Open `http://<EC2_PUBLIC_IP>/api-docs`.
2. Expand **Auth** → `POST /api/auth/login` → click **Try it out**.
3. Sign in with `admin@store.example` / `Admin@12345` (or a registered user) and copy the `token` field from the response.
4. Click the green **Authorize** button at the top right, paste the token (without `Bearer `), and click **Authorize**.
5. Now you can call protected endpoints (`POST/PUT/DELETE /api/products`, `POST /api/orders`, `GET /api/orders/myorders`) directly from Swagger UI.
