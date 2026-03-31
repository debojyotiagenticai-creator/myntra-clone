# 🛍️ Myntra Clone - Microservices Architecture

A full-featured e-commerce web application inspired by Myntra, built with a **microservices architecture**.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND (React)                  │
│                   Port: 5173                         │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│                  API GATEWAY                         │
│                   Port: 3000                         │
│     (Routing, Auth extraction, Rate limiting)        │
└──┬──────────┬──────────┬──────────┬─────────────────┘
   │          │          │          │
┌──▼──┐  ┌───▼──┐  ┌───▼──┐  ┌───▼──┐
│Auth │  │Prod- │  │Cart  │  │Order │
│Svc  │  │uct   │  │Svc   │  │Svc   │
│3001 │  │Svc   │  │3003  │  │3004  │
└──┬──┘  │3002  │  └──┬───┘  └──┬───┘
   │     └──┬───┘     │         │
   │        │         │         │
┌──▼────────▼─────────▼─────────▼─────┐
│           MongoDB Databases          │
│  myntra_auth | myntra_products       │
│  myntra_cart | myntra_orders         │
└─────────────────────────────────────┘
```

## ✨ Features

### 🛒 Customer Features
- **User Registration & Login** - JWT-based authentication
- **Browse Products** - Search, filter by gender/category/price, sort
- **Product Detail** - Images, sizes, colors, ratings, reviews
- **Shopping Cart** - Add/remove items, update quantities
- **Checkout** - Multi-step checkout with address & payment
- **Order Management** - View orders, track status, cancel orders
- **User Profile** - Update personal info

### 🔧 Admin Features
- **Admin Dashboard** - Overview of store management
- **Product Management** - Add, edit, delete products
- **Category Management** - Manage product categories
- **Order Management** - View all orders, update status

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| API Gateway | Express.js, http-proxy-middleware |
| Auth Service | Express.js, JWT, bcrypt |
| Product Service | Express.js, Mongoose |
| Cart Service | Express.js, Mongoose |
| Order Service | Express.js, Mongoose |
| Database | MongoDB |
| Containerization | Docker, Docker Compose |

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ 
- **MongoDB** (running locally on port 27017)
- **npm**

### Option 1: Local Development

```bash
# 1. Make scripts executable
chmod +x setup.sh start.sh

# 2. Install all dependencies and seed database
./setup.sh

# 3. Start all services
./start.sh
```

### Option 2: Docker Compose

```bash
docker-compose up --build
```

### Option 3: Manual Setup

```bash
# Install dependencies for each service
cd auth-service && npm install && cd ..
cd product-service && npm install && cd ..
cd cart-service && npm install && cd ..
cd order-service && npm install && cd ..
cd api-gateway && npm install && cd ..
cd frontend && npm install && cd ..

# Seed database
cd scripts && npm install && node seed-users.js && cd ..
cd product-service && node src/seed.js && cd ..

# Start each service in separate terminals
cd auth-service && npm run dev
cd product-service && npm run dev
cd cart-service && npm run dev
cd order-service && npm run dev
cd api-gateway && npm run dev
cd frontend && npm run dev
```

## 🌐 Service URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API Gateway | http://localhost:3000 |
| Auth Service | http://localhost:3001 |
| Product Service | http://localhost:3002 |
| Cart Service | http://localhost:3003 |
| Order Service | http://localhost:3004 |

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@myntra.com | admin123 |
| **User** | user@myntra.com | user123 |

## 📁 Project Structure

```
Shopping App/
├── api-gateway/          # API Gateway (port 3000)
│   └── src/index.js
├── auth-service/         # Authentication (port 3001)
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       └── routes/
├── product-service/      # Products & Categories (port 3002)
│   └── src/
│       ├── controllers/
│       ├── models/
│       ├── routes/
│       └── seed.js
├── cart-service/         # Shopping Cart (port 3003)
│   └── src/
│       ├── controllers/
│       ├── models/
│       └── routes/
├── order-service/        # Orders & Checkout (port 3004)
│   └── src/
│       ├── controllers/
│       ├── models/
│       └── routes/
├── frontend/             # React Frontend (port 5173)
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       │   └── admin/
│       └── utils/
├── scripts/              # Database seeding
├── docker-compose.yml
├── setup.sh
├── start.sh
└── README.md
```

## 📡 API Endpoints

### Auth Service (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Login
- `GET /profile` - Get user profile
- `PUT /profile` - Update profile
- `POST /address` - Add address
- `DELETE /address/:id` - Delete address

### Product Service (`/api`)
- `GET /products` - List products (with filters & pagination)
- `GET /products/:id` - Get product detail
- `GET /categories` - List categories
- `POST /products` - Create product (admin)
- `PUT /products/:id` - Update product (admin)
- `DELETE /products/:id` - Delete product (admin)

### Cart Service (`/api`)
- `GET /cart` - Get user's cart
- `POST /cart` - Add item to cart
- `PUT /cart/:itemId` - Update quantity
- `DELETE /cart/:itemId` - Remove item
- `DELETE /cart` - Clear cart

### Order Service (`/api`)
- `POST /orders` - Place order
- `GET /orders` - Get user's orders
- `GET /orders/:id` - Get order detail
- `PUT /orders/:id/cancel` - Cancel order
- `GET /admin/orders` - All orders (admin)
- `PUT /admin/orders/:id/status` - Update status (admin)
