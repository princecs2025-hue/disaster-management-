@echo off
title TripSafe & DisasterGuard Backend Server
echo ========================================================
echo Starting TripSafe / DisasterGuard Backend Server
echo Port: 3000
echo ========================================================
cd /d "%~dp0\backend"
node server.js
pause
