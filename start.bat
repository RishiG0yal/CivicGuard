@echo off

REM Kill any existing servers
taskkill /F /IM python.exe /FI "WINDOWTITLE eq *uvicorn*" >nul 2>&1
taskkill /F /IM node.exe /FI "WINDOWTITLE eq *next*" >nul 2>&1

start "CivicGuard Backend" cmd /k "cd /d %~dp0backend && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 --log-level error"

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
