/**
 * DisasterGuard Live Dangerous Places & Disaster Zones Module
 * Enables Rescue Teams to mark hazardous areas (e.g. Kashmir Avalanche, Manali Flood)
 * and instantly broadcasts high-alert news advisories to all app users and the Command Map.
 */

const DangerousPlacesManager = {
  init() {
    this.bindEvents();
    this.renderDangerousPlaces();
    this.updateTopAlertBanner();
  },

  bindEvents() {
    const btnOpen = document.getElementById('btnOpenMarkDangerModal');
    const btnClose = document.getElementById('btnCloseMarkDangerModal');
    const btnSubmit = document.getElementById('btnSubmitDangerPlace');
    const btnUseGps = document.getElementById('btnUseGpsForDangerPlace');

    if (btnOpen) {
      btnOpen.addEventListener('click', () => this.openModal());
    }

    if (btnClose) {
      btnClose.addEventListener('click', () => this.closeModal());
    }

    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => this.handleDangerPlaceSubmit());
    }

    if (btnUseGps) {
      btnUseGps.addEventListener('click', () => this.useCurrentGps());
    }

    // Filter tabs for danger zones
    const filterBtns = document.querySelectorAll('.danger-filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active', 'bg-red-600', 'text-white'));
        e.currentTarget.classList.add('active', 'bg-red-600', 'text-white');
        const filter = e.currentTarget.getAttribute('data-filter') || 'ALL';
        this.renderDangerousPlaces(filter);
      });
    });
  },

  openModal() {
    const modal = document.getElementById('markDangerModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  },

  closeModal() {
    const modal = document.getElementById('markDangerModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  useCurrentGps() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const latInput = document.getElementById('dangerLatInput');
          const lngInput = document.getElementById('dangerLngInput');
          if (latInput) latInput.value = pos.coords.latitude.toFixed(4);
          if (lngInput) lngInput.value = pos.coords.longitude.toFixed(4);
          NetworkSyncEngine.showToast('GPS coordinates inserted!', 'success');
        },
        () => {
          NetworkSyncEngine.showToast('Could not fetch GPS. Please enter coordinates manually.', 'warning');
        }
      );
    }
  },

  handleDangerPlaceSubmit() {
    const place = document.getElementById('dangerPlaceInput')?.value.trim();
    const state = document.getElementById('dangerStateInput')?.value.trim() || 'General Region';
    const hazard = document.getElementById('dangerHazardInput')?.value.trim();
    const severity = document.getElementById('dangerSeveritySelect')?.value || 'CRITICAL';
    const advisory = document.getElementById('dangerAdvisoryInput')?.value.trim();
    const lat = parseFloat(document.getElementById('dangerLatInput')?.value) || 34.0484; // Default Kashmir
    const lng = parseFloat(document.getElementById('dangerLngInput')?.value) || 74.3805;

    if (!place || !hazard) {
      alert('Please provide the Place Name and the Hazard description.');
      return;
    }

    const reporter = AuthManager.currentUser ? AuthManager.currentUser.name : 'Hero Rescue Team';

    const dangerObj = {
      place,
      state,
      hazard,
      severity,
      lat,
      lng,
      reportedBy: reporter,
      advisory: advisory || 'Hazardous conditions reported. Stay indoors and avoid travel.'
    };

    // Save locally
    const saved = StorageManager.saveDangerousPlace(dangerObj);

    // Sync to backend & broadcast live
    if (window.ApiClient) {
      window.ApiClient.createDangerousPlace(dangerObj).catch(() => {});
    }

    // Broadcast live to all connected devices
    if (NetworkSyncEngine.isOnline) {
      NetworkSyncEngine.broadcast('NEW_DANGER_ZONE', saved);
    }

    NetworkSyncEngine.showToast(`🚨 HIGH ALERT BROADCASTED: ${place} marked as Dangerous!`, 'danger');

    // Reset Form & Close
    this.closeModal();
    this.renderDangerousPlaces();
    this.updateTopAlertBanner();

    // Refresh Map Markers
    if (window.MapEngine) window.MapEngine.refreshMapMarkers();
  },

  renderDangerousPlaces(filter = 'ALL') {
    const container = document.getElementById('dangerousPlacesList');
    if (!container) return;

    let places = StorageManager.getDangerousPlaces();

    if (filter === 'CRITICAL') {
      places = places.filter(p => p.severity === 'CRITICAL');
    } else if (filter === 'HIGH') {
      places = places.filter(p => p.severity === 'HIGH');
    }

    if (places.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-12 bg-white rounded-3xl border border-sky-200 p-6 space-y-2">
          <i class="fa-solid fa-shield-check text-4xl text-emerald-500"></i>
          <h4 class="font-bold text-slate-800 text-base">No Active Hazard Alerts in this Category</h4>
          <p class="text-xs text-slate-500">Rescue teams monitor all regions 24/7 for landslides, avalanches, and floods.</p>
        </div>
      `;
      return;
    }

    const isRescue = AuthManager.currentRole === 'RESCUE';

    container.innerHTML = places.map(p => {
      const isCritical = p.severity === 'CRITICAL';
      const badgeColor = isCritical ? 'bg-red-600 text-white' : 'bg-amber-500 text-white';
      const borderClass = isCritical ? 'border-red-400 bg-red-50/40' : 'border-amber-300 bg-amber-50/40';

      return `
        <div class="bg-white border-2 ${borderClass} rounded-3xl p-5 shadow-lg space-y-3 relative overflow-hidden transition hover:shadow-xl">
          
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="flex items-center space-x-2">
                <span class="${badgeColor} text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                  ⚠️ ${p.severity} ALERT
                </span>
                <span class="text-xs font-bold text-slate-500">${p.state}</span>
              </div>
              <h3 class="font-black text-slate-900 text-base sm:text-lg mt-1 flex items-center gap-1.5">
                <i class="fa-solid fa-location-dot text-red-600"></i>
                <span>${p.place}</span>
              </h3>
            </div>
            
            <button onclick="DangerousPlacesManager.viewOnMap(${p.lat}, ${p.lng})" class="bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow flex items-center space-x-1 whitespace-nowrap active:scale-95 transition" title="Inspect on Command Map">
              <i class="fa-solid fa-map-location-dot"></i>
              <span>View Map</span>
            </button>
          </div>

          <div class="bg-white/80 p-3 rounded-2xl border border-red-200 space-y-1.5">
            <div class="text-xs font-bold text-red-700 flex items-center gap-1.5">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <span>Hazard: ${p.hazard}</span>
            </div>
            <p class="text-xs text-slate-700 leading-relaxed font-medium">
              ${p.advisory}
            </p>
          </div>

          <div class="flex items-center justify-between text-[11px] text-slate-500 pt-1 font-mono border-t border-slate-100">
            <div>
              <i class="fa-solid fa-user-shield text-slate-400 mr-1"></i>
              <span>${p.reportedBy}</span>
            </div>
            <div class="text-slate-400">
              ${new Date(p.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          ${isRescue ? `
            <div class="pt-2 flex justify-end">
              <button onclick="DangerousPlacesManager.deletePlace('${p.id}')" class="text-red-600 hover:text-red-800 text-xs font-bold flex items-center gap-1">
                <i class="fa-solid fa-trash-can"></i>
                <span>Resolve / Remove Alert</span>
              </button>
            </div>
          ` : ''}

        </div>
      `;
    }).join('');
  },

  viewOnMap(lat, lng) {
    if (window.App) {
      window.App.switchTab('map');
      setTimeout(() => {
        if (window.MapEngine) {
          window.MapEngine.focusOnLocation(lat, lng, 11);
        }
      }, 200);
    }
  },

  deletePlace(placeId) {
    if (confirm('Are you sure you want to mark this dangerous place as resolved?')) {
      StorageManager.deleteDangerousPlace(placeId);
      if (window.ApiClient) {
        window.ApiClient.deleteDangerousPlace(placeId).catch(() => {});
      }
      NetworkSyncEngine.showToast('Hazard alert resolved and removed.', 'success');
      this.renderDangerousPlaces();
      this.updateTopAlertBanner();
      if (window.MapEngine) window.MapEngine.refreshMapMarkers();
    }
  },

  // --- SSE / Broadcast Event Handlers ---
  onIncomingDangerZone(zone) {
    // A new danger zone was received from another device or backend
    if (zone && zone.place) {
      const existing = StorageManager.getDangerousPlaces();
      const alreadyExists = existing.some(p => p.id === zone.id);
      if (!alreadyExists) {
        StorageManager.saveDangerousPlace(zone);
      }
      this.renderDangerousPlaces();
      this.updateTopAlertBanner();
      if (window.MapEngine) window.MapEngine.refreshMapMarkers();
      if (window.NetworkSyncEngine) {
        NetworkSyncEngine.showToast(`🚨 NEW DANGER ZONE: ${zone.place} - ${zone.hazard}`, 'danger');
      }
    }
  },

  onDeletedDangerZone(id) {
    // A danger zone was resolved/deleted from another device
    if (id) {
      StorageManager.deleteDangerousPlace(id);
      this.renderDangerousPlaces();
      this.updateTopAlertBanner();
      if (window.MapEngine) window.MapEngine.refreshMapMarkers();
    }
  },

  onVerifiedDangerZone(id) {
    // A danger zone was verified by a rescue team
    if (id) {
      const places = StorageManager.getDangerousPlaces();
      const zone = places.find(p => p.id === id);
      if (zone) {
        zone.verified = true;
        StorageManager.setItem(StorageManager.KEYS.DANGEROUS_PLACES, places);
        this.renderDangerousPlaces();
        if (window.NetworkSyncEngine) {
          NetworkSyncEngine.showToast(`✅ Danger zone "${zone.place}" verified by rescue team.`, 'success');
        }
      }
    }
  },

  updateTopAlertBanner() {
    const banner = document.getElementById('topDangerAlertBanner');
    const bannerText = document.getElementById('topDangerAlertText');
    if (!banner || !bannerText) return;

    const places = StorageManager.getDangerousPlaces();
    const critical = places.find(p => p.severity === 'CRITICAL') || places[0];

    if (critical) {
      bannerText.textContent = `🚨 LIVE HIGH ALERT: ${critical.place} - ${critical.hazard}! Avoid travel into this region.`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }
};

window.DangerousPlacesManager = DangerousPlacesManager;
