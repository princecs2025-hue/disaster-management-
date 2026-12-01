/**
 * DisasterGuard Rescue Field Inventory Manager Module
 */

const InventoryManager = {
  logs: [
    { id: 'log-1', text: '5x Satellite Phones checked out to Search & Rescue Team Alpha.', time: '10 mins ago' },
    { id: 'log-2', text: '100x Thermal Mylar Blankets restocked at Central Logistics Depot.', time: '1 hour ago' }
  ],

  init() {
    this.renderInventory();
    this.renderLogs();
    this.bindEvents();
  },

  bindEvents() {
    const addBtn = document.getElementById('btnOpenAddInventoryModal');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.promptAddInventoryItem());
    }
  },

  getInventory() {
    return StorageManager.getItem(StorageManager.KEYS.RESCUE_INVENTORY, []);
  },

  saveInventory(items) {
    StorageManager.setItem(StorageManager.KEYS.RESCUE_INVENTORY, items);
    this.renderInventory();
  },

  adjustQuantity(id, delta) {
    const items = this.getInventory();
    const target = items.find(i => i.id === id);

    if (target) {
      target.count = Math.max(0, target.count + delta);
      
      // Update Status tag based on count vs minThreshold
      if (target.count === 0) {
        target.status = 'Out of Stock';
      } else if (target.count <= target.minThreshold) {
        target.status = 'Low Stock';
      } else {
        target.status = 'In Stock';
      }

      // Add log
      const actionStr = delta > 0 ? `Restocked +${delta}` : `Checked out ${delta}`;
      this.logs.unshift({
        id: 'log-' + Date.now(),
        text: `${actionStr} ${target.name} (Current: ${target.count} ${target.unit}).`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });

      this.saveInventory(items);
      if (window.ApiClient) {
        window.ApiClient.saveInventoryItem(target).catch(() => {});
      }
      this.renderLogs();
    }
  },

  promptAddInventoryItem() {
    const name = prompt('Enter Equipment / Accessory Name:', 'Portable Solar Generator');
    if (!name) return;

    const countStr = prompt('Enter Initial Stock Quantity:', '10');
    const count = parseInt(countStr || '10', 10);

    const items = this.getInventory();
    const newItem = {
      id: 'inv-' + Date.now(),
      name,
      category: 'General',
      count,
      unit: 'units',
      status: count <= 5 ? 'Low Stock' : 'In Stock',
      minThreshold: 5
    };

    items.unshift(newItem);
    this.saveInventory(items);

    if (window.ApiClient) {
      window.ApiClient.saveInventoryItem(newItem).catch(() => {});
    }

    NetworkSyncEngine.showToast(`Added ${name} to Rescue Equipment Inventory!`, 'success');
  },

  onIncomingInventoryUpdate(item) {
    if (!item) return;
    const items = this.getInventory();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) {
      items[idx] = item;
    } else {
      items.unshift(item);
    }
    StorageManager.setItem(StorageManager.KEYS.RESCUE_INVENTORY, items);
    this.renderInventory();
  },

  renderInventory() {
    const container = document.getElementById('inventoryItemsGrid');
    if (!container) return;

    const items = this.getInventory();

    container.innerHTML = items.map(item => {
      let statusBadge = '<span class="bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">IN STOCK</span>';
      if (item.status === 'Low Stock') statusBadge = '<span class="bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">LOW STOCK</span>';
      if (item.status === 'Out of Stock') statusBadge = '<span class="bg-red-950 text-red-400 border border-red-800 px-2 py-0.5 rounded text-[10px] font-bold">OUT OF STOCK</span>';

      return `
        <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 shadow-lg flex flex-col justify-between">
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-mono text-slate-400 uppercase bg-slate-950 px-2 py-0.5 rounded border border-slate-800">${item.category}</span>
              ${statusBadge}
            </div>
            <h4 class="font-bold text-white text-sm leading-tight">${item.name}</h4>
          </div>

          <div class="pt-2 border-t border-slate-800 flex items-center justify-between">
            <div>
              <div class="text-xl font-extrabold text-white font-mono">${item.count}</div>
              <div class="text-[10px] text-slate-400">${item.unit}</div>
            </div>

            <!-- Adjuster Buttons -->
            <div class="flex items-center space-x-1">
              <button onclick="InventoryManager.adjustQuantity('${item.id}', -1)" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center text-xs font-bold transition">
                <i class="fa-solid fa-minus"></i>
              </button>
              <button onclick="InventoryManager.adjustQuantity('${item.id}', 1)" class="w-8 h-8 rounded-lg bg-amber-600 hover:bg-amber-500 text-white flex items-center justify-center text-xs font-bold transition shadow">
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  renderLogs() {
    const container = document.getElementById('inventoryLogList');
    if (!container) return;

    container.innerHTML = this.logs.slice(0, 10).map(l => `
      <div class="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
        <span class="text-slate-300">${l.text}</span>
        <span class="text-[10px] text-slate-500 font-mono pl-2">${l.time}</span>
      </div>
    `).join('');
  }
};

window.InventoryManager = InventoryManager;
