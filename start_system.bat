@echo off
title Medical Management System - Starting Up...

echo ###########################################################
echo #                                                         #
echo #   🏥 Medical Management System Startup Script           #
echo #   Michu Tech Solutions                                  #
echo #                                                         #
echo ###########################################################
echo.

:: 1. Restart SQL Server Service
:: Adjust service name if necessary (e.g., MSSQL$SQLEXPRESS)
echo [1/3] Restarting SQL Server Service...
net stop MSSQLSERVER /y
net start MSSQLSERVER
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Could not restart MSSQLSERVER. Ensure you are running as Administrator.
) else (
    echo [OK] SQL Server restarted successfully.
)
echo.

:: 2. Start Backend Executable
echo [2/3] Starting Backend Server...
start "" "mms-backend.exe"
:: Wait for server to initialize
timeout /t 5 /nobreak > nul
echo [OK] Backend started.
echo.

:: 3. Open Browser
echo [3/3] Opening Dashboard...
:: Use the local IP if known, otherwise localhost
start http://localhost:5000
echo [OK] Browser opened.
echo.

echo System is now running! 
echo Keep this window open if you want to see logs (or minimize it).
pause
