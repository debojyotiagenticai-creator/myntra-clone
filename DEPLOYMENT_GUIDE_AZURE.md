# Deploying Myntra Clone on Azure Linux VM — Step-by-Step Guide

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Create an Azure Linux VM](#2-create-an-azure-linux-vm)
3. [Connect to Your VM via SSH](#3-connect-to-your-vm-via-ssh)
4. [Install Required Software](#4-install-required-software)
5. [Transfer Project Files to the VM](#5-transfer-project-files-to-the-vm)
6. [Install Dependencies & Seed Database](#6-install-dependencies--seed-database)
7. [Configure Environment Variables for Production](#7-configure-environment-variables-for-production)
8. [Run Services with PM2 (Process Manager)](#8-run-services-with-pm2-process-manager)
9. [Set Up Nginx as Reverse Proxy](#9-set-up-nginx-as-reverse-proxy)
10. [Configure Azure Firewall (NSG Rules)](#10-configure-azure-firewall-nsg-rules)
11. [Build the Frontend for Production](#11-build-the-frontend-for-production)
12. [Enable HTTPS with Let's Encrypt (Optional)](#12-enable-https-with-lets-encrypt-optional)
13. [Set Up PM2 to Start on Boot](#13-set-up-pm2-to-start-on-boot)
14. [Verify Deployment](#14-verify-deployment)
15. [Monitoring & Maintenance](#15-monitoring--maintenance)
16. [Troubleshooting](#16-troubleshooting)

---

## 1. Prerequisites

Before you begin, ensure you have:

- An **Azure account** (free tier works — [https://azure.microsoft.com/free](https://azure.microsoft.com/free))
- A local terminal with **SSH** available (macOS/Linux terminal or Windows PowerShell)
- The Myntra Clone project files on your local machine
- (Optional) A **domain name** if you want a custom URL

---

## 2. Create an Azure Linux VM

### 2.1 — Log into Azure Portal

Go to [https://portal.azure.com](https://portal.azure.com) and sign in.

### 2.2 — Create a Virtual Machine

1. Click **"Create a resource"** → Search for **"Virtual Machine"** → Click **"Create"**

2. Fill in the **Basics** tab:

   | Field | Value |
   | --- | --- |
   | Subscription | Your subscription |
   | Resource group | Create new → `myntra-clone-rg` |
   | Virtual machine name | `myntra-clone-vm` |
   | Region | Choose nearest (e.g., `Central India`) |
   | Image | **Ubuntu Server 22.04 LTS – x64 Gen2** |
   | Size | **Standard_B2s** (2 vCPU, 4 GB RAM) — minimum recommended |
   | Authentication type | **SSH public key** |
   | Username | `azureuser` |
   | SSH public key source | Generate new key pair (or use existing) |

3. Click **"Next: Disks"** → Keep defaults (30 GB Standard SSD is fine)

4. Click **"Next: Networking"**:
   - Ensure **"Allow selected ports"** is checked
   - Select inbound ports: **SSH (22), HTTP (80), HTTPS (443)**

5. Click **"Review + create"** → **"Create"**

6. **Download the SSH private key** (`.pem` file) when prompted — save it securely.

### 2.3 — Note the Public IP

Once the VM is created, go to the VM's **Overview** page and note the **Public IP address** (e.g., `20.204.xxx.xxx`).

---

## 3. Connect to Your VM via SSH

### 3.1 — Set Permissions on the Key File

```bash
chmod 400 ~/Downloads/myntra-clone-vm_key.pem
```

### 3.2 — Connect via SSH

```bash
ssh -i ~/Downloads/myntra-clone-vm_key.pem azureuser@<YOUR_VM_PUBLIC_IP>
```

Replace `<YOUR_VM_PUBLIC_IP>` with the actual IP from step 2.3.

You should now see a terminal prompt like:

```
azureuser@myntra-clone-vm:~$
```

---

## 4. Install Required Software

Run the following commands on the VM:

### 4.1 — Update System Packages

```bash
sudo apt update && sudo apt upgrade -y
```

### 4.2 — Install Node.js 20.x

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Verify:

```bash
node --version   # Should show v20.x.x
npm --version    # Should show 10.x.x
```

### 4.3 — Install MongoDB 7.0

```bash
# Import MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add MongoDB repo
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt update
sudo apt install -y mongodb-org

# Start & enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

Verify MongoDB is running:

```bash
sudo systemctl status mongod
# Should show "active (running)"
```

### 4.4 — Install PM2 (Process Manager)

```bash
sudo npm install -g pm2
```

### 4.5 — Install Nginx (Reverse Proxy)

```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 4.6 — Install Git

```bash
sudo apt install -y git
```

---

## 5. Transfer Project Files to the VM

You have two options:

### Option A — Using Git (Recommended)

If your code is in a Git repository:

```bash
# On the VM:
cd ~
git clone <YOUR_REPO_URL> myntra-clone
cd myntra-clone
```

### Option B — Using SCP (Direct File Transfer)

From your **local machine** terminal:

```bash
# Compress the project first (from local machine)
cd ~/Downloads
tar -czf myntra-clone.tar.gz -C "Shopping App" .

# Transfer to VM
scp -i ~/Downloads/myntra-clone-vm_key.pem \
  myntra-clone.tar.gz \
  azureuser@<YOUR_VM_PUBLIC_IP>:~/

# SSH back into VM and extract
ssh -i ~/Downloads/myntra-clone-vm_key.pem azureuser@<YOUR_VM_PUBLIC_IP>
mkdir -p ~/myntra-clone
cd ~/myntra-clone
tar -xzf ~/myntra-clone.tar.gz
rm ~/myntra-clone.tar.gz
```

---

## 6. Install Dependencies & Seed Database

Run these commands on the VM:

```bash
cd ~/myntra-clone

# Install dependencies for all services
cd auth-service && npm install --production && cd ..
cd product-service && npm install --production && cd ..
cd cart-service && npm install --production && cd ..
cd order-service && npm install --production && cd ..
cd api-gateway && npm install --production && cd ..
cd frontend && npm install && cd ..

# Install seed script dependencies
cd scripts && npm install && cd ..
```

### Seed the Database

```bash
# Create demo users
cd ~/myntra-clone/scripts
node seed-users.js

# Seed products & categories
cd ~/myntra-clone/product-service
node src/seed.js
```

You should see:

```
Demo users created:
  Admin: admin@myntra.com / admin123
  User:  user@myntra.com / user123
Seeded 8 categories
Seeded 12 products
```

---

## 7. Configure Environment Variables for Production

Create a production `.env` file for each service. Replace `myntra_jwt_secret_key_2024` with a **strong random secret** for production.

Generate a secure secret:

```bash
openssl rand -base64 48
```

### 7.1 — Auth Service

```bash
cat > ~/myntra-clone/auth-service/.env << 'EOF'
PORT=3001
MONGODB_URI=mongodb://localhost:27017/myntra_auth
JWT_SECRET=<YOUR_GENERATED_SECRET>
JWT_EXPIRES_IN=7d
EOF
```

### 7.2 — Product Service

```bash
cat > ~/myntra-clone/product-service/.env << 'EOF'
PORT=3002
MONGODB_URI=mongodb://localhost:27017/myntra_products
EOF
```

### 7.3 — Cart Service

```bash
cat > ~/myntra-clone/cart-service/.env << 'EOF'
PORT=3003
MONGODB_URI=mongodb://localhost:27017/myntra_cart
EOF
```

### 7.4 — Order Service

```bash
cat > ~/myntra-clone/order-service/.env << 'EOF'
PORT=3004
MONGODB_URI=mongodb://localhost:27017/myntra_orders
EOF
```

### 7.5 — API Gateway

```bash
cat > ~/myntra-clone/api-gateway/.env << 'EOF'
PORT=3000
JWT_SECRET=<YOUR_GENERATED_SECRET>
AUTH_SERVICE_URL=http://localhost:3001
PRODUCT_SERVICE_URL=http://localhost:3002
CART_SERVICE_URL=http://localhost:3003
ORDER_SERVICE_URL=http://localhost:3004
EOF
```

> **Important:** Use the **same JWT_SECRET** value in both `auth-service` and `api-gateway`.

---

## 8. Run Services with PM2 (Process Manager)

PM2 keeps your Node.js services running in the background and restarts them if they crash.

### 8.1 — Create PM2 Ecosystem File

```bash
cat > ~/myntra-clone/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'auth-service',
      cwd: './auth-service',
      script: 'src/index.js',
      env: { NODE_ENV: 'production' },
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
    },
    {
      name: 'product-service',
      cwd: './product-service',
      script: 'src/index.js',
      env: { NODE_ENV: 'production' },
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
    },
    {
      name: 'cart-service',
      cwd: './cart-service',
      script: 'src/index.js',
      env: { NODE_ENV: 'production' },
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
    },
    {
      name: 'order-service',
      cwd: './order-service',
      script: 'src/index.js',
      env: { NODE_ENV: 'production' },
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
    },
    {
      name: 'api-gateway',
      cwd: './api-gateway',
      script: 'src/index.js',
      env: { NODE_ENV: 'production' },
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
    },
  ],
};
EOF
```

### 8.2 — Start All Services

```bash
cd ~/myntra-clone
pm2 start ecosystem.config.js
```

### 8.3 — Verify Services Are Running

```bash
pm2 status
```

You should see all 5 services in `online` status:

```
┌─────────────────┬────┬───────┬────────┬─────────┐
│ Name            │ id │ mode  │ status │ cpu     │
├─────────────────┼────┼───────┼────────┼─────────┤
│ auth-service    │ 0  │ fork  │ online │ 0%      │
│ product-service │ 1  │ fork  │ online │ 0%      │
│ cart-service    │ 2  │ fork  │ online │ 0%      │
│ order-service   │ 3  │ fork  │ online │ 0%      │
│ api-gateway     │ 4  │ fork  │ online │ 0%      │
└─────────────────┴────┴───────┴────────┴─────────┘
```

### 8.4 — Check Logs (if needed)

```bash
pm2 logs                    # All logs
pm2 logs auth-service       # Specific service
pm2 logs --lines 50         # Last 50 lines
```

---

## 9. Set Up Nginx as Reverse Proxy

Nginx will:
- Serve the frontend static files
- Proxy `/api/*` requests to the API Gateway (port 3000)
- Handle SSL termination (if using HTTPS)

### 9.1 — Build the Frontend for Production

```bash
cd ~/myntra-clone/frontend
npm run build
```

This creates a `dist/` folder with the production-ready static files.

### 9.2 — Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/myntra-clone
```

Paste the following (replace `<YOUR_VM_PUBLIC_IP>` with your actual VM IP or domain name):

```nginx
server {
    listen 80;
    server_name <YOUR_VM_PUBLIC_IP>;

    # Serve frontend static files
    root /home/azureuser/myntra-clone/frontend/dist;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
    gzip_min_length 256;

    # API Gateway proxy
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 90s;
        proxy_send_timeout 90s;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }

    # Frontend SPA routing — serve index.html for all non-file routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

### 9.3 — Enable the Site

```bash
# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Enable myntra-clone site
sudo ln -s /etc/nginx/sites-available/myntra-clone /etc/nginx/sites-enabled/

# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## 10. Configure Azure Firewall (NSG Rules)

### Via Azure Portal

1. Go to **Azure Portal** → Your VM → **Networking** → **Network Settings**
2. Click **"Add inbound port rule"** and add these rules:

   | Priority | Port | Protocol | Action | Name |
   | --- | --- | --- | --- | --- |
   | 300 | 80 | TCP | Allow | Allow-HTTP |
   | 310 | 443 | TCP | Allow | Allow-HTTPS |
   | 320 | 22 | TCP | Allow | Allow-SSH |

3. Ensure **NO** rules allow direct access to ports 3000–3004 from the internet (these should only be accessible via Nginx).

### Via Azure CLI (Alternative)

```bash
# Run from your local machine (or Azure Cloud Shell)
az vm open-port --resource-group myntra-clone-rg \
  --name myntra-clone-vm --port 80 --priority 300

az vm open-port --resource-group myntra-clone-rg \
  --name myntra-clone-vm --port 443 --priority 310
```

---

## 11. Build the Frontend for Production

The frontend Vite config needs to be updated for production. Since in production Nginx proxies `/api/*` to the gateway, the existing proxy config works.

### 11.1 — Update API Base URL

The frontend already uses relative paths (`/api/...`) in its API calls, so it works seamlessly behind Nginx without changes.

### 11.2 — Build

```bash
cd ~/myntra-clone/frontend
npm run build
```

### 11.3 — Reload Nginx

```bash
sudo systemctl reload nginx
```

---

## 12. Enable HTTPS with Let's Encrypt (Optional)

If you have a **domain name** pointing to your VM's IP:

### 12.1 — Install Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 12.2 — Obtain SSL Certificate

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Follow the prompts:
- Enter your email
- Agree to terms
- Choose to redirect HTTP to HTTPS

### 12.3 — Auto-Renewal

Certbot sets up auto-renewal automatically. Verify:

```bash
sudo certbot renew --dry-run
```

---

## 13. Set Up PM2 to Start on Boot

This ensures services restart automatically if the VM reboots:

```bash
# Generate startup script
pm2 startup systemd

# Run the command PM2 outputs (looks like):
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u azureuser --hp /home/azureuser

# Save current PM2 process list
pm2 save
```

### Also Ensure MongoDB Starts on Boot

```bash
sudo systemctl enable mongod
```

---

## 14. Verify Deployment

### 14.1 — Test from Your Browser

Open `http://<YOUR_VM_PUBLIC_IP>` in your browser. You should see the Myntra clone homepage.

### 14.2 — Test API Endpoints

From your local machine:

```bash
# Health check
curl http://<YOUR_VM_PUBLIC_IP>/health

# Products API
curl http://<YOUR_VM_PUBLIC_IP>/api/products

# Login
curl -X POST http://<YOUR_VM_PUBLIC_IP>/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@myntra.com","password":"user123"}'
```

### 14.3 — Test All Features

1. **Register** a new account
2. **Login** with demo user (`user@myntra.com` / `user123`)
3. **Browse** products, use search and filters
4. **Add items** to cart
5. **Checkout** and place an order
6. **View orders** in My Orders
7. **Login as admin** (`admin@myntra.com` / `admin123`)
8. **Add a new product** from Admin Panel
9. **Manage orders** from Admin Panel

---

## 15. Monitoring & Maintenance

### View Service Status

```bash
pm2 status                  # Overview of all services
pm2 monit                   # Real-time monitoring dashboard
```

### View Logs

```bash
pm2 logs                    # All service logs
pm2 logs api-gateway        # Specific service
sudo tail -f /var/log/nginx/access.log   # Nginx access log
sudo tail -f /var/log/nginx/error.log    # Nginx error log
```

### Restart Services

```bash
pm2 restart all             # Restart all
pm2 restart auth-service    # Restart specific service
pm2 reload all              # Zero-downtime reload
```

### Update Application Code

```bash
cd ~/myntra-clone

# If using Git:
git pull origin main

# Reinstall dependencies (if package.json changed)
cd auth-service && npm install --production && cd ..
cd product-service && npm install --production && cd ..
cd cart-service && npm install --production && cd ..
cd order-service && npm install --production && cd ..
cd api-gateway && npm install --production && cd ..

# Rebuild frontend
cd frontend && npm install && npm run build && cd ..

# Restart services
pm2 restart all

# Reload Nginx (if config changed)
sudo systemctl reload nginx
```

### MongoDB Backup

```bash
# Create backup
mongodump --out ~/backups/$(date +%Y%m%d)

# Restore backup
mongorestore ~/backups/20260401/
```

### Set Up Automated Backups (Cron)

```bash
crontab -e
```

Add this line (daily backup at 2 AM):

```
0 2 * * * mongodump --out /home/azureuser/backups/$(date +\%Y\%m\%d) 2>&1 | logger -t mongodb-backup
```

---

## 16. Troubleshooting

### Services Won't Start

```bash
# Check PM2 logs for errors
pm2 logs --err --lines 50

# Verify MongoDB is running
sudo systemctl status mongod

# Check if ports are in use
sudo lsof -i :3000
sudo lsof -i :3001
```

### Nginx Returns 502 Bad Gateway

```bash
# Check if API Gateway is running
curl http://localhost:3000/health

# Check Nginx error logs
sudo tail -20 /var/log/nginx/error.log

# Restart services
pm2 restart all
```

### Cannot Connect to VM

```bash
# Verify NSG rules in Azure Portal allow SSH (port 22)
# Check your SSH key permissions
chmod 400 ~/Downloads/myntra-clone-vm_key.pem

# Try verbose SSH
ssh -v -i ~/Downloads/myntra-clone-vm_key.pem azureuser@<IP>
```

### MongoDB Connection Issues

```bash
# Check MongoDB status
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod

# Check MongoDB logs
sudo tail -50 /var/log/mongodb/mongod.log
```

### High Memory Usage

```bash
# Check memory
free -h

# PM2 memory usage per service
pm2 monit

# If needed, add swap space
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## Quick Reference — Common Commands

```bash
# SSH into VM
ssh -i ~/Downloads/myntra-clone-vm_key.pem azureuser@<IP>

# Service management
pm2 status                  # Check all services
pm2 restart all             # Restart all services
pm2 logs                    # View logs

# Nginx
sudo systemctl reload nginx # Reload config
sudo nginx -t               # Test config

# MongoDB
sudo systemctl status mongod
sudo systemctl restart mongod

# System
htop                        # System monitor
df -h                       # Disk usage
```

---

## Cost Estimate

| Resource | Approximate Monthly Cost |
| --- | --- |
| Standard_B2s VM (2 vCPU, 4 GB) | ~$30–$40 |
| 30 GB Standard SSD | ~$5 |
| Bandwidth (moderate) | ~$5 |
| **Total** | **~$40–$50/month** |

> **Tip:** Use Azure's **B1s** (1 vCPU, 1 GB) for testing/demo purposes at ~$8/month, but add 2 GB swap space.

---

**Your Myntra clone is now deployed and publicly accessible!** 🎉
