#!/bin/bash

# Myntra Clone - Setup & Start Script
# ====================================

set -e

echo "=========================================="
echo "  MYNTRA CLONE - MICROSERVICES SETUP"
echo "=========================================="

BASE_DIR="$(cd "$(dirname "$0")" && pwd)"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo -e "${CYAN}[1/6] Installing API Gateway dependencies...${NC}"
cd "$BASE_DIR/api-gateway" && npm install

echo ""
echo -e "${CYAN}[2/6] Installing Auth Service dependencies...${NC}"
cd "$BASE_DIR/auth-service" && npm install

echo ""
echo -e "${CYAN}[3/6] Installing Product Service dependencies...${NC}"
cd "$BASE_DIR/product-service" && npm install

echo ""
echo -e "${CYAN}[4/6] Installing Cart Service dependencies...${NC}"
cd "$BASE_DIR/cart-service" && npm install

echo ""
echo -e "${CYAN}[5/6] Installing Order Service dependencies...${NC}"
cd "$BASE_DIR/order-service" && npm install

echo ""
echo -e "${CYAN}[6/6] Installing Frontend dependencies...${NC}"
cd "$BASE_DIR/frontend" && npm install

echo ""
echo -e "${GREEN}All dependencies installed!${NC}"

echo ""
echo -e "${YELLOW}Seeding database with demo data...${NC}"
cd "$BASE_DIR/scripts" && npm install
node seed-users.js
cd "$BASE_DIR/product-service" && node src/seed.js

echo ""
echo -e "${GREEN}=========================================="
echo "  SETUP COMPLETE!"
echo "==========================================${NC}"
echo ""
echo "To start all services, run: ./start.sh"
echo ""
echo "Demo accounts:"
echo "  Admin: admin@myntra.com / admin123"
echo "  User:  user@myntra.com / user123"
echo ""
