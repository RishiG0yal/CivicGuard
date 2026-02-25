#!/bin/bash

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Kill any existing servers
pkill -f "uvicorn app.main:app" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 1

echo "Setting up backend..."
cd "$SCRIPT_DIR/backend"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt > /dev/null 2>&1

# Run migrations and seed data
alembic upgrade head > /dev/null 2>&1
python seed_data.py > /dev/null 2>&1

echo "Setting up frontend..."
cd "$SCRIPT_DIR/frontend"

# Install frontend dependencies
npm install > /dev/null 2>&1

echo "Starting servers..."

# Start backend
cd "$SCRIPT_DIR/backend"
source venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 --log-level error > /dev/null 2>&1 &
BACKEND_PID=$!

sleep 3

# Start frontend
cd "$SCRIPT_DIR/frontend"
npm run dev > /dev/null 2>&1 &
FRONTEND_PID=$!

sleep 3

echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Demo Accounts:"
echo "  Super Admin: superadmin@civic.com / super123"
echo "  Admin: admin@civic.com / admin123"
echo "  Senior Mediator: senior@civic.com / senior123"
echo "  Mediator: mediator@civic.com / mediator123"
echo "  Citizen: citizen@civic.com / citizen123"
echo ""

# Cleanup function
cleanup() {
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    pkill -f "uvicorn app.main:app" 2>/dev/null
    pkill -f "next dev" 2>/dev/null
    exit 0
}

trap cleanup INT TERM

# Keep script running
wait
