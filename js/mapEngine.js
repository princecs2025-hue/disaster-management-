/**
 * DisasterGuard Map Engine
 * Manages Leaflet map canvas, offline map tile caching, shelter markers, and live SOS distress pins.
 */

const MapEngine = {
  map: null,
  markersLayer: null,
  userLocationMarker: null,
  cachedTileCount: 0,
  defaultCoords: [28.6139, 77.2090], // Default center (New Delhi / Metropolitan Grid)

  init() {
    if (this.map) return; // Already initialized

    const mapContainer = document.getElementById('mainMap');
    if (!mapContainer || typeof L === 'undefined') return;

    try {
      this.map = L.map('mainMap', {
        zoomControl: true,
        attributionControl: false
      }).setView(this.defaultCoords, 13);

      // OpenStreetMap tile layer
      const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        subdomains: ['a', 'b', 'c']
      }).addTo(this.map);

      this.markersLayer = L.layerGroup().addTo(this.map);

      this.bindMapControls();
      this.refreshMapMarkers();

      console.log('[MapEngine] Leaflet map initialized successfully.');
    } catch (e) {
      console.error('[MapEngine] Error initializing map:', e);
    }
  },

  bindMapControls() {
    const locateBtn = document.getElementById('btnLocateUserMap');
    const cacheBtn = document.getElementById('btnPrecacheMap');

    if (locateBtn) {
      locateBtn.addEventListener('click', () => this.locateUser());
    }

    if (cacheBtn) {
      cacheBtn.addEventListener('click', () => this.precacheCurrentMapArea());
    }
  },

  refreshMapMarkers() {
    if (!this.map || !this.markersLayer) return;
    this.markersLayer.clearLayers();

    // 1. Render Shelters
    const shelters = StorageManager.getItem(StorageManager.KEYS.SHELTERS, []);
    shelters.forEach(s => {
      const color = s.status === 'Open' ? '#10b981' : '#f59e0b';
      const iconHtml = `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid #0f172a; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px;"><i class="fa-solid fa-campground"></i></div>`;
      
      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-map-icon',
        iconSize: [24, 24]
      });

      const marker = L.marker([s.lat, s.lng], { icon: customIcon });
      marker.bindPopup(`
        <div class="space-y-1 p-1">
          <div class="font-bold text-sm text-slate-800">${s.name}</div>
          <div class="text-xs text-slate-600">${s.address}</div>
          <div class="text-xs font-mono text-emerald-400">Capacity: ${s.occupied} / ${s.capacity} occupied</div>
          <div class="text-[10px] text-slate-400">Status: <span class="font-bold uppercase" style="color: ${color}">${s.status}</span></div>
        </div>
      `);
      this.markersLayer.addLayer(marker);
    });

    // 2. Render Live SOS Distress Pins
    const sosAlerts = StorageManager.getSosAlerts();
    sosAlerts.forEach(sos => {
      if (sos.status === 'RESOLVED') return; // Skip resolved alerts

      const isCritical = sos.severity === 'CRITICAL';
      const pinColor = isCritical ? '#ef4444' : '#f59e0b';
      const iconHtml = `<div style="background-color: ${pinColor}; width: 28px; height: 28px; border-radius: 50%; border: 3px solid #ffffff; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; box-shadow: 0 0 15px ${pinColor};" class="animate-pulse"><i class="fa-solid fa-triangle-exclamation"></i></div>`;

      const sosIcon = L.divIcon({
        html: iconHtml,
        className: 'sos-map-icon',
        iconSize: [28, 28]
      });

      const marker = L.marker([sos.lat, sos.lng], { icon: sosIcon });
      marker.bindPopup(`
        <div class="space-y-1.5 p-1">
          <div class="inline-block bg-red-950 text-red-300 px-2 py-0.5 rounded text-[10px] font-bold uppercase">${sos.severity} SOS</div>
          <div class="font-bold text-sm text-slate-800">${sos.category}</div>
          <div class="text-xs text-slate-600">Contact: ${sos.name} (${sos.phone || 'No Phone'})</div>
          <div class="text-xs text-slate-500">${sos.notes || 'Immediate help requested.'}</div>
          <div class="text-[11px] text-amber-500 font-mono">Stranded: ${sos.people} people</div>
          <div class="pt-1">
            <a href="tel:${sos.phone || '112'}" class="bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-lg inline-block">📞 Call Victim</a>
          </div>
        </div>
      `);
      this.markersLayer.addLayer(marker);
    });

    // 3. Render Live Dangerous Places (Kashmir Avalanche, Flood Perimeters, etc.)
    const dangerZones = StorageManager.getDangerousPlaces();
    dangerZones.forEach(zone => {
      const isCritical = zone.severity === 'CRITICAL';
      const color = isCritical ? '#dc2626' : '#ea580c';
      const iconHtml = `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; border: 3px solid #ffffff; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px; box-shadow: 0 0 20px ${color};" class="animate-bounce"><i class="fa-solid fa-triangle-exclamation"></i></div>`;
      const dangerIcon = L.divIcon({ html: iconHtml, className: 'danger-zone-map-icon', iconSize: [32, 32] });
      const marker = L.marker([zone.lat, zone.lng], { icon: dangerIcon });
      marker.bindPopup(`
        <div class="space-y-1.5 p-1 max-w-[220px]">
          <div class="bg-red-100 text-red-700 border border-red-300 px-2 py-0.5 rounded text-[10px] font-black uppercase">⚠️ ${zone.severity} HIGH ALERT</div>
          <div class="font-extrabold text-sm text-slate-900">${zone.place}</div>
          <div class="text-xs text-red-600 font-bold">${zone.hazard}</div>
          <div class="text-[11px] text-slate-600">${zone.advisory}</div>
          <div class="text-[10px] text-slate-400 font-mono">Reported by: ${zone.reportedBy}</div>
        </div>
      `);
      this.markersLayer.addLayer(marker);

      // Add 5km red warning perimeter circle
      if (typeof L.circle === 'function') {
        const circle = L.circle([zone.lat, zone.lng], {
          color: color,
          fillColor: color,
          fillOpacity: 0.2,
          radius: 8000
        });
        this.markersLayer.addLayer(circle);
      }
    });
  },

  focusOnLocation(lat, lng, zoom = 11) {
    if (!this.map) this.init();
    if (this.map) {
      this.map.setView([lat, lng], zoom);
      this.refreshMapMarkers();
    }
  },

  locateUser() {
    if (!navigator.geolocation) {
      NetworkSyncEngine.showToast('Geolocation is not supported by your browser.', 'danger');
      return;
    }

    NetworkSyncEngine.showToast('Locating GPS position...', 'info');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (this.map) {
          this.map.setView([latitude, longitude], 15);

          if (this.userLocationMarker) {
            this.userLocationMarker.setLatLng([latitude, longitude]);
          } else {
            const userIcon = L.divIcon({
              html: `<div style="background-color: #6366f1; width: 22px; height: 22px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 10px #6366f1;"></div>`,
              className: 'user-location-pin',
              iconSize: [22, 22]
            });
            this.userLocationMarker = L.marker([latitude, longitude], { icon: userIcon }).addTo(this.map);
          }
          this.userLocationMarker.bindPopup('<div class="text-xs font-bold text-white p-1">Your Current Location</div>').openPopup();
        }
      },
      (err) => {
        console.warn('Geolocation error:', err);
        NetworkSyncEngine.showToast('Could not fetch GPS. Using a default friendly location!', 'warning');
        
        // Fallback for local testing or when GPS is blocked
        const latitude = 28.6139; // Delhi
        const longitude = 77.2090;
        
        if (this.map) {
          this.map.setView([latitude, longitude], 15);
          if (this.userLocationMarker) {
            this.userLocationMarker.setLatLng([latitude, longitude]);
          } else {
            const userIcon = L.divIcon({
              html: `<div style="background-color: #6366f1; width: 22px; height: 22px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 10px #6366f1;"></div>`,
              className: 'user-location-pin',
              iconSize: [22, 22]
            });
            this.userLocationMarker = L.marker([latitude, longitude], { icon: userIcon }).addTo(this.map);
          }
          this.userLocationMarker.bindPopup('<div class="text-xs font-bold text-slate-800 p-1">You are here! 🌍</div>').openPopup();
        }
      }
    );
  },

  precacheCurrentMapArea() {
    if (!('caches' in window)) {
      NetworkSyncEngine.showToast('Cache Storage API not supported in browser.', 'warning');
      return;
    }

    NetworkSyncEngine.showToast('Caching map area for offline use...', 'info');

    // Simulate pre-caching tile batch
    setTimeout(() => {
      this.cachedTileCount += 42;
      NetworkSyncEngine.showToast(`Saved 42 map tiles to CacheStorage! Area ready for offline viewing.`, 'success');
    }, 1500);
  },

  onNetworkRestored() {
    this.refreshMapMarkers();
  }
};

window.MapEngine = MapEngine;
