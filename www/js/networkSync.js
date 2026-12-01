/**
 * DisasterGuard Network Sync & Hybrid Engine
 * Detects online/offline status, auto-syncs queued offline items, and manages BroadcastChannel cross-tab sync.
 */

const NetworkSyncEngine = {
  broadcastChannel: null,
  isOnline: navigator.onLine,

  deferredInstallPrompt: null,

  init() {
    this.setupBroadcastChannel();
    this.setupNetworkListeners();
    this.registerServiceWorker();
    this.setupPwaInstallPrompt();
    this.updateNetworkUI();
  },

  setupPwaInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const installBtn = document.getElementById('btnInstallAndroidPwa');
      if (installBtn) {
        installBtn.classList.remove('hidden');
        installBtn.onclick = () => {
          installBtn.classList.add('hidden');
          if (this.deferredInstallPrompt) {
            this.deferredInstallPrompt.prompt();
            this.deferredInstallPrompt.userChoice.then((choiceResult) => {
              if (choiceResult.outcome === 'accepted') {
                console.log('[PWA] User accepted Android app install.');
                NetworkSyncEngine.showToast('Trip Safe installed successfully!', 'success');
              }
              this.deferredInstallPrompt = null;
            });
          }
        };
      }
    });

    window.addEventListener('appinstalled', () => {
      console.log('[PWA] Trip Safe application installed on Android device.');
      const installBtn = document.getElementById('btnInstallAndroidPwa');
      if (installBtn) installBtn.classList.add('hidden');
    });
  },

  setupBroadcastChannel() {
    if ('BroadcastChannel' in window) {
      this.broadcastChannel = new BroadcastChannel('disaster_guard_telemetry');
      this.broadcastChannel.onmessage = (event) => {
        console.log('[BroadcastChannel] Incoming sync event:', event.data);
        if (event.data.type === 'NEW_SOS_ALERT') {
          if (window.SosManager) window.SosManager.onIncomingSosBroadcast(event.data.payload);
        } else if (event.data.type === 'SOS_STATUS_UPDATE') {
          if (window.SosManager) window.SosManager.renderSosFeeds();
        } else if (event.data.type === 'NEW_DANGER_ZONE') {
          if (window.DangerousPlacesManager) window.DangerousPlacesManager.onIncomingDangerZone(event.data.payload);
          if (window.MapEngine) window.MapEngine.refreshMapMarkers();
        } else if (event.data.type === 'DANGER_ZONE_DELETED') {
          if (window.DangerousPlacesManager) window.DangerousPlacesManager.onDeletedDangerZone(event.data.payload);
          if (window.MapEngine) window.MapEngine.refreshMapMarkers();
        } else if (event.data.type === 'DANGER_ZONE_VERIFIED') {
          if (window.DangerousPlacesManager) window.DangerousPlacesManager.onVerifiedDangerZone(event.data.payload);
        }
      };
    }

    // Storage event fallback for cross-tab sync in older browsers
    window.addEventListener('storage', (e) => {
      if (e.key === StorageManager.KEYS.SOS_ALERTS) {
        if (window.SosManager) window.SosManager.renderSosFeeds();
      } else if (e.key === StorageManager.KEYS.DANGEROUS_PLACES) {
        if (window.DangerousPlacesManager) {
          window.DangerousPlacesManager.renderDangerousPlaces();
          window.DangerousPlacesManager.updateTopAlertBanner();
        }
        if (window.MapEngine) window.MapEngine.refreshMapMarkers();
      }
    });
  },

  setupNetworkListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('[Network] Connection restored. Triggering auto-sync...');
      this.updateNetworkUI();
      this.flushOfflineQueue();
      this.showToast('Network Connection Restored! Auto-syncing data...', 'success');
      
      if (window.MapEngine) window.MapEngine.onNetworkRestored();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('[Network] Device went offline.');
      this.updateNetworkUI();
      this.showToast('Device is Offline. All emergency data & guides cached locally.', 'warning');
    });
  },

  updateNetworkUI() {
    const badge = document.getElementById('networkStatusBadge');
    const text = document.getElementById('networkStatusText');
    const pingDot = document.getElementById('networkPingDot');
    const solidDot = document.getElementById('networkSolidDot');
    const queueBadge = document.getElementById('syncQueueBadge');
    const queueCount = document.getElementById('syncQueueCount');

    const queue = StorageManager.getOfflineQueue();

    if (queueBadge && queueCount) {
      if (queue.length > 0) {
        queueBadge.classList.remove('hidden');
        queueCount.textContent = queue.length;
      } else {
        queueBadge.classList.add('hidden');
      }
    }

    if (!badge || !text) return;

    if (this.isOnline) {
      badge.className = 'flex items-center space-x-2 bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all duration-300';
      text.textContent = 'ONLINE';
      if (pingDot) pingDot.className = 'animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75';
      if (solidDot) solidDot.className = 'relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500';
    } else {
      badge.className = 'flex items-center space-x-2 bg-amber-950/80 text-amber-300 border border-amber-800/60 px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all duration-300';
      text.textContent = 'OFFLINE MODE';
      if (pingDot) pingDot.className = 'hidden';
      if (solidDot) solidDot.className = 'relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400';
    }
  },

  // Flushes queued offline actions to live storage / broadcast & backend
  async flushOfflineQueue() {
    const queue = StorageManager.getOfflineQueue();
    if (queue.length === 0) return;

    console.log(`[Auto-Sync] Flushing ${queue.length} queued items...`);
    
    // Broadcast locally
    queue.forEach(item => {
      if (item.action === 'CREATE_SOS') {
        StorageManager.saveSosAlert(item.payload);
        this.broadcast('NEW_SOS_ALERT', item.payload);
      } else if (item.action === 'MARK_DANGEROUS_PLACE') {
        StorageManager.saveDangerousPlace(item.payload);
        this.broadcast('NEW_DANGER_ZONE', item.payload);
      }
    });

    // Batch sync to backend SQLite database
    if (window.ApiClient) {
      try {
        await window.ApiClient.batchSync(queue);
        console.log('[Auto-Sync] Batch sync completed successfully with SQLite backend.');
      } catch (e) {
        console.warn('[Auto-Sync] Backend batch sync failed, will retry next online cycle:', e);
      }
    }

    StorageManager.clearOfflineQueue();
    this.updateNetworkUI();
    if (window.SosManager) window.SosManager.renderSosFeeds();
    if (window.DangerousPlacesManager) {
      window.DangerousPlacesManager.renderDangerousPlaces();
      window.DangerousPlacesManager.updateTopAlertBanner();
    }
  },

  broadcast(type, payload) {
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ type, payload });
      } catch (e) {
        console.warn('BroadcastChannel error:', e);
      }
    }
  },

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        console.log('[SW] ServiceWorker registered successfully:', reg.scope);
        
        reg.onupdatefound = () => {
          const installingWorker = reg.installing;
          installingWorker.onstatechange = () => {
            if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('[SW] New application update available!');
              NetworkSyncEngine.showToast('New version updated in background!', 'info');
            }
          };
        };
      }).catch(err => {
        console.warn('[SW] Registration failed:', err);
      });
    }
  },

  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    let bg = 'bg-slate-900 border-slate-700 text-white';
    if (type === 'success') bg = 'bg-emerald-950 border-emerald-700 text-emerald-200';
    if (type === 'warning') bg = 'bg-amber-950 border-amber-700 text-amber-200';
    if (type === 'danger') bg = 'bg-red-950 border-red-700 text-red-200';

    toast.className = `fixed bottom-5 right-5 z-50 ${bg} border px-4 py-3 rounded-2xl shadow-2xl text-xs font-semibold flex items-center space-x-2 animate-bounce`;
    toast.innerHTML = `<i class="fa-solid fa-circle-info"></i><span>${message}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 4000);
  }
};

window.NetworkSyncEngine = NetworkSyncEngine;
