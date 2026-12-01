/**
 * DisasterGuard / TripSafe Database Engine
 * Supports SQLite3 with automatic fallback to JSON store if native SQLite compilation fails.
 * Fully optimized for Android Termux, local Node.js, and offline disaster scenarios.
 */

const path = require('path');
const fs = require('fs');

const DATA_DIR = path.resolve(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const SQLITE_FILE = path.resolve(__dirname, 'database.sqlite');
const JSON_FALLBACK_FILE = path.resolve(DATA_DIR, 'disaster_data.json');

// Initial seed data
const SEED_DATA = {
  shelters: [
    { id: 'sh-1', name: 'Central Sports Complex Relief Hub', lat: 28.6139, lng: 77.2090, capacity: 500, occupied: 340, status: 'Open', foodAvailable: 1, medicalActive: 1, generatorPower: 1, address: 'Sector 4, Central District' },
    { id: 'sh-2', name: 'St. Mary High School Shelter', lat: 28.6250, lng: 77.2180, capacity: 250, occupied: 250, status: 'Full', foodAvailable: 1, medicalActive: 0, generatorPower: 1, address: 'North Avenue' },
    { id: 'sh-3', name: 'Metro Stadium Medical Camp', lat: 28.6010, lng: 77.1950, capacity: 800, occupied: 410, status: 'Open', foodAvailable: 1, medicalActive: 1, generatorPower: 1, address: 'Gate 2, South Highway' }
  ],
  inventory: [
    { id: 'inv-1', name: 'Stretchers & Spinal Boards', category: 'Medical', count: 45, unit: 'units', status: 'In Stock', minThreshold: 10 },
    { id: 'inv-2', name: 'Satellite Phones (Iridium)', category: 'Comms', count: 12, unit: 'units', status: 'In Stock', minThreshold: 5 },
    { id: 'inv-3', name: 'Medical Oxygen Cylinders', category: 'Medical', count: 8, unit: 'tanks', status: 'Low Stock', minThreshold: 15 },
    { id: 'inv-4', name: 'Inflatable Rescue Rafts', category: 'Water', count: 18, unit: 'boats', status: 'In Stock', minThreshold: 5 },
    { id: 'inv-5', name: 'Emergency Ration Packs (3-Day)', category: 'Food', count: 350, unit: 'kits', status: 'In Stock', minThreshold: 100 },
    { id: 'inv-6', name: 'Thermal Mylar Blankets', category: 'Shelter', count: 500, unit: 'units', status: 'In Stock', minThreshold: 150 },
    { id: 'inv-7', name: 'Portable Diesel Generators (5kW)', category: 'Power', count: 6, unit: 'generators', status: 'In Stock', minThreshold: 3 },
    { id: 'inv-8', name: 'Trauma & Burn First Aid Units', category: 'Medical', count: 4, unit: 'kits', status: 'Low Stock', minThreshold: 10 }
  ],
  dangerousPlaces: [
    {
      id: 'danger-kashmir-01',
      place: 'Kashmir Valley - Gulmarg & Sonamarg Pass',
      state: 'Jammu & Kashmir',
      hazard: 'Severe Avalanche Threat & Highway Blockade',
      severity: 'CRITICAL',
      lat: 34.0484,
      lng: 74.3805,
      reportedBy: 'Team Himalaya Command (Rescue #4)',
      time: new Date(Date.now() - 25 * 60000).toISOString(),
      advisory: 'Heavy snowfall triggered severe avalanche risks on Sonamarg-Gulmarg route. NH-1D traffic suspended. All citizens and tourists instructed to remain in designated heated safe shelters. Rescue helicopters on standby.'
    },
    {
      id: 'danger-manali-02',
      place: 'Kullu - Manali Beas River Basin',
      state: 'Himachal Pradesh',
      hazard: 'Flash Flood & River Overflow Alert',
      severity: 'HIGH',
      lat: 31.9579,
      lng: 77.1095,
      reportedBy: 'River Guard Rapid Response',
      time: new Date(Date.now() - 85 * 60000).toISOString(),
      advisory: 'Beas river discharge exceeds red danger threshold. Riverbanks submerged. Evacuate low-lying riverside guest houses and settlements immediately.'
    }
  ],
  sosAlerts: [
    {
      id: 'sos-101',
      name: 'Priya Sharma',
      phone: '+91 9876543210',
      category: 'Medical Emergency',
      severity: 'CRITICAL',
      people: 2,
      lat: 28.6180,
      lng: 77.2020,
      notes: 'Fractured leg, stranded near flooded alley.',
      status: 'PENDING',
      statusDetail: '',
      timestamp: new Date(Date.now() - 15 * 60000).toISOString()
    },
    {
      id: 'sos-102',
      name: 'Rahul Verma',
      phone: '+91 9123456780',
      category: 'Trapped under Debris',
      severity: 'HIGH',
      people: 4,
      lat: 28.6090,
      lng: 77.2150,
      notes: 'Basement wall collapsed, water rising.',
      status: 'EN_ROUTE',
      statusDetail: 'Team Alpha Dispatched',
      timestamp: new Date(Date.now() - 45 * 60000).toISOString()
    }
  ],
  logins: [
    {
      id: 101,
      username: 'Alex Traveler',
      role: 'CITIZEN',
      phone: '+91 9811023456',
      login_time: new Date(Date.now() - 120 * 60000).toISOString(),
      status: 'AUTHENTICATED',
      device: 'Android Phone (Active)'
    },
    {
      id: 102,
      username: 'Commander Vikram (Rescue #1)',
      role: 'RESCUE',
      phone: '+91 9876500001',
      login_time: new Date(Date.now() - 60 * 60000).toISOString(),
      status: 'AUTHENTICATED',
      device: 'Incident Command Tablet'
    }
  ],
  vault: {
    bloodGroup: 'O+',
    allergies: 'Penicillin, Peanuts (Mild)',
    medications: 'Asthma Inhaler as needed',
    conditions: 'Mild Asthma',
    doctorName: 'Dr. S. Mehta',
    doctorPhone: '+91 9812345678',
    insurancePolicy: 'National Disaster Health #4092-A',
    emergencyNotes: 'Carries emergency inhaler in backpack side pouch.'
  },
  relativeContact: {
    name: 'Family Emergency Contact',
    phone: '112',
    relation: 'Primary Emergency Support'
  }
};

class DatabaseManager {
  constructor() {
    this.driver = 'sqlite'; // 'sqlite' or 'json'
    this.db = null;
    this.jsonData = null;
  }

  async init() {
    try {
      const sqlite3 = require('sqlite3').verbose();
      await new Promise((resolve, reject) => {
        this.db = new sqlite3.Database(SQLITE_FILE, (err) => {
          if (err) return reject(err);
          console.log('[DB] SQLite3 connected at:', SQLITE_FILE);
          this.driver = 'sqlite';
          resolve();
        });
      });

      await this.initSqliteTables();
      await this.seedSqliteDefaults();
    } catch (err) {
      console.warn('[DB] SQLite3 unavailable or failed to initialize, using JSON File Store fallback:', err.message);
      this.driver = 'json';
      this.initJsonStore();
    }
  }

  // --- SQLite Schema Initialization ---
  async initSqliteTables() {
    const run = (sql) => new Promise((resolve, reject) => {
      this.db.run(sql, (err) => (err ? reject(err) : resolve()));
    });

    await run(`CREATE TABLE IF NOT EXISTS logins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT DEFAULT 'Not specified',
      device TEXT DEFAULT 'Android Phone / Web App',
      status TEXT DEFAULT 'AUTHENTICATED',
      login_time DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await run(`CREATE TABLE IF NOT EXISTS sos_alerts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      category TEXT,
      severity TEXT,
      people INTEGER DEFAULT 1,
      lat REAL,
      lng REAL,
      notes TEXT,
      status TEXT DEFAULT 'PENDING',
      status_detail TEXT DEFAULT '',
      timestamp TEXT
    )`);

    await run(`CREATE TABLE IF NOT EXISTS shelters (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      lat REAL,
      lng REAL,
      capacity INTEGER DEFAULT 100,
      occupied INTEGER DEFAULT 0,
      status TEXT DEFAULT 'Open',
      food_available INTEGER DEFAULT 1,
      medical_active INTEGER DEFAULT 1,
      generator_power INTEGER DEFAULT 1,
      address TEXT
    )`);

    await run(`CREATE TABLE IF NOT EXISTS dangerous_places (
      id TEXT PRIMARY KEY,
      place TEXT NOT NULL,
      state TEXT,
      hazard TEXT,
      severity TEXT DEFAULT 'HIGH',
      lat REAL,
      lng REAL,
      reported_by TEXT,
      time TEXT,
      advisory TEXT
    )`);

    await run(`CREATE TABLE IF NOT EXISTS inventory (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT,
      count INTEGER DEFAULT 0,
      unit TEXT DEFAULT 'units',
      status TEXT DEFAULT 'In Stock',
      min_threshold INTEGER DEFAULT 5
    )`);

    await run(`CREATE TABLE IF NOT EXISTS key_value_store (
      key TEXT PRIMARY KEY,
      value TEXT
    )`);

    // --- Schema migration: patch existing databases with missing columns ---
    await this.runMigrations();
  }

  // Safely adds missing columns to existing tables (idempotent, safe on every startup)
  async runMigrations() {
    const getColumns = (table) => new Promise((resolve, reject) => {
      this.db.all(`PRAGMA table_info(${table})`, (err, rows) => {
        if (err) return reject(err);
        resolve((rows || []).map(r => r.name));
      });
    });

    const addCol = (table, col, def) => new Promise((resolve) => {
      this.db.run(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`, (err) => {
        if (err && err.message && !err.message.includes('duplicate column name')) {
          console.warn('[DB Migration] Could not add ' + col + ' to ' + table + ': ' + err.message);
        } else if (!err) {
          console.log('[DB Migration] Added column "' + col + '" to "' + table + '"');
        }
        resolve();
      });
    });

    // logins table migrations (fix old DBs missing phone/device/status)
    const loginCols = await getColumns('logins');
    if (!loginCols.includes('phone'))  await addCol('logins', 'phone',  "TEXT DEFAULT 'Not specified'");
    if (!loginCols.includes('device')) await addCol('logins', 'device', "TEXT DEFAULT 'Android Phone / Web App'");
    if (!loginCols.includes('status')) await addCol('logins', 'status', "TEXT DEFAULT 'AUTHENTICATED'");

    // sos_alerts migrations
    const sosCols = await getColumns('sos_alerts');
    if (!sosCols.includes('status_detail')) await addCol('sos_alerts', 'status_detail', "TEXT DEFAULT ''");

    // shelters migrations
    const shelterCols = await getColumns('shelters');
    if (!shelterCols.includes('address'))         await addCol('shelters', 'address',         'TEXT');
    if (!shelterCols.includes('food_available'))  await addCol('shelters', 'food_available',  'INTEGER DEFAULT 1');
    if (!shelterCols.includes('medical_active'))  await addCol('shelters', 'medical_active',  'INTEGER DEFAULT 1');
    if (!shelterCols.includes('generator_power')) await addCol('shelters', 'generator_power', 'INTEGER DEFAULT 1');

    // dangerous_places migrations (support citizen reporting, phone, category, verification status)
    const dangerCols = await getColumns('dangerous_places');
    if (!dangerCols.includes('verified'))       await addCol('dangerous_places', 'verified',       'INTEGER DEFAULT 1');
    if (!dangerCols.includes('reporter_phone')) await addCol('dangerous_places', 'reporter_phone', "TEXT DEFAULT ''");
    if (!dangerCols.includes('category'))       await addCol('dangerous_places', 'category',       "TEXT DEFAULT 'General Hazard'");
  }

  async seedSqliteDefaults() {
    // Check and seed shelters
    const shelterCount = await this.count('shelters');
    if (shelterCount === 0) {
      for (const s of SEED_DATA.shelters) {
        await this.run(
          `INSERT INTO shelters (id, name, lat, lng, capacity, occupied, status, food_available, medical_active, generator_power, address)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [s.id, s.name, s.lat, s.lng, s.capacity, s.occupied, s.status, s.foodAvailable, s.medicalActive, s.generatorPower, s.address]
        );
      }
    }

    // Check and seed inventory
    const invCount = await this.count('inventory');
    if (invCount === 0) {
      for (const item of SEED_DATA.inventory) {
        await this.run(
          `INSERT INTO inventory (id, name, category, count, unit, status, min_threshold)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [item.id, item.name, item.category, item.count, item.unit, item.status, item.minThreshold]
        );
      }
    }

    // Check and seed dangerous places
    const dangerCount = await this.count('dangerous_places');
    if (dangerCount === 0) {
      for (const d of SEED_DATA.dangerousPlaces) {
        await this.run(
          `INSERT INTO dangerous_places (id, place, state, hazard, severity, lat, lng, reported_by, time, advisory)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [d.id, d.place, d.state, d.hazard, d.severity, d.lat, d.lng, d.reportedBy, d.time, d.advisory]
        );
      }
    }

    // Check and seed SOS alerts
    const sosCount = await this.count('sos_alerts');
    if (sosCount === 0) {
      for (const a of SEED_DATA.sosAlerts) {
        await this.run(
          `INSERT INTO sos_alerts (id, name, phone, category, severity, people, lat, lng, notes, status, status_detail, timestamp)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [a.id, a.name, a.phone, a.category, a.severity, a.people, a.lat, a.lng, a.notes, a.status, a.statusDetail, a.timestamp]
        );
      }
    }

    // Check and seed logins
    const loginCount = await this.count('logins');
    if (loginCount === 0) {
      for (const l of SEED_DATA.logins) {
        await this.run(
          `INSERT INTO logins (username, role, phone, device, status, login_time)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [l.username, l.role, l.phone, l.device, l.status, l.login_time]
        );
      }
    }

    // Key-value store seeds
    const vault = await this.getKv('medical_vault');
    if (!vault) await this.setKv('medical_vault', SEED_DATA.vault);

    const relative = await this.getKv('relative_contact');
    if (!relative) await this.setKv('relative_contact', SEED_DATA.relativeContact);
  }

  // --- JSON File Fallback Store ---
  initJsonStore() {
    if (fs.existsSync(JSON_FALLBACK_FILE)) {
      try {
        this.jsonData = JSON.parse(fs.readFileSync(JSON_FALLBACK_FILE, 'utf8'));
      } catch (e) {
        this.jsonData = SEED_DATA;
        this.saveJsonStore();
      }
    } else {
      this.jsonData = SEED_DATA;
      this.saveJsonStore();
    }
  }

  saveJsonStore() {
    try {
      fs.writeFileSync(JSON_FALLBACK_FILE, JSON.stringify(this.jsonData, null, 2), 'utf8');
    } catch (e) {
      console.error('[DB] Failed writing json store:', e.message);
    }
  }

  // --- Universal SQLite Helpers ---
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function (err) {
        if (err) return reject(err);
        resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }

  async count(table) {
    const res = await this.get(`SELECT COUNT(*) as count FROM ${table}`);
    return res ? res.count : 0;
  }

  // Key-Value KV store
  async getKv(key) {
    if (this.driver === 'sqlite') {
      const row = await this.get('SELECT value FROM key_value_store WHERE key = ?', [key]);
      return row ? JSON.parse(row.value) : null;
    } else {
      return this.jsonData[key] || null;
    }
  }

  async setKv(key, value) {
    if (this.driver === 'sqlite') {
      await this.run(
        `INSERT INTO key_value_store (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [key, JSON.stringify(value)]
      );
      return value;
    } else {
      this.jsonData[key] = value;
      this.saveJsonStore();
      return value;
    }
  }

  // ============================================
  // PUBLIC API METHODS (Logins, SOS, Shelters, etc.)
  // ============================================

  // --- LOGINS ---
  async addLogin({ username, role, phone = 'Not specified', device = 'Android Phone / Web App', status = 'AUTHENTICATED' }) {
    if (this.driver === 'sqlite') {
      const res = await this.run(
        `INSERT INTO logins (username, role, phone, device, status, login_time)
         VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))`,
        [username, role, phone, device, status]
      );
      return { id: res.lastID, username, role, phone, device, status, login_time: new Date().toISOString() };
    } else {
      const newLogin = {
        id: Date.now(),
        username,
        role,
        phone,
        device,
        status,
        login_time: new Date().toISOString()
      };
      this.jsonData.logins.unshift(newLogin);
      this.saveJsonStore();
      return newLogin;
    }
  }

  async getLogins(limit = 100) {
    if (this.driver === 'sqlite') {
      return await this.all(`SELECT * FROM logins ORDER BY login_time DESC LIMIT ?`, [limit]);
    } else {
      return this.jsonData.logins.slice(0, limit);
    }
  }

  async clearLogins() {
    if (this.driver === 'sqlite') {
      await this.run('DELETE FROM logins');
      return true;
    } else {
      this.jsonData.logins = [];
      this.saveJsonStore();
      return true;
    }
  }

  // --- SOS ALERTS ---
  async getSosAlerts() {
    if (this.driver === 'sqlite') {
      const rows = await this.all(`SELECT * FROM sos_alerts ORDER BY timestamp DESC`);
      return rows.map(r => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        category: r.category,
        severity: r.severity,
        people: r.people,
        lat: r.lat,
        lng: r.lng,
        notes: r.notes,
        status: r.status,
        statusDetail: r.status_detail,
        timestamp: r.timestamp
      }));
    } else {
      return this.jsonData.sosAlerts;
    }
  }

  async addSosAlert(alert) {
    const item = {
      id: alert.id || 'sos-' + Date.now().toString().slice(-6),
      name: alert.name || 'Anonymous Distress Signal',
      phone: alert.phone || 'Unknown',
      category: alert.category || 'General Emergency',
      severity: alert.severity || 'CRITICAL',
      people: parseInt(alert.people, 10) || 1,
      lat: parseFloat(alert.lat) || 0,
      lng: parseFloat(alert.lng) || 0,
      notes: alert.notes || '',
      status: alert.status || 'PENDING',
      statusDetail: alert.statusDetail || '',
      timestamp: alert.timestamp || new Date().toISOString()
    };

    if (this.driver === 'sqlite') {
      await this.run(
        `INSERT INTO sos_alerts (id, name, phone, category, severity, people, lat, lng, notes, status, status_detail, timestamp)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           status = excluded.status,
           status_detail = excluded.status_detail`,
        [item.id, item.name, item.phone, item.category, item.severity, item.people, item.lat, item.lng, item.notes, item.status, item.statusDetail, item.timestamp]
      );
    } else {
      const idx = this.jsonData.sosAlerts.findIndex(a => a.id === item.id);
      if (idx >= 0) {
        this.jsonData.sosAlerts[idx] = item;
      } else {
        this.jsonData.sosAlerts.unshift(item);
      }
      this.saveJsonStore();
    }
    return item;
  }

  async updateSosStatus(id, newStatus, detail = '') {
    if (this.driver === 'sqlite') {
      await this.run(
        `UPDATE sos_alerts SET status = ?, status_detail = ? WHERE id = ?`,
        [newStatus, detail, id]
      );
      const row = await this.get(`SELECT * FROM sos_alerts WHERE id = ?`, [id]);
      return row;
    } else {
      const alert = this.jsonData.sosAlerts.find(a => a.id === id);
      if (alert) {
        alert.status = newStatus;
        if (detail) alert.statusDetail = detail;
        this.saveJsonStore();
      }
      return alert;
    }
  }

  async deleteSosAlert(id) {
    if (this.driver === 'sqlite') {
      await this.run(`DELETE FROM sos_alerts WHERE id = ?`, [id]);
    } else {
      this.jsonData.sosAlerts = this.jsonData.sosAlerts.filter(a => a.id !== id);
      this.saveJsonStore();
    }
    return true;
  }

  // --- SHELTERS ---
  async getShelters() {
    if (this.driver === 'sqlite') {
      const rows = await this.all(`SELECT * FROM shelters ORDER BY id ASC`);
      return rows.map(r => ({
        id: r.id,
        name: r.name,
        lat: r.lat,
        lng: r.lng,
        capacity: r.capacity,
        occupied: r.occupied,
        status: r.status,
        foodAvailable: Boolean(r.food_available),
        medicalActive: Boolean(r.medical_active),
        generatorPower: Boolean(r.generator_power),
        address: r.address
      }));
    } else {
      return this.jsonData.shelters;
    }
  }

  async addShelter(s) {
    const item = {
      id: s.id || 'sh-' + Date.now().toString().slice(-4),
      name: s.name || 'Emergency Shelter',
      lat: parseFloat(s.lat) || 0,
      lng: parseFloat(s.lng) || 0,
      capacity: parseInt(s.capacity, 10) || 100,
      occupied: parseInt(s.occupied, 10) || 0,
      status: s.status || 'Open',
      foodAvailable: s.foodAvailable !== false ? 1 : 0,
      medicalActive: s.medicalActive !== false ? 1 : 0,
      generatorPower: s.generatorPower !== false ? 1 : 0,
      address: s.address || ''
    };

    if (this.driver === 'sqlite') {
      await this.run(
        `INSERT INTO shelters (id, name, lat, lng, capacity, occupied, status, food_available, medical_active, generator_power, address)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           capacity = excluded.capacity,
           occupied = excluded.occupied,
           status = excluded.status,
           food_available = excluded.food_available,
           medical_active = excluded.medical_active,
           generator_power = excluded.generator_power`,
        [item.id, item.name, item.lat, item.lng, item.capacity, item.occupied, item.status, item.foodAvailable, item.medicalActive, item.generatorPower, item.address]
      );
    } else {
      const idx = this.jsonData.shelters.findIndex(x => x.id === item.id);
      const formatted = { ...item, foodAvailable: Boolean(item.foodAvailable), medicalActive: Boolean(item.medicalActive), generatorPower: Boolean(item.generatorPower) };
      if (idx >= 0) this.jsonData.shelters[idx] = formatted;
      else this.jsonData.shelters.push(formatted);
      this.saveJsonStore();
    }
    return item;
  }

  async updateShelter(id, updates) {
    const current = (await this.getShelters()).find(x => x.id === id);
    if (!current) return null;
    const merged = { ...current, ...updates };
    return await this.addShelter(merged);
  }

  async deleteShelter(id) {
    if (this.driver === 'sqlite') {
      await this.run(`DELETE FROM shelters WHERE id = ?`, [id]);
    } else {
      this.jsonData.shelters = this.jsonData.shelters.filter(s => s.id !== id);
      this.saveJsonStore();
    }
    return true;
  }

  // --- DANGEROUS PLACES ---
  async getDangerousPlaces() {
    if (this.driver === 'sqlite') {
      const rows = await this.all(`SELECT * FROM dangerous_places ORDER BY time DESC`);
      return rows.map(r => ({
        id: r.id,
        place: r.place,
        state: r.state,
        hazard: r.hazard,
        severity: r.severity,
        lat: r.lat,
        lng: r.lng,
        reportedBy: r.reported_by,
        reporterPhone: r.reporter_phone || '',
        category: r.category || 'General Hazard',
        verified: r.verified !== undefined ? Boolean(r.verified) : true,
        time: r.time,
        advisory: r.advisory
      }));
    } else {
      return this.jsonData.dangerousPlaces;
    }
  }

  async addDangerousPlace(d) {
    const isRescue = d.reportedBy && (
      d.reportedBy.toLowerCase().includes('rescue') || 
      d.reportedBy.toLowerCase().includes('command') || 
      d.reportedBy.toLowerCase().includes('team')
    );
    const verifiedValue = d.verified !== undefined ? (d.verified ? 1 : 0) : (isRescue ? 1 : 0);

    const item = {
      id: d.id || 'danger-' + Date.now().toString().slice(-6),
      place: d.place || 'Unknown Zone',
      state: d.state || 'General Area',
      hazard: d.hazard || 'Disaster Alert',
      severity: d.severity || 'HIGH',
      lat: parseFloat(d.lat) || 34.0484,
      lng: parseFloat(d.lng) || 74.3805,
      reportedBy: d.reportedBy || 'Citizen Report',
      reporterPhone: d.reporterPhone || '',
      category: d.category || 'General Hazard',
      verified: Boolean(verifiedValue),
      time: d.time || new Date().toISOString(),
      advisory: d.advisory || 'Hazard reported. Exercise extreme caution.'
    };

    if (this.driver === 'sqlite') {
      await this.run(
        `INSERT INTO dangerous_places (id, place, state, hazard, severity, lat, lng, reported_by, reporter_phone, category, verified, time, advisory)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           hazard = excluded.hazard,
           severity = excluded.severity,
           advisory = excluded.advisory,
           verified = excluded.verified`,
        [item.id, item.place, item.state, item.hazard, item.severity, item.lat, item.lng, item.reportedBy, item.reporterPhone, item.category, verifiedValue, item.time, item.advisory]
      );
    } else {
      const idx = this.jsonData.dangerousPlaces.findIndex(x => x.id === item.id);
      if (idx >= 0) this.jsonData.dangerousPlaces[idx] = item;
      else this.jsonData.dangerousPlaces.unshift(item);
      this.saveJsonStore();
    }
    return item;
  }

  async verifyDangerousPlace(id) {
    if (this.driver === 'sqlite') {
      await this.run(`UPDATE dangerous_places SET verified = 1 WHERE id = ?`, [id]);
      const row = await this.get(`SELECT * FROM dangerous_places WHERE id = ?`, [id]);
      return row ? {
        id: row.id,
        place: row.place,
        state: row.state,
        hazard: row.hazard,
        severity: row.severity,
        lat: row.lat,
        lng: row.lng,
        reportedBy: row.reported_by,
        reporterPhone: row.reporter_phone || '',
        category: row.category || 'General Hazard',
        verified: true,
        time: row.time,
        advisory: row.advisory
      } : null;
    } else {
      const place = this.jsonData.dangerousPlaces.find(p => p.id === id);
      if (place) {
        place.verified = true;
        this.saveJsonStore();
      }
      return place;
    }
  }

  async deleteDangerousPlace(id) {
    if (this.driver === 'sqlite') {
      await this.run(`DELETE FROM dangerous_places WHERE id = ?`, [id]);
    } else {
      this.jsonData.dangerousPlaces = this.jsonData.dangerousPlaces.filter(d => d.id !== id);
      this.saveJsonStore();
    }
    return true;
  }

  // --- INVENTORY ---
  async getInventory() {
    if (this.driver === 'sqlite') {
      const rows = await this.all(`SELECT * FROM inventory ORDER BY name ASC`);
      return rows.map(r => ({
        id: r.id,
        name: r.name,
        category: r.category,
        count: r.count,
        unit: r.unit,
        status: r.status,
        minThreshold: r.min_threshold
      }));
    } else {
      return this.jsonData.inventory;
    }
  }

  async addInventoryItem(item) {
    const obj = {
      id: item.id || 'inv-' + Date.now().toString().slice(-4),
      name: item.name || 'Emergency Item',
      category: item.category || 'General',
      count: parseInt(item.count, 10) || 0,
      unit: item.unit || 'units',
      status: item.status || 'In Stock',
      minThreshold: parseInt(item.minThreshold || item.min_threshold, 10) || 5
    };

    if (this.driver === 'sqlite') {
      await this.run(
        `INSERT INTO inventory (id, name, category, count, unit, status, min_threshold)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           count = excluded.count,
           status = excluded.status,
           min_threshold = excluded.min_threshold`,
        [obj.id, obj.name, obj.category, obj.count, obj.unit, obj.status, obj.minThreshold]
      );
    } else {
      const idx = this.jsonData.inventory.findIndex(x => x.id === obj.id);
      if (idx >= 0) this.jsonData.inventory[idx] = obj;
      else this.jsonData.inventory.push(obj);
      this.saveJsonStore();
    }
    return obj;
  }

  async updateInventoryItem(id, updates) {
    const list = await this.getInventory();
    const existing = list.find(x => x.id === id);
    if (!existing) return null;
    const merged = { ...existing, ...updates };
    return await this.addInventoryItem(merged);
  }

  async deleteInventoryItem(id) {
    if (this.driver === 'sqlite') {
      await this.run(`DELETE FROM inventory WHERE id = ?`, [id]);
    } else {
      this.jsonData.inventory = this.jsonData.inventory.filter(i => i.id !== id);
      this.saveJsonStore();
    }
    return true;
  }

  // --- VAULT & RELATIVE CONTACT ---
  async getMedicalVault() {
    return (await this.getKv('medical_vault')) || SEED_DATA.vault;
  }

  async saveMedicalVault(vaultData) {
    return await this.setKv('medical_vault', vaultData);
  }

  async getRelativeContact() {
    return (await this.getKv('relative_contact')) || SEED_DATA.relativeContact;
  }

  async saveRelativeContact(contactData) {
    return await this.setKv('relative_contact', contactData);
  }

  // --- STATS OVERVIEW ---
  async getSystemStats() {
    const logins = await this.getLogins();
    const sos = await this.getSosAlerts();
    const shelters = await this.getShelters();
    const dangerous = await this.getDangerousPlaces();
    const inventory = await this.getInventory();

    const activeSosCount = sos.filter(s => s.status === 'PENDING' || s.status === 'EN_ROUTE').length;
    const criticalSosCount = sos.filter(s => s.severity === 'CRITICAL').length;
    const totalOccupiedShelter = shelters.reduce((acc, s) => acc + (s.occupied || 0), 0);
    const totalShelterCapacity = shelters.reduce((acc, s) => acc + (s.capacity || 0), 0);

    return {
      totalLogins: logins.length,
      recentLogins: logins.slice(0, 50),
      driver: this.driver,
      counts: {
        totalSos: sos.length,
        activeSos: activeSosCount,
        criticalSos: criticalSosCount,
        shelters: shelters.length,
        occupiedShelter: totalOccupiedShelter,
        totalShelterCapacity,
        dangerousPlaces: dangerous.length,
        inventoryItems: inventory.length
      }
    };
  }
}

const dbManager = new DatabaseManager();

module.exports = dbManager;
