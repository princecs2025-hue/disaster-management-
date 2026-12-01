# 📱 TripSafe / DisasterGuard — Android Localhost Backend Guide

This guide explains how to run the complete, offline-capable TripSafe backend server directly on your **Android phone's localhost** (via Termux) or across devices in an emergency zone without an internet connection.

---

## ⚡ Quick Architecture Overview

- **Server**: Node.js + Express (running on port `3000`)
- **Database**: SQLite3 (`database.sqlite`) with automatic pure JSON fallback
- **Real-Time Engine**: Server-Sent Events (SSE) telemetry stream on `/api/events`
- **Frontend**: Served directly at `http://localhost:3000` (zero separate web server required)
- **Offline Sync**: Auto-queuing and batch syncing via `/api/sync`

---

## 🚀 Option 1: Run Directly on Android Phone (Using Termux)

### Step 1: Install Termux
Install **Termux** from [F-Droid](https://f-droid.org/en/packages/com.termux/) (recommended) or GitHub. *(Avoid Google Play Store version as it is outdated).*

### Step 2: Grant Storage & Install Node.js
Open Termux on your phone and run:
```bash
termux-setup-storage
pkg update -y
pkg install -y nodejs-lts git
```

### Step 3: Copy or Clone the Project
If your project is in phone storage (e.g. `Download` folder):
```bash
cd ~/storage/shared/Download/disaster-management/backend
```
*(Or transfer the folder into Termux)*

### Step 4: Run the One-Click Setup Script
```bash
chmod +x termux_setup.sh
./termux_setup.sh
```

Or start manually:
```bash
npm install
node server.js
```

### Step 5: Open in Phone Browser
Open Google Chrome, Brave, or Samsung Internet on your phone:
👉 **`http://localhost:3000`** (or **`http://127.0.0.1:3000`**)

The entire app is loaded locally and connected to the on-device SQLite database!

---

## 🌐 Option 2: Emergency Field Hotspot (Multi-Phone Team Sync)

In a disaster scenario where cellular towers are down:

1. **Turn on Personal Hotspot / Wi-Fi** on the Host phone.
2. Have your rescue teammates connect their phones to that hotspot.
3. Start the backend on the host phone:
   ```bash
   node server.js
   ```
4. Look at the server terminal output:
   ```
   📱 Android Localhost URL:  http://localhost:3000
   🌐 Local Wi-Fi / Hotspot:   http://192.168.43.1:3000 (wlan0)
   ```
5. Teammates open **`http://192.168.43.1:3000`** in their browsers.
6. Whenever any citizen or worker triggers an SOS, all connected phones receive an instant live distress alert via Server-Sent Events!

---

## 💻 Option 3: Run on PC & Test from Phone

If running on your laptop/PC on the same local network:
1. In the `backend` directory:
   ```cmd
   npm start
   ```
2. On your phone, open:
   `http://<YOUR_PC_IP>:3000` (e.g. `http://10.115.3.242:3000`)

---

## 🛠️ Complete Backend API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/` | `GET` | Serves complete TripSafe frontend |
| `/api/health` | `GET` | Server status, database driver, uptime |
| `/api/network-info` | `GET` | Auto-detects local hotspot / Wi-Fi IPs |
| `/api/events` | `GET` | Live SSE telemetry stream for instant SOS updates |
| `/api/login` | `POST` | Record user login / emergency bypass |
| `/api/logins` | `GET`, `DELETE` | View or clear database login audit logs |
| `/api/stats` | `GET` | Database statistics (logins, SOS, shelters, inventory) |
| `/api/sos` | `GET`, `POST` | List all SOS distress signals or broadcast new alert |
| `/api/sos/:id/status` | `PUT`, `PATCH` | Update status (`PENDING` ➔ `EN_ROUTE` ➔ `RESOLVED`) |
| `/api/sos/:id` | `DELETE` | Remove or resolve distress signal |
| `/api/shelters` | `GET`, `POST` | List and register relief shelters |
| `/api/shelters/:id` | `PUT`, `DELETE` | Update capacity / occupancy or remove shelter |
| `/api/dangerous-places` | `GET`, `POST` | Active hazard zones & avalanche/flood alerts |
| `/api/dangerous-places/:id` | `DELETE` | Resolve hazard zone |
| `/api/inventory` | `GET`, `POST` | Rescue equipment and rations stock tracking |
| `/api/inventory/:id` | `PUT`, `DELETE` | Adjust stock counts and low-threshold alerts |
| `/api/vault` | `GET`, `POST` | Offline medical life vault persistence |
| `/api/relative-contact` | `GET`, `POST` | Emergency family contact info |
| `/api/sync` | `POST` | Offline batch queue sync when phone reconnects |
