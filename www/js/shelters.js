/**
 * DisasterGuard Relief Camps & Emergency Shelter Module
 */

const SheltersManager = {
  init() {
    this.renderShelters();
    this.bindEvents();
  },

  bindEvents() {
    const addBtn = document.getElementById('btnOpenAddShelterModal');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.promptAddShelter());
    }
  },

  getShelters() {
    return StorageManager.getItem(StorageManager.KEYS.SHELTERS, []);
  },

  saveShelters(shelters) {
    StorageManager.setItem(StorageManager.KEYS.SHELTERS, shelters);
    this.renderShelters();
    if (window.MapEngine) window.MapEngine.refreshMapMarkers();
  },

  promptAddShelter() {
    const name = prompt('Enter Relief Camp / Shelter Name:', 'Sector 9 Community Center');
    if (!name) return;

    const capacityStr = prompt('Enter Maximum Capacity (People):', '300');
    const capacity = parseInt(capacityStr || '300', 10);
    const address = prompt('Enter Location Address / District:', 'North Gate, Sector 9');

    const lat = 28.6139 + (Math.random() - 0.5) * 0.04;
    const lng = 77.2090 + (Math.random() - 0.5) * 0.04;

    const shelters = this.getShelters();
    const newShelter = {
      id: 'sh-' + Date.now(),
      name,
      address: address || 'Disaster Zone Sector',
      capacity,
      occupied: 0,
      status: 'Open',
      foodAvailable: true,
      medicalActive: true,
      generatorPower: true,
      lat,
      lng
    };

    shelters.unshift(newShelter);
    this.saveShelters(shelters);

    if (window.ApiClient) {
      window.ApiClient.saveShelter(newShelter).catch(() => {});
    }

    NetworkSyncEngine.showToast(`Registered new relief shelter: ${name}!`, 'success');
  },

  adjustOccupancy(id, delta) {
    const shelters = this.getShelters();
    const target = shelters.find(s => s.id === id);

    if (target) {
      target.occupied = Math.max(0, Math.min(target.capacity, target.occupied + delta));
      target.status = target.occupied >= target.capacity ? 'Full' : 'Open';
      this.saveShelters(shelters);
      if (window.ApiClient) {
        window.ApiClient.saveShelter(target).catch(() => {});
      }
    }
  },

  onIncomingShelterUpdate(shelter) {
    if (!shelter) return;
    const shelters = this.getShelters();
    const idx = shelters.findIndex(s => s.id === shelter.id);
    if (idx >= 0) {
      shelters[idx] = shelter;
    } else {
      shelters.unshift(shelter);
    }
    StorageManager.setItem(StorageManager.KEYS.SHELTERS, shelters);
    this.renderShelters();
    if (window.MapEngine) window.MapEngine.refreshMapMarkers();
  },

  renderShelters() {
    const container = document.getElementById('sheltersGrid');
    if (!container) return;

    const shelters = this.getShelters();

    container.innerHTML = shelters.map(s => {
      const isFull = s.status === 'Full';
      const statusBadge = isFull ? '<span class="bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">FULL CAPACITY</span>' : '<span class="bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">OPEN & ACCEPTING</span>';

      const percent = Math.round((s.occupied / s.capacity) * 100);

      return `
        <div class="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-lg flex flex-col justify-between">
          
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              ${statusBadge}
              <button onclick="SheltersManager.centerOnMap(${s.lat}, ${s.lng})" class="text-xs text-slate-400 hover:text-emerald-400 font-mono flex items-center space-x-1">
                <i class="fa-solid fa-map-pin"></i>
                <span>Map Pin</span>
              </button>
            </div>
            <h3 class="font-bold text-white text-base leading-tight">${s.name}</h3>
            <p class="text-xs text-slate-400">${s.address}</p>
          </div>

          <!-- Capacity Bar -->
          <div class="space-y-1">
            <div class="flex justify-between text-xs font-mono">
              <span class="text-slate-300">Occupancy Tracker</span>
              <span class="${isFull ? 'text-amber-400' : 'text-emerald-400'} font-bold">${s.occupied} / ${s.capacity} (${percent}%)</span>
            </div>
            <div class="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div class="h-full ${isFull ? 'bg-amber-500' : 'bg-emerald-500'} transition-all duration-300" style="width: ${percent}%;"></div>
            </div>
          </div>

          <!-- Facilities Pills -->
          <div class="flex items-center space-x-2 text-[10px] text-slate-300 pt-1">
            <span class="bg-slate-950 px-2 py-1 rounded border border-slate-800 flex items-center space-x-1"><i class="fa-solid fa-bowl-rice text-emerald-400"></i><span>Food</span></span>
            <span class="bg-slate-950 px-2 py-1 rounded border border-slate-800 flex items-center space-x-1"><i class="fa-solid fa-user-doctor text-sky-400"></i><span>Medical</span></span>
            <span class="bg-slate-950 px-2 py-1 rounded border border-slate-800 flex items-center space-x-1"><i class="fa-solid fa-bolt text-amber-400"></i><span>Power</span></span>
          </div>

          <!-- Occupancy Adjuster -->
          <div class="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span class="text-xs text-slate-400">Update Check-ins:</span>
            <div class="flex items-center space-x-1">
              <button onclick="SheltersManager.adjustOccupancy('${s.id}', -5)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold">-5</button>
              <button onclick="SheltersManager.adjustOccupancy('${s.id}', 5)" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">+5</button>
            </div>
          </div>

        </div>
      `;
    }).join('');
  },

  centerOnMap(lat, lng) {
    if (window.App) window.App.switchTab('map');
    setTimeout(() => {
      if (window.MapEngine && window.MapEngine.map) {
        window.MapEngine.map.setView([lat, lng], 15);
      }
    }, 200);
  }
};

window.SheltersManager = SheltersManager;
