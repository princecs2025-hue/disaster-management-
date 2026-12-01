/**
 * DisasterGuard / TripSafe — Complete Offline & Localhost Backend Server
 * Designed for Android Phones (Termux / Node.js) and Disaster Command Hubs.
 * 
 * Features:
 * - Full SQLite database with JSON fallback
 * - Real-time Server-Sent Events (SSE) live telemetry stream
 * - Complete CRUD APIs: Auth, SOS Alerts, Shelters, Inventory, Hazard Zones, Medical Vault
 * - Offline batch auto-sync endpoint
 * - Serves complete frontend web app on http://localhost:3000
 * - Automatic local Wi-Fi / Hotspot IP discovery for multi-device rescue teams
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.resolve(__dirname, '..');

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
  if (req.url.startsWith('/api')) {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  }
  next();
});

// ============================================
// REAL-TIME SERVER-SENT EVENTS (SSE) BROADCAST
// ============================================
const sseClients = new Set();

function broadcastEvent(eventType, payload) {
  const message = `event: ${eventType}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch (err) {
      sseClients.delete(client);
    }
  }
}

app.get('/api/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', time: new Date().toISOString() })}\n\n`);
  sseClients.add(res);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

// Periodic SSE Keepalive to maintain persistent connection
setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': keepalive\n\n');
    } catch (err) {
      sseClients.delete(client);
    }
  }
}, 20000);

// ============================================
// NETWORK & SYSTEM HEALTH DIAGNOSTICS
// ============================================
function getLocalNetworkAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push({ interface: name, address: net.address });
      }
    }
  }
  return addresses;
}

app.get('/api/health', async (req, res) => {
  const stats = await db.getSystemStats();
  res.json({
    status: 'ONLINE',
    uptime: Math.floor(process.uptime()),
    platform: process.platform,
    databaseDriver: stats.driver,
    connectedSseClients: sseClients.size,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/network-info', (req, res) => {
  const addresses = getLocalNetworkAddresses();
  res.json({
    port: PORT,
    permanentDirectApk: 'https://files.catbox.moe/vyol0b.apk',
    localhostUrl: `http://localhost:${PORT}`,
    loopbackUrl: `http://127.0.0.1:${PORT}`,
    directApkLocalhost: `http://localhost:${PORT}/tripsafe.apk`,
    networkUrls: addresses.map(a => `http://${a.address}:${PORT}`),
    directApkNetworkUrls: addresses.map(a => `http://${a.address}:${PORT}/tripsafe.apk`),
    addresses
  });
});

// ============================================
// AUTH & LOGIN LOGS
// ============================================
app.post('/api/login', async (req, res) => {
  try {
    const { username, role, phone, device, status } = req.body;
    if (!username || !role) {
      return res.status(400).json({ error: 'Username and role are required.' });
    }

    const record = await db.addLogin({
      username,
      role,
      phone: phone || 'Not specified',
      device: device || (req.headers['user-agent'] ? req.headers['user-agent'].substring(0, 50) : 'Android Device'),
      status: status || (username === 'Emergency User' ? 'BYPASS_LOGIN' : 'AUTHENTICATED')
    });

    broadcastEvent('USER_LOGIN', record);
    res.json({ success: true, message: 'Login recorded successfully', login: record });
  } catch (err) {
    console.error('Error in /api/login:', err);
    res.status(500).json({ error: 'Failed to record login.' });
  }
});

app.get('/api/logins', async (req, res) => {
  try {
    const logins = await db.getLogins();
    res.json(logins);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch logins.' });
  }
});

app.delete('/api/logins', async (req, res) => {
  try {
    await db.clearLogins();
    res.json({ success: true, message: 'All database login records cleared.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear logins.' });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const stats = await db.getSystemStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

// ============================================
// SOS DISTRESS ALERTS
// ============================================
app.get('/api/sos', async (req, res) => {
  try {
    const alerts = await db.getSosAlerts();
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch SOS alerts.' });
  }
});

app.post('/api/sos', async (req, res) => {
  try {
    const alert = await db.addSosAlert(req.body);
    broadcastEvent('NEW_SOS_ALERT', alert);
    res.status(201).json({ success: true, alert });
  } catch (err) {
    console.error('Error creating SOS alert:', err);
    res.status(500).json({ error: 'Failed to create SOS alert.' });
  }
});

const updateSosHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, statusDetail } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required.' });

    const updated = await db.updateSosStatus(id, status, statusDetail || '');
    broadcastEvent('SOS_STATUS_UPDATE', { id, status, statusDetail });
    res.json({ success: true, alert: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update SOS status.' });
  }
};

app.put('/api/sos/:id/status', updateSosHandler);
app.patch('/api/sos/:id/status', updateSosHandler);

app.delete('/api/sos/:id', async (req, res) => {
  try {
    await db.deleteSosAlert(req.params.id);
    broadcastEvent('SOS_DELETED', { id: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete alert.' });
  }
});

// ============================================
// SHELTERS & RELIEF CENTERS
// ============================================
app.get('/api/shelters', async (req, res) => {
  try {
    const shelters = await db.getShelters();
    res.json(shelters);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch shelters.' });
  }
});

app.post('/api/shelters', async (req, res) => {
  try {
    const shelter = await db.addShelter(req.body);
    broadcastEvent('SHELTER_UPDATED', shelter);
    res.status(201).json({ success: true, shelter });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add shelter.' });
  }
});

app.put('/api/shelters/:id', async (req, res) => {
  try {
    const shelter = await db.updateShelter(req.params.id, req.body);
    broadcastEvent('SHELTER_UPDATED', shelter);
    res.json({ success: true, shelter });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update shelter.' });
  }
});

app.delete('/api/shelters/:id', async (req, res) => {
  try {
    await db.deleteShelter(req.params.id);
    broadcastEvent('SHELTER_DELETED', { id: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete shelter.' });
  }
});

// ============================================
// DANGEROUS PLACES & HAZARD ZONES
// ============================================
app.get('/api/dangerous-places', async (req, res) => {
  try {
    const places = await db.getDangerousPlaces();
    res.json(places);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch hazard zones.' });
  }
});

app.post('/api/dangerous-places', async (req, res) => {
  try {
    const place = await db.addDangerousPlace(req.body);
    broadcastEvent('DANGER_ZONE_ADDED', place);
    res.status(201).json({ success: true, place });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record hazard zone.' });
  }
});

app.delete('/api/dangerous-places/:id', async (req, res) => {
  try {
    await db.deleteDangerousPlace(req.params.id);
    broadcastEvent('DANGER_ZONE_DELETED', { id: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete hazard zone.' });
  }
});

app.put('/api/dangerous-places/:id/verify', async (req, res) => {
  try {
    const verifiedPlace = await db.verifyDangerousPlace(req.params.id);
    broadcastEvent('DANGER_ZONE_VERIFIED', { id: req.params.id, place: verifiedPlace });
    res.json({ success: true, place: verifiedPlace });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify hazard zone.' });
  }
});

app.patch('/api/dangerous-places/:id/verify', async (req, res) => {
  try {
    const verifiedPlace = await db.verifyDangerousPlace(req.params.id);
    broadcastEvent('DANGER_ZONE_VERIFIED', { id: req.params.id, place: verifiedPlace });
    res.json({ success: true, place: verifiedPlace });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify hazard zone.' });
  }
});

// ============================================
// RESCUE INVENTORY
// ============================================
app.get('/api/inventory', async (req, res) => {
  try {
    const items = await db.getInventory();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch inventory.' });
  }
});

app.post('/api/inventory', async (req, res) => {
  try {
    const item = await db.addInventoryItem(req.body);
    broadcastEvent('INVENTORY_UPDATED', item);
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add inventory item.' });
  }
});

app.put('/api/inventory/:id', async (req, res) => {
  try {
    const item = await db.updateInventoryItem(req.params.id, req.body);
    broadcastEvent('INVENTORY_UPDATED', item);
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update inventory item.' });
  }
});

app.delete('/api/inventory/:id', async (req, res) => {
  try {
    await db.deleteInventoryItem(req.params.id);
    broadcastEvent('INVENTORY_DELETED', { id: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete inventory item.' });
  }
});

// ============================================
// MEDICAL VAULT & RELATIVE CONTACT
// ============================================
app.get('/api/vault', async (req, res) => {
  try {
    const vault = await db.getMedicalVault();
    res.json(vault);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch medical vault.' });
  }
});

app.post('/api/vault', async (req, res) => {
  try {
    const updated = await db.saveMedicalVault(req.body);
    res.json({ success: true, vault: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save medical vault.' });
  }
});

app.get('/api/relative-contact', async (req, res) => {
  try {
    const contact = await db.getRelativeContact();
    res.json(contact);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch relative contact.' });
  }
});

app.post('/api/relative-contact', async (req, res) => {
  try {
    const contact = await db.saveRelativeContact(req.body);
    res.json({ success: true, contact });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save relative contact.' });
  }
});

// ============================================
// OFFLINE BATCH SYNC ENDPOINT
// ============================================
app.post('/api/sync', async (req, res) => {
  try {
    const { queue = [] } = req.body;
    const results = [];

    for (const item of queue) {
      if (item.action === 'CREATE_SOS') {
        const saved = await db.addSosAlert(item.payload);
        broadcastEvent('NEW_SOS_ALERT', saved);
        results.push({ action: item.action, success: true, id: saved.id });
      } else if (item.action === 'UPDATE_SOS_STATUS') {
        const updated = await db.updateSosStatus(item.payload.id, item.payload.status, item.payload.statusDetail);
        broadcastEvent('SOS_STATUS_UPDATE', item.payload);
        results.push({ action: item.action, success: true, id: item.payload.id });
      } else if (item.action === 'MARK_DANGEROUS_PLACE') {
        const saved = await db.addDangerousPlace(item.payload);
        broadcastEvent('DANGER_ZONE_ADDED', saved);
        results.push({ action: item.action, success: true, id: saved.id });
      }
    }

    // Return fresh consolidated dataset to client
    const [sosAlerts, shelters, dangerousPlaces, inventory] = await Promise.all([
      db.getSosAlerts(),
      db.getShelters(),
      db.getDangerousPlaces(),
      db.getInventory()
    ]);

    res.json({
      success: true,
      processedCount: results.length,
      results,
      syncedData: {
        sosAlerts,
        shelters,
        dangerousPlaces,
        inventory
      }
    });
  } catch (err) {
    console.error('Error during batch sync:', err);
    res.status(500).json({ error: 'Batch sync failed.' });
  }
});

// ============================================
// STATIC FILE SERVING (Frontend for Android / Web)
// ============================================
// Enable Service-Worker-Allowed header so sw.js works from any route
app.use((req, res, next) => {
  res.setHeader('Service-Worker-Allowed', '/');
  next();
});

// Dedicated Direct APK Download route with attachment headers
app.all(['/tripsafe.apk', '/download.apk', '/download/apk', '/api/download-apk', '/direct-download'], (req, res) => {
  const apkPath = path.join(FRONTEND_DIR, 'tripsafe.apk');
  if (fs.existsSync(apkPath)) {
    const stat = fs.statSync(apkPath);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename="tripsafe.apk"',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*'
    });
    if (req.method === 'HEAD') {
      return res.end();
    }
    fs.createReadStream(apkPath).pipe(res);
  } else {
    res.status(404).send('APK file not found on server.');
  }
});

// Serve root static files (index.html, manifest.json, sw.js, js/, css/, img/)
app.use(express.static(FRONTEND_DIR));

// Fallback to index.html for SPA routes (Express 5 compatible)
app.use((req, res, next) => {
  if (req.url.startsWith('/api')) return next();
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// ============================================
// SERVER INITIALIZATION
// ============================================
async function startServer() {
  await db.init();

  app.listen(PORT, '0.0.0.0', () => {
    const addresses = getLocalNetworkAddresses();
    console.log('====================================================');
    console.log('🚀 TRIPSAFE / DISASTERGUARD BACKEND SERVER ACTIVE');
    console.log('====================================================');
    console.log(`📱 Android Localhost URL:  http://localhost:${PORT}`);
    console.log(`📱 Loopback IP URL:        http://127.0.0.1:${PORT}`);
    addresses.forEach(a => {
      console.log(`🌐 Local Wi-Fi / Hotspot:   http://${a.address}:${PORT} (${a.interface})`);
    });
    console.log(`📂 Frontend Static Root:   ${FRONTEND_DIR}`);
    console.log(`💾 Database Storage:       ${db.driver.toUpperCase()}`);
    console.log('====================================================');
  });
}

startServer().catch(err => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});
