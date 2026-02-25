@echo off

REM Kill any existing servers
taskkill /F /IM python.exe /FI "WINDOWTITLE eq *uvicorn*" >nul 2>&1
taskkill /F /IM node.exe /FI "WINDOWTITLE eq *next*" >nul 2>&1

echo Setting up backend...
cd /d %~dp0backend

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    python -m venv venv
)

REM Activate virtual environment and install dependencies
call venv\Scripts\activate
pip install -r requirements.txt >nul 2>&1

REM Run migrations and seed data
alembic upgrade head >nul 2>&1
python seed_data.py >nul 2>&1

echo Setting up frontend...
cd /d %~dp0frontend

REM Install frontend dependencies
call npm install >nul 2>&1

echo Starting servers...

start "CivicGuard Backend" cmd /k "cd /d %~dp0backend && call venv\Scripts\activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 --log-level error"

timeout /t 5 /nobreak >nul

start "CivicGuard Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo Demo Accounts:
echo   Super Admin: superadmin@civic.com / super123
echo   Admin: admin@civic.com / admin123
echo   Senior Mediator: senior@civic.com / senior123
echo   Mediator: mediator@civic.com / mediator123
echo   Citizen: citizen@civic.com / citizen123
echo.
pause
