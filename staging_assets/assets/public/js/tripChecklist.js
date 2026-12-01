/**
 * DisasterGuard Trip & Trek Accessories Checklist Module
 */

const TripChecklistManager = {
  checklists: {
    mountain: [
      { id: 'm-1', name: 'Thermal Base Layers & Waterproof Jacket', weight: 1.8, category: 'Clothing' },
      { id: 'm-2', name: 'Emergency Bivvy Sack & Thermal Mylar Blanket', weight: 0.4, category: 'Shelter' },
      { id: 'm-3', name: 'Satellite Messenger / GPS Beacon (Garmin/Iridium)', weight: 0.3, category: 'Comms' },
      { id: 'm-4', name: 'Trekking Crampons & Ice Axe', weight: 1.2, category: 'Gear' },
      { id: 'm-5', name: 'High-Calorie Freeze-Dried Rations (3 Days)', weight: 1.5, category: 'Food' },
      { id: 'm-6', name: 'Altimeter Watch & Physical Topo Map', weight: 0.2, category: 'Navigation' }
    ],
    flood: [
      { id: 'f-1', name: 'Waterproof Dry Bags (30L & 10L)', weight: 0.6, category: 'Storage' },
      { id: 'f-2', name: 'Inflatable Life Vest / Buoyancy Aid', weight: 0.9, category: 'Safety' },
      { id: 'f-3', name: 'Water Purification Tablets & LifeStraw filter', weight: 0.2, category: 'Water' },
      { id: 'f-4', name: 'High-Decibel Emergency Signal Whistle', weight: 0.05, category: 'Signal' },
      { id: 'f-5', name: 'Waterproof LED Headlamp (200+ lumens)', weight: 0.2, category: 'Lighting' },
      { id: 'f-6', name: 'Heavy-Duty Rubber Boots & Waders', weight: 1.4, category: 'Clothing' }
    ],
    camping: [
      { id: 'c-1', name: 'Ferrocerium Fire Starter Rod & Waterproof Matches', weight: 0.1, category: 'Fire' },
      { id: 'c-2', name: 'Multi-Tool Survival Knife & Paracord (50ft)', weight: 0.5, category: 'Tools' },
      { id: 'c-3', name: 'Compact 2-Person Backpacking Tent', weight: 2.1, category: 'Shelter' },
      { id: 'c-4', name: 'Insect Repellent Spray & Tick Removal Tool', weight: 0.3, category: 'Health' },
      { id: 'c-5', name: 'Collapsible Water Container (5L)', weight: 0.3, category: 'Water' }
    ],
    urban: [
      { id: 'u-1', name: '72-Hour Bug-Out Backpack', weight: 1.2, category: 'Storage' },
      { id: 'u-2', name: 'Waterproof Pouch with Passports & Emergency Cash', weight: 0.3, category: 'Docs' },
      { id: 'u-3', name: 'Hand-Crank Emergency Weather Radio', weight: 0.4, category: 'Comms' },
      { id: 'u-4', name: 'N95 Respirator Dust Masks (Pack of 5)', weight: 0.1, category: 'Health' },
      { id: 'u-5', name: 'Power Bank (20,000 mAh) & Charging Cables', weight: 0.4, category: 'Power' }
    ]
  },

  activeCategory: 'mountain',

  init() {
    this.bindEvents();
    this.renderChecklist();
  },

  bindEvents() {
    const select = document.getElementById('checklistCategorySelect');
    const addBtn = document.getElementById('btnAddCustomChecklistItem');

    if (select) {
      select.addEventListener('change', (e) => {
        this.activeCategory = e.target.value;
        this.renderChecklist();
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => this.addCustomItem());
    }
  },

  getSavedState() {
    return StorageManager.getItem(StorageManager.KEYS.CHECKLIST_STATE, {});
  },

  toggleItem(itemId) {
    const state = this.getSavedState();
    state[itemId] = !state[itemId];
    StorageManager.setItem(StorageManager.KEYS.CHECKLIST_STATE, state);
    this.renderChecklist();
  },

  addCustomItem() {
    const nameInput = document.getElementById('customItemName');
    const weightInput = document.getElementById('customItemWeight');

    const name = nameInput ? nameInput.value.trim() : '';
    const weight = weightInput ? parseFloat(weightInput.value) || 0.5 : 0.5;

    if (!name) {
      NetworkSyncEngine.showToast('Please enter an item name.', 'warning');
      return;
    }

    const newItem = {
      id: 'custom-' + Date.now(),
      name,
      weight,
      category: 'Custom'
    };

    this.checklists[this.activeCategory].push(newItem);
    
    if (nameInput) nameInput.value = '';
    this.renderChecklist();
    NetworkSyncEngine.showToast(`Added "${name}" to checklist!`, 'success');
  },

  renderChecklist() {
    const container = document.getElementById('checklistItemsList');
    const percentText = document.getElementById('checklistPercentText');
    const progressBar = document.getElementById('checklistProgressBar');
    const countBadge = document.getElementById('checklistCountBadge');
    const weightDisplay = document.getElementById('totalPackWeightDisplay');

    if (!container) return;

    const items = this.checklists[this.activeCategory] || [];
    const savedState = this.getSavedState();

    let packedCount = 0;
    let totalWeight = 0;

    container.innerHTML = items.map(item => {
      const isPacked = !!savedState[item.id];
      if (isPacked) {
        packedCount++;
        totalWeight += item.weight;
      }

      return `
        <div onclick="TripChecklistManager.toggleItem('${item.id}')" class="flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${isPacked ? 'bg-sky-950/40 border-sky-800/80 text-sky-200' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'}">
          <div class="flex items-center space-x-3">
            <div class="w-5 h-5 rounded border flex items-center justify-center transition ${isPacked ? 'bg-sky-500 border-sky-400 text-white' : 'border-slate-700 bg-slate-900'}">
              ${isPacked ? '<i class="fa-solid fa-check text-xs"></i>' : ''}
            </div>
            <div>
              <span class="font-bold text-xs ${isPacked ? 'line-through opacity-80' : ''}">${item.name}</span>
              <span class="text-[10px] text-slate-400 font-mono ml-2">(${item.category})</span>
            </div>
          </div>
          <span class="text-xs font-mono text-slate-400">${item.weight} kg</span>
        </div>
      `;
    }).join('');

    const totalCount = items.length;
    const percent = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

    if (percentText) percentText.textContent = `${percent}%`;
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (countBadge) countBadge.textContent = `${packedCount} / ${totalCount} Packed`;
    if (weightDisplay) weightDisplay.textContent = `${totalWeight.toFixed(1)} kg`;
  }
};

window.TripChecklistManager = TripChecklistManager;
