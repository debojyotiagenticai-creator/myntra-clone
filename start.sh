#!/bin/bash

# Myntra Clone - Start All Services
# ===================================

BASE_DIR="$(cd "$(dirname "$0")" && pwd)"

GREEN='\033[0;32m'
CYAN='\033[0;36m'
NC='\033[0m'

echo "=========================================="
echo "  STARTING MYNTRA CLONE SERVICES"
echo "=========================================="

# Function to cleanup on exit
cleanup() {
  echo ""
  echo "Stopping all services..."
  kill $(jobs -p) 2>/dev/null
  exit 0
}

trap cleanup SIGINT SIGTERM

echo ""
echo -e "${CYAN}Starting Auth Service (port 3001)...${NC}"
cd "$BASE_DIR/auth-service" && npm run dev &

echo -e "${CYAN}Starting Product Service (port 3002)...${NC}"
cd "$BASE_DIR/product-service" && npm run dev &

echo -e "${CYAN}Starting Cart Service (port 3003)...${NC}"
cd "$BASE_DIR/cart-service" && npm run dev &

echo -e "${CYAN}Starting Order Service (port 3004)...${NC}"
cd "$BASE_DIR/order-service" && npm run dev &

sleep 2

echo -e "${CYAN}Starting API Gateway (port 3000)...${NC}"
cd "$BASE_DIR/api-gateway" && npm run dev &

echo -e "${CYAN}Starting Frontend (port 5173)...${NC}"
cd "$BASE_DIR/frontend" && npm run dev &

echo ""
echo -e "${GREEN}=========================================="
echo "  ALL SERVICES STARTED!"
echo "==========================================${NC}"
echo ""
echo "  Frontend:        http://localhost:5173"
echo "  API Gateway:     http://localhost:3000"
echo "  Auth Service:    http://localhost:3001"
echo "  Product Service: http://localhost:3002"
echo "  Cart Service:    http://localhost:3003"
echo "  Order Service:   http://localhost:3004"
echo ""
echo "  Demo accounts:"
echo "  Admin: admin@myntra.com / admin123"
echo "  User:  user@myntra.com / user123"
echo ""
echo "  Press Ctrl+C to stop all services"
echo ""

wait
