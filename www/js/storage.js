/**
 * DisasterGuard Storage Module
 * Manages LocalStorage, initial mock dataset seeding, state persistence,
 * persistent SQL DB logins, and live dangerous disaster zones.
 */

const StorageManager = {
  KEYS: {
    USER_PROFILE: 'dg_user_profile',
    SOS_ALERTS: 'dg_sos_alerts',
    OFFLINE_QUEUE: 'dg_offline_queue',
    RESCUE_INVENTORY: 'dg_inventory',
    SHELTERS: 'dg_shelters',
    CHECKLIST_STATE: 'dg_checklist_state',
    RESEARCH_LOGS: 'dg_research_logs',
    DB_LOGINS: 'dg_db_logins',
    DANGEROUS_PLACES: 'dg_dangerous_places',
    RELATIVE_CONTACT: 'dg_relative_contact',
    USER_PHONE: 'dg_user_phone'
  },

  init() {
    this.seedInitialData();
  },

  // Seed default data if LocalStorage is empty
  seedInitialData() {
    if (!localStorage.getItem(this.KEYS.RESCUE_INVENTORY)) {
      const initialInventory = [
        { id: 'inv-1', name: 'Stretchers & Spinal Boards', category: 'Medical', count: 45, unit: 'units', status: 'In Stock', minThreshold: 10 },
        { id: 'inv-2', name: 'Satellite Phones (Iridium)', category: 'Comms', count: 12, unit: 'units', status: 'In Stock', minThreshold: 5 },
        { id: 'inv-3', name: 'Medical Oxygen Cylinders', category: 'Medical', count: 8, unit: 'tanks', status: 'Low Stock', minThreshold: 15 },
        { id: 'inv-4', name: 'Inflatable Rescue Rafts', category: 'Water', count: 18, unit: 'boats', status: 'In Stock', minThreshold: 5 },
        { id: 'inv-5', name: 'Emergency Ration Packs (3-Day)', category: 'Food', count: 350, unit: 'kits', status: 'In Stock', minThreshold: 100 },
        { id: 'inv-6', name: 'Thermal Mylar Blankets', category: 'Shelter', count: 500, unit: 'units', status: 'In Stock', minThreshold: 150 },
        { id: 'inv-7', name: 'Portable Diesel Generators (5kW)', category: 'Power', count: 6, unit: 'generators', status: 'In Stock', minThreshold: 3 },
        { id: 'inv-8', name: 'Trauma & Burn First Aid Units', category: 'Medical', count: 4, unit: 'kits', status: 'Low Stock', minThreshold: 10 }
      ];
      localStorage.setItem(this.KEYS.RESCUE_INVENTORY, JSON.stringify(initialInventory));
    }

    if (!localStorage.getItem(this.KEYS.SHELTERS)) {
      const initialShelters = [
        { id: 'sh-1', name: 'Central Sports Complex Relief Hub', lat: 28.6139, lng: 77.2090, capacity: 500, occupied: 340, status: 'Open', foodAvailable: true, medicalActive: true, generatorPower: true, address: 'Sector 4, Central District' },
        { id: 'sh-2', name: 'St. Mary High School Shelter', lat: 28.6250, lng: 77.2180, capacity: 250, occupied: 250, status: 'Full', foodAvailable: true, medicalActive: false, generatorPower: true, address: 'North Avenue' },
        { id: 'sh-3', name: 'Metro Stadium Medical Camp', lat: 28.6010, lng: 77.1950, capacity: 800, occupied: 410, status: 'Open', foodAvailable: true, medicalActive: true, generatorPower: true, address: 'Gate 2, South Highway' }
      ];
      localStorage.setItem(this.KEYS.SHELTERS, JSON.stringify(initialShelters));
    }

    if (!localStorage.getItem(this.KEYS.SOS_ALERTS)) {
      const initialSOS = [
        { id: 'sos-101', name: 'Priya Sharma', phone: '+91 9876543210', category: 'Medical Emergency', severity: 'CRITICAL', people: 2, lat: 28.6180, lng: 77.2020, notes: 'Fractured leg, stranded near flooded alley.', status: 'PENDING', timestamp: new Date(Date.now() - 15 * 60000).toISOString() },
        { id: 'sos-102', name: 'Rahul Verma', phone: '+91 9123456780', category: 'Trapped under Debris', severity: 'HIGH', people: 4, lat: 28.6090, lng: 77.2150, notes: 'Basement wall collapsed, water rising.', status: 'EN_ROUTE', statusDetail: 'Team Alpha Dispatched', timestamp: new Date(Date.now() - 45 * 60000).toISOString() }
      ];
      localStorage.setItem(this.KEYS.SOS_ALERTS, JSON.stringify(initialSOS));
    }

    // Seed Persistent Database Login Records
    if (!localStorage.getItem(this.KEYS.DB_LOGINS)) {
      const initialLogins = [
        { id: 101, username: 'Alex Traveler', role: 'CITIZEN', phone: '+91 9811023456', login_time: new Date(Date.now() - 120 * 60000).toISOString(), status: 'SUCCESS', device: 'Android Phone (Active)' },
        { id: 102, username: 'Commander Vikram (Rescue #1)', role: 'RESCUE', phone: '+91 9876500001', login_time: new Date(Date.now() - 60 * 60000).toISOString(), status: 'SUCCESS', device: 'Incident Command Tablet' },
        { id: 103, username: 'Emergency User', role: 'CITIZEN', phone: 'Not Provided', login_time: new Date(Date.now() - 10 * 60000).toISOString(), status: 'BYPASS_LOGIN', device: 'Emergency Quick Access' }
      ];
      localStorage.setItem(this.KEYS.DB_LOGINS, JSON.stringify(initialLogins));
    }

    // Seed Live Dangerous Places & Disaster Zones (Kashmir high alert example)
    if (!localStorage.getItem(this.KEYS.DANGEROUS_PLACES)) {
      const initialDangerousPlaces = [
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
      ];
      localStorage.setItem(this.KEYS.DANGEROUS_PLACES, JSON.stringify(initialDangerousPlaces));
    }

    // Seed Default Relative Emergency Contact
    if (!localStorage.getItem(this.KEYS.RELATIVE_CONTACT)) {
      const defaultContact = {
        name: 'Family Emergency Contact',
        phone: '112',
        relation: 'Primary Emergency Support'
      };
      localStorage.setItem(this.KEYS.RELATIVE_CONTACT, JSON.stringify(defaultContact));
    }

    if (!localStorage.getItem(this.KEYS.OFFLINE_QUEUE)) {
      localStorage.setItem(this.KEYS.OFFLINE_QUEUE, JSON.stringify([]));
    }
  },

  // Getters & Setters
  getItem(key, defaultVal = []) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultVal;
    } catch (e) {
      console.error('Error reading localStorage key:', key, e);
      return defaultVal;
    }
  },

  setItem(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error('Error writing localStorage key:', key, e);
    }
  },

  // --- DATABASE LOGIN RECORDS ---
  getLoginRecords() {
    return this.getItem(this.KEYS.DB_LOGINS, []);
  },

  saveLoginRecord(record) {
    const list = this.getLoginRecords();
    const newRecord = {
      id: Date.now().toString().slice(-6),
      username: record.username || 'User',
      role: record.role || 'CITIZEN',
      phone: record.phone || this.getUserPhone() || 'Not specified',
      login_time: new Date().toISOString(),
      status: record.status || 'SUCCESS',
      device: record.device || 'Android Phone / Web App'
    };
    list.unshift(newRecord);
    this.setItem(this.KEYS.DB_LOGINS, list);
    return newRecord;
  },

  clearLoginRecords() {
    this.setItem(this.KEYS.DB_LOGINS, []);
  },

  // --- LIVE DANGEROUS PLACES (Rescue Team & Citizen Hazard Alerts) ---
  getDangerousPlaces() {
    return this.getItem(this.KEYS.DANGEROUS_PLACES, []);
  },

  setDangerousPlaces(places) {
    this.setItem(this.KEYS.DANGEROUS_PLACES, Array.isArray(places) ? places : []);
  },

  saveDangerousPlace(placeObj) {
    const list = this.getDangerousPlaces();
    const id = placeObj.id || 'danger-' + Date.now().toString().slice(-6);
    const existingIndex = list.findIndex(p => p.id === id);

    const isRescue = placeObj.reportedBy && (
      placeObj.reportedBy.toLowerCase().includes('rescue') || 
      placeObj.reportedBy.toLowerCase().includes('command') || 
      placeObj.reportedBy.toLowerCase().includes('team')
    );

    const record = {
      id,
      place: placeObj.place || 'Unknown Location',
      state: placeObj.state || 'General Area',
      hazard: placeObj.hazard || 'Disaster Risk',
      severity: placeObj.severity || 'HIGH',
      lat: parseFloat(placeObj.lat) || 34.0484,
      lng: parseFloat(placeObj.lng) || 74.3805,
      reportedBy: placeObj.reportedBy || 'Citizen Report',
      reporterPhone: placeObj.reporterPhone || '',
      category: placeObj.category || 'General Hazard',
      verified: placeObj.verified !== undefined ? Boolean(placeObj.verified) : Boolean(isRescue),
      time: placeObj.time || new Date().toISOString(),
      advisory: placeObj.advisory || 'Hazard reported. Exercise extreme caution.'
    };

    if (existingIndex >= 0) {
      list[existingIndex] = { ...list[existingIndex], ...record };
    } else {
      list.unshift(record);
    }

    this.setItem(this.KEYS.DANGEROUS_PLACES, list);
    return record;
  },

  verifyDangerousPlace(placeId) {
    const list = this.getDangerousPlaces();
    const item = list.find(p => p.id === placeId);
    if (item) {
      item.verified = true;
      this.setItem(this.KEYS.DANGEROUS_PLACES, list);
    }
    return list;
  },

  deleteDangerousPlace(placeId) {
    let list = this.getDangerousPlaces();
    list = list.filter(p => p.id !== placeId);
    this.setItem(this.KEYS.DANGEROUS_PLACES, list);
    return list;
  },

  // --- RELATIVE & USER CONTACT ---
  getRelativeContact() {
    return this.getItem(this.KEYS.RELATIVE_CONTACT, { name: 'Emergency Family', phone: '112', relation: 'Family' });
  },

  saveRelativeContact(contactObj) {
    this.setItem(this.KEYS.RELATIVE_CONTACT, contactObj);
    return contactObj;
  },

  getUserPhone() {
    return localStorage.getItem(this.KEYS.USER_PHONE) || '+91 9876543210';
  },

  saveUserPhone(phoneStr) {
    localStorage.setItem(this.KEYS.USER_PHONE, phoneStr);
  },

  // --- SOS ALERTS ---
  getSosAlerts() {
    return this.getItem(this.KEYS.SOS_ALERTS, []);
  },

  saveSosAlert(alertObj) {
    const alerts = this.getSosAlerts();
    alerts.unshift(alertObj);
    this.setItem(this.KEYS.SOS_ALERTS, alerts);
    return alerts;
  },

  updateSosStatus(alertId, newStatus, detail = '') {
    const alerts = this.getSosAlerts();
    const target = alerts.find(a => a.id === alertId);
    if (target) {
      target.status = newStatus;
      if (detail) target.statusDetail = detail;
      this.setItem(this.KEYS.SOS_ALERTS, alerts);
    }
    return alerts;
  },

  getOfflineQueue() {
    return this.getItem(this.KEYS.OFFLINE_QUEUE, []);
  },

  addToOfflineQueue(actionItem) {
    const queue = this.getOfflineQueue();
    queue.push(actionItem);
    this.setItem(this.KEYS.OFFLINE_QUEUE, queue);
    return queue;
  },

  clearOfflineQueue() {
    this.setItem(this.KEYS.OFFLINE_QUEUE, []);
  },

  // --- OFFLINE EMERGENCY MEDICAL PROFILE & VAULT ---
  getMedicalProfile() {
    return this.getItem('dg_medical_profile', {
      bloodGroup: 'O+',
      allergies: 'Penicillin, Peanuts (Mild)',
      medications: 'Asthma Inhaler as needed',
      conditions: 'Mild Asthma',
      doctorName: 'Dr. S. Mehta',
      doctorPhone: '+91 9812345678',
      insurancePolicy: 'National Disaster Health #4092-A',
      emergencyNotes: 'Carries emergency inhaler in backpack side pouch.'
    });
  },

  saveMedicalProfile(profileObj) {
    this.setItem('dg_medical_profile', profileObj);
    return profileObj;
  }
};

StorageManager.init();

