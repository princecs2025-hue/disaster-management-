#!/data/data/com.termux/files/usr/bin/bash
# ==============================================================================
# TripSafe / DisasterGuard — Android Termux Setup Script
# Run this script directly inside Termux on your Android phone!
# ==============================================================================

echo "=========================================="
echo "  TripSafe Android Localhost Backend Setup"
echo "=========================================="

echo "[1/4] Updating Termux packages..."
pkg update -y && pkg upgrade -y

echo "[2/4] Installing Node.js LTS and Git..."
pkg install -y nodejs-lts git

echo "[3/4] Installing backend dependencies..."
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Install dependencies (Express, CORS, SQLite3)
npm install --no-audit

echo "[4/4] Starting TripSafe Localhost Backend Server..."
echo "--------------------------------------------------"
echo "After server starts, open your phone browser at:"
echo "👉 http://localhost:3000"
echo "--------------------------------------------------"

node server.js
