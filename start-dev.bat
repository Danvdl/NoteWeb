@echo off
REM NoteWeb Development Startup Script for Windows

echo Starting NoteWeb Development Environment...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed. Please install Node.js first.
    exit /b 1
)

echo Node.js version:
node --version
echo.

REM Start backend server
echo Starting backend server...
start "NoteWeb Backend" cmd /k "cd backend && npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server
echo Starting frontend server...
start "NoteWeb Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Development servers are starting...
echo Backend: http://localhost:4000
echo Frontend: http://localhost:5173
echo.
echo Press any key to stop all servers...
pause >nul

REM Kill the servers (optional - user must close windows manually)
echo Servers are running in separate windows. Close those windows to stop them.
