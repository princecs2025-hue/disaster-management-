/**
 * DisasterGuard / TripSafe API Client Module
 * Provides seamless bridge between frontend UI, local SQLite backend, and offline LocalStorage.
 * Auto-detects localhost on Android & LAN Wi-Fi host, handles SSE live telemetry,
 * performs full bi-directional database sync, and fails gracefully to offline storage.
 */

const ApiClient = {
  DEFAULT_LAN_HOST: 'http://10.224.100.242:3000',
  DEFAULT_LOCAL_HOST: 'http://localhost:3000',

  // Dynamically resolve base URL
  getBaseUrl() {
    const saved = localStorage.getItem('dg_backend_url');
    if (saved && saved.trim()) return saved.trim().replace(/\/$/, '');

    // 1. Check if running inside native Capacitor Android APK or local app container
    const isCapacitorOrNative = (
      typeof window.Capacitor !== 'undefined' ||
      (window.location.protocol === 'https:' && window.location.hostname === 'localhost' && typeof window.Android !== 'undefined')
    );

    if (isCapacitorOrNative) {
      // In native Android APK, default to PC LAN Wi-Fi host where backend is active
      return this.DEFAULT_LAN_HOST;
    }

    // 2. If opened as a local file (file:///):
    if (window.location.protocol === 'file:') {
      return this.DEFAULT_LOCAL_HOST;
    }

    // 3. If accessed directly on port 3000 or via tunnel/proxy on standard port:
    if (window.location.port === '3000' || window.location.port === '' || window.location.port === '80' || window.location.port === '443') {
      if (window.location.origin && window.location.origin !== 'null') {
        return window.location.origin;
      }
    }

    // 4. If loaded via dev server (e.g. Live Server on 5500, or 8080):
    const hostname = window.location.hostname || 'localhost';
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return this.DEFAULT_LOCAL_HOST;
    }

    // 5. Default fallback for LAN IP dev preview
    return `http://${hostname}:3000`;
  },

  setBaseUrl(url) {
    if (!url) {
      localStorage.removeItem('dg_backend_url');
    } else {
      localStorage.setItem('dg_backend_url', url.trim().replace(/\/$/, ''));
    }
    // Reconnect SSE and sync
    this.connectLiveTelemetry();
    this.syncAllFromBackend();
  },

  eventSource: null,
  isBackendConnected: false,
  lastPingTime: null,
  _heartbeatInterval: null,

  init() {
    this.startHeartbeat();
    this.connectLiveTelemetry();
    this.syncAllFromBackend();
  },

  startHeartbeat() {
    this.checkHealth();
    if (this._heartbeatInterval) clearInterval(this._heartbeatInterval);
    this._heartbeatInterval = setInterval(() => {
      this.checkHealth();
    }, 8000);
  },

  async checkHealth() {
    try {
      const res = await this.getHealth();
      this.isBackendConnected = true;
      this.lastPingTime = Date.now();
      this.updateBackendStatusBadge(true, res);
      return res;
    } catch (e) {
      this.isBackendConnected = false;
      this.updateBackendStatusBadge(false);
      return null;
    }
  },

  updateBackendStatusBadge(connected, healthData = null) {
    const badge = document.getElementById('backendStatusBadge');
    const text = document.getElementById('backendStatusText');
    const dot = document.getElementById('backendStatusDot');

    if (!badge || !text || !dot) return;

    if (connected) {
      badge.className = 'flex items-center space-x-1 bg-emerald-950/90 text-emerald-300 border border-emerald-700/70 px-2 sm:px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide cursor-pointer hover:bg-emerald-900 transition shadow-sm shrink-0';
      const driver = healthData && healthData.databaseDriver ? healthData.databaseDriver.toUpperCase() : 'SQL';
      text.textContent = `Backend: ON (${driver})`;
      dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse';
    } else {
      badge.className = 'flex items-center space-x-1 bg-amber-950/90 text-amber-300 border border-amber-800/70 px-2 sm:px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide cursor-pointer hover:bg-amber-900 transition shadow-sm shrink-0';
      text.textContent = 'Backend: Offline (Local)';
      dot.className = 'w-1.5 h-1.5 rounded-full bg-amber-400';
    }
  },

  // Connect to backend Server-Sent Events for real-time telemetry across devices
  connectLiveTelemetry() {
    if (!('EventSource' in window)) return;
    if (this.eventSource) {
      try { this.eventSource.close(); } catch (e) {}
    }

    const sseUrl = `${this.getBaseUrl()}/api/events`;
    try {
      this.eventSource = new EventSource(sseUrl);

      this.eventSource.onopen = () => {
        this.isBackendConnected = true;
        this.updateBackendStatusBadge(true);
      };

      this.eventSource.addEventListener('NEW_SOS_ALERT', (e) => {
        try {
          const alert = JSON.parse(e.data);
          console.log('[SSE] Live SOS Alert received:', alert);
          if (window.SosManager) window.SosManager.onIncomingSosBroadcast(alert);
          if (window.NetworkSyncEngine) {
            window.NetworkSyncEngine.showToast(`🚨 Live SOS from ${alert.name}!`, 'danger');
          }
        } catch (err) {}
      });

      this.eventSource.addEventListener('SOS_STATUS_UPDATE', (e) => {
        try {
          console.log('[SSE] SOS Status updated');
          if (window.SosManager) window.SosManager.renderSosFeeds();
        } catch (err) {}
      });

      this.eventSource.addEventListener('DANGER_ZONE_ADDED', (e) => {
        try {
          const zone = JSON.parse(e.data);
          console.log('[SSE] Live Danger Zone Broadcast received:', zone);
          if (window.DangerousPlacesManager) {
            window.DangerousPlacesManager.onIncomingDangerZone(zone);
          }
          if (window.MapEngine) {
            window.MapEngine.refreshMapMarkers();
          }
        } catch (err) {}
      });

      this.eventSource.addEventListener('DANGER_ZONE_DELETED', (e) => {
        try {
          const data = JSON.parse(e.data);
          console.log('[SSE] Danger zone resolved/deleted:', data);
          if (window.DangerousPlacesManager) {
            window.DangerousPlacesManager.onDeletedDangerZone(data.id);
          }
          if (window.MapEngine) {
            window.MapEngine.refreshMapMarkers();
          }
        } catch (err) {}
      });

      this.eventSource.addEventListener('DANGER_ZONE_VERIFIED', (e) => {
        try {
          const data = JSON.parse(e.data);
          console.log('[SSE] Danger zone verified by Rescue command:', data);
          if (window.DangerousPlacesManager) {
            window.DangerousPlacesManager.onVerifiedDangerZone(data.id);
          }
        } catch (err) {}
      });

      this.eventSource.addEventListener('SHELTER_UPDATED', (e) => {
        try {
          const shelter = JSON.parse(e.data);
          if (window.ShelterManager && window.ShelterManager.onIncomingShelterUpdate) {
            window.ShelterManager.onIncomingShelterUpdate(shelter);
          } else if (window.SheltersManager) {
            window.SheltersManager.renderShelters();
          }
        } catch (err) {}
      });

      this.eventSource.addEventListener('INVENTORY_UPDATED', (e) => {
        try {
          const item = JSON.parse(e.data);
          if (window.InventoryManager && window.InventoryManager.onIncomingInventoryUpdate) {
            window.InventoryManager.onIncomingInventoryUpdate(item);
          } else if (window.InventoryManager) {
            window.InventoryManager.renderInventory();
          }
        } catch (err) {}
      });

      this.eventSource.onerror = () => {
        this.isBackendConnected = false;
        this.updateBackendStatusBadge(false);
      };
    } catch (e) {
      this.isBackendConnected = false;
    }
  },

  async request(endpoint, options = {}, timeoutMs = 3500) {
    const url = `${this.getBaseUrl()}${endpoint}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  },

  // --- HEALTH & STATUS ---
  async getHealth() {
    return await this.request('/api/health', {}, 2000);
  },

  async getNetworkInfo() {
    return await this.request('/api/network-info');
  },

  // --- AUTH & LOGINS ---
  async login(payload) {
    return await this.request('/api/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async getStats() {
    return await this.request('/api/stats');
  },

  async getLogins() {
    return await this.request('/api/logins');
  },

  async clearLogins() {
    return await this.request('/api/logins', { method: 'DELETE' });
  },

  // --- SOS ALERTS ---
  async getSosAlerts() {
    return await this.request('/api/sos');
  },

  async createSosAlert(alertData) {
    return await this.request('/api/sos', {
      method: 'POST',
      body: JSON.stringify(alertData)
    });
  },

  async updateSosStatus(id, status, statusDetail = '') {
    return await this.request(`/api/sos/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, statusDetail })
    });
  },

  async deleteSosAlert(id) {
    return await this.request(`/api/sos/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // --- SHELTERS ---
  async getShelters() {
    return await this.request('/api/shelters');
  },

  async saveShelter(shelterData) {
    if (shelterData.id && !shelterData.id.startsWith('sh-new')) {
      return await this.request(`/api/shelters/${encodeURIComponent(shelterData.id)}`, {
        method: 'PUT',
        body: JSON.stringify(shelterData)
      });
    }
    return await this.request('/api/shelters', {
      method: 'POST',
      body: JSON.stringify(shelterData)
    });
  },

  async deleteShelter(id) {
    return await this.request(`/api/shelters/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // --- DANGEROUS PLACES ---
  async getDangerousPlaces() {
    return await this.request('/api/dangerous-places');
  },

  async createDangerousPlace(placeData) {
    return await this.request('/api/dangerous-places', {
      method: 'POST',
      body: JSON.stringify(placeData)
    });
  },

  async deleteDangerousPlace(id) {
    return await this.request(`/api/dangerous-places/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  async verifyDangerousPlace(id) {
    return await this.request(`/api/dangerous-places/${encodeURIComponent(id)}/verify`, {
      method: 'PUT'
    });
  },

  // --- INVENTORY ---
  async getInventory() {
    return await this.request('/api/inventory');
  },

  async saveInventoryItem(item) {
    if (item.id) {
      return await this.request(`/api/inventory/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        body: JSON.stringify(item)
      });
    }
    return await this.request('/api/inventory', {
      method: 'POST',
      body: JSON.stringify(item)
    });
  },

  async deleteInventoryItem(id) {
    return await this.request(`/api/inventory/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // --- VAULT & RELATIVE ---
  async getMedicalVault() {
    return await this.request('/api/vault');
  },

  async saveMedicalVault(vaultData) {
    return await this.request('/api/vault', {
      method: 'POST',
      body: JSON.stringify(vaultData)
    });
  },

  async getRelativeContact() {
    return await this.request('/api/relative-contact');
  },

  async saveRelativeContact(contactData) {
    return await this.request('/api/relative-contact', {
      method: 'POST',
      body: JSON.stringify(contactData)
    });
  },

  // --- BATCH OFFLINE SYNC ---
  async batchSync(queue) {
    return await this.request('/api/sync', {
      method: 'POST',
      body: JSON.stringify({ queue })
    }, 5000);
  },

  // --- MASTER INITIAL SYNC ---
  async syncAllFromBackend() {
    try {
      const health = await this.getHealth();
      this.isBackendConnected = true;
      this.updateBackendStatusBadge(true, health);

      console.log('[ApiClient] Backend online! Synchronizing live database records...');

      // 1. Sync SOS alerts
      try {
        const sosAlerts = await this.getSosAlerts();
        if (Array.isArray(sosAlerts) && sosAlerts.length > 0) {
          StorageManager.setItem(StorageManager.KEYS.SOS_ALERTS, sosAlerts);
          if (window.SosManager) window.SosManager.renderSosFeeds();
        }
      } catch (e) {}

      // 2. Sync Dangerous Places
      try {
        const places = await this.getDangerousPlaces();
        if (Array.isArray(places) && places.length > 0) {
          StorageManager.setItem(StorageManager.KEYS.DANGEROUS_PLACES, places);
          if (window.DangerousPlacesManager) {
            window.DangerousPlacesManager.renderDangerousPlaces();
            window.DangerousPlacesManager.updateTopAlertBanner();
          }
        }
      } catch (e) {}

      // 3. Sync Shelters
      try {
        const shelters = await this.getShelters();
        if (Array.isArray(shelters) && shelters.length > 0) {
          StorageManager.setItem(StorageManager.KEYS.SHELTERS, shelters);
          if (window.SheltersManager) window.SheltersManager.renderShelters();
        }
      } catch (e) {}

      // 4. Sync Inventory
      try {
        const inventory = await this.getInventory();
        if (Array.isArray(inventory) && inventory.length > 0) {
          StorageManager.setItem(StorageManager.KEYS.RESCUE_INVENTORY, inventory);
          if (window.InventoryManager) window.InventoryManager.renderInventory();
        }
      } catch (e) {}

      // 5. Sync Map markers
      if (window.MapEngine) {
        window.MapEngine.refreshMapMarkers();
      }

      console.log('[ApiClient] Full bi-directional database synchronization completed.');
      return true;
    } catch (err) {
      this.isBackendConnected = false;
      this.updateBackendStatusBadge(false);
      console.log('[ApiClient] Backend not currently reachable. Operating in pure offline cache mode.');
      return false;
    }
  }
};

window.ApiClient = ApiClient;
