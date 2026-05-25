#!/usr/bin/env bash
# ============================================================
# Trend World — Complete Setup & Deploy Script
# Usage:
#   chmod +x setup.sh
#   ./setup.sh dev      # start local dev servers
#   ./setup.sh docker   # build & run with Docker
#   ./setup.sh build    # build frontend for production
# ============================================================

set -e
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'

info()    { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }
error()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

COMMAND=${1:-help}
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ─── Check prerequisites ────────────────────────────────────────────────────
check_deps() {
  command -v python3 >/dev/null 2>&1 || error "Python 3.11+ required"
  command -v node   >/dev/null 2>&1 || error "Node.js 20+ required"
  command -v npm    >/dev/null 2>&1 || error "npm required"
  info "Prerequisites: OK"
}

# ─── Setup .env ─────────────────────────────────────────────────────────────
setup_env() {
  if [ ! -f "$PROJECT_ROOT/.env" ]; then
    cp "$PROJECT_ROOT/.env.example" "$PROJECT_ROOT/.env"
    warn ".env created from .env.example — edit it before deploying to production!"
  fi

  if [ ! -f "$PROJECT_ROOT/backend/.env" ]; then
    cp "$PROJECT_ROOT/backend/.env.example" "$PROJECT_ROOT/backend/.env"
    warn "backend/.env created"
  fi

  if [ ! -f "$PROJECT_ROOT/frontend/.env" ]; then
    echo "VITE_API_URL=/api" > "$PROJECT_ROOT/frontend/.env"
    info "frontend/.env created"
  fi
}

# ─── Backend setup ──────────────────────────────────────────────────────────
setup_backend() {
  info "Setting up Python backend..."
  cd "$PROJECT_ROOT/backend"

  if [ ! -d "venv" ]; then
    python3 -m venv venv
    info "Virtual environment created"
  fi

  source venv/bin/activate
  pip install --upgrade pip -q
  pip install -r requirements.txt -q
  info "Backend dependencies installed"
}

# ─── Frontend setup ─────────────────────────────────────────────────────────
setup_frontend() {
  info "Setting up React frontend..."
  cd "$PROJECT_ROOT/frontend"
  npm install --silent
  info "Frontend dependencies installed"
}

# ─── Dev mode ───────────────────────────────────────────────────────────────
dev() {
  check_deps
  setup_env
  setup_backend
  setup_frontend

  info "Starting development servers..."

  # Start backend
  cd "$PROJECT_ROOT/backend"
  source venv/bin/activate
  export FLASK_ENV=development
  export FLASK_DEBUG=1
  python main.py &
  BACKEND_PID=$!
  info "Backend started (PID $BACKEND_PID) → http://localhost:5000"

  # Start frontend
  cd "$PROJECT_ROOT/frontend"
  npm run dev &
  FRONTEND_PID=$!
  info "Frontend started (PID $FRONTEND_PID) → http://localhost:5173"

  echo ""
  echo -e "${GREEN}================================================${NC}"
  echo -e "${GREEN}  Trend World is running!${NC}"
  echo -e "${GREEN}  Frontend: http://localhost:5173${NC}"
  echo -e "${GREEN}  Admin:    http://localhost:5173/admin/login${NC}"
  echo -e "${GREEN}  API:      http://localhost:5000/api${NC}"
  echo -e "${GREEN}  Login:    admin@trendworld.com / Admin@123456${NC}"
  echo -e "${GREEN}================================================${NC}"

  # Wait and cleanup on Ctrl+C
  trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM
  wait
}

# ─── Docker mode ────────────────────────────────────────────────────────────
docker_run() {
  command -v docker >/dev/null 2>&1 || error "Docker required"
  command -v docker-compose >/dev/null 2>&1 || error "docker-compose required"

  setup_env
  cd "$PROJECT_ROOT"

  info "Building and starting Docker containers..."
  docker-compose up --build -d

  echo ""
  echo -e "${GREEN}================================================${NC}"
  echo -e "${GREEN}  Trend World running in Docker!${NC}"
  echo -e "${GREEN}  Website: http://localhost${NC}"
  echo -e "${GREEN}  Admin:   http://localhost/admin/login${NC}"
  echo -e "${GREEN}  API:     http://localhost:5000/api${NC}"
  echo -e "${GREEN}================================================${NC}"
  echo ""
  info "View logs: docker-compose logs -f"
  info "Stop:      docker-compose down"
}

# ─── Build for production ────────────────────────────────────────────────────
build() {
  setup_env
  setup_frontend

  cd "$PROJECT_ROOT/frontend"
  info "Building frontend for production..."
  npm run build
  info "Build complete → frontend/dist/"
}

# ─── Help ────────────────────────────────────────────────────────────────────
help() {
  echo ""
  echo "  Trend World Setup Script"
  echo ""
  echo "  Usage: ./setup.sh [command]"
  echo ""
  echo "  Commands:"
  echo "    dev      Start local development servers"
  echo "    docker   Build and run with Docker Compose"
  echo "    build    Build frontend for production"
  echo "    help     Show this help"
  echo ""
}

case "$COMMAND" in
  dev)    dev ;;
  docker) docker_run ;;
  build)  build ;;
  help|*) help ;;
esac
