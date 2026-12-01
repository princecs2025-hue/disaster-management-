/**
 * DisasterGuard Main Application Orchestrator
 * Emergency Info First • No Horizontal Slide • Dedicated Map Tab • Movable Draggable Corner Navigation
 * Live Dangerous Places & Persistent Database Log Management
 */

const App = {
  // EMERGENCY INFO FIRST AS REQUESTED
  activeTab: 'citizen-sos',

  init() {
    console.log('[App] Initializing DisasterGuard Application...');
    // Enable mobile :active touch feedback on Android
    document.addEventListener('touchstart', function() {}, { passive: true });
    
    // Initialize Core Engines
    NetworkSyncEngine.init();
    if (window.ApiClient) {
      ApiClient.init();
    }
    AuthManager.init();
    FirstAidManager.init();
    TripChecklistManager.init();
    InventoryManager.init();
    SheltersManager.init();
    ResearchManager.init();
    
    if (window.DangerousPlacesManager) {
      DangerousPlacesManager.init();
    }

    // Initialize Draggable Movable Corner Navigation Arrows
    this.initDraggableCornerNav();

    // In native Android APK, hide redundant download buttons to keep header spacious
    if (typeof window.Capacitor !== 'undefined') {
      const dlBtn = document.getElementById('headerDirectDownloadBtn');
      if (dlBtn) dlBtn.style.display = 'none';
      const qrBtn = document.querySelector('a[href="download.html"]');
      if (qrBtn) qrBtn.style.display = 'none';
    }

    // Initial default view setup
    if (AuthManager.currentUser) {
      this.renderPortalTabs(AuthManager.currentRole);
    }
  },

  renderPortalTabs(role) {
    const navContainer = document.getElementById('portalTabsNav');
    const mobileBannerTitle = document.getElementById('activePortalTitleMobile');

    if (!navContainer) return;

    if (role === 'CITIZEN') {
      if (mobileBannerTitle) mobileBannerTitle.textContent = 'Citizen & Traveler Safety Portal';

      // Clean wrapped grid/flex layout - ZERO horizontal scrolling
      navContainer.innerHTML = `
        <button onclick="App.switchTab('citizen-sos')" class="tab-btn ${this.activeTab === 'citizen-sos' ? 'bg-red-600 text-white shadow-lg' : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-radiation text-sm animate-pulse"></i><span>🚨 Emergency SOS</span>
        </button>
        <button onclick="App.switchTab('dangerous-places')" class="tab-btn ${this.activeTab === 'dangerous-places' ? 'bg-red-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-triangle-exclamation text-amber-500 animate-pulse"></i><span>⚠️ Danger Zones</span>
        </button>
        <button onclick="App.switchTab('map')" class="tab-btn ${this.activeTab === 'map' ? 'bg-sky-500 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-map-location-dot"></i><span>🗺️ Command Map</span>
        </button>
        <button onclick="App.switchTab('firstaid')" class="tab-btn ${this.activeTab === 'firstaid' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-heart-pulse text-rose-500"></i><span>💓 CPR & First-Aid</span>
        </button>
        <button onclick="App.switchTab('checklist')" class="tab-btn ${this.activeTab === 'checklist' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-suitcase-rolling text-sky-500"></i><span>🎒 Trip Checklist</span>
        </button>
        <button onclick="App.switchTab('info-hub')" class="tab-btn ${this.activeTab === 'info-hub' ? 'bg-amber-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-circle-info text-amber-500"></i><span>💡 Info & Tips</span>
        </button>
        <button onclick="App.switchTab('manuals')" class="tab-btn ${this.activeTab === 'manuals' ? 'bg-slate-700 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-book-bookmark text-amber-500"></i><span>📖 72h Manuals</span>
        </button>
      `;

      if (!['citizen-sos', 'dangerous-places', 'map', 'firstaid', 'checklist', 'manuals', 'info-hub'].includes(this.activeTab)) {
        this.activeTab = 'citizen-sos';
      }

    } else if (role === 'RESCUE') {
      if (mobileBannerTitle) mobileBannerTitle.textContent = 'Hero Rescue Command Portal';

      navContainer.innerHTML = `
        <button onclick="App.switchTab('rescue-telemetry')" class="tab-btn ${this.activeTab === 'rescue-telemetry' ? 'bg-red-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-headset text-red-500"></i><span>🚨 Live SOS Feed</span>
        </button>
        <button onclick="App.switchTab('dangerous-places')" class="tab-btn ${this.activeTab === 'dangerous-places' ? 'bg-red-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-shield-virus text-amber-500"></i><span>⚠️ Disaster Zones</span>
        </button>
        <button onclick="App.switchTab('map')" class="tab-btn ${this.activeTab === 'map' ? 'bg-sky-500 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-map-location-dot"></i><span>🗺️ Incident Map</span>
        </button>
        <button onclick="App.switchTab('rescue-inventory')" class="tab-btn ${this.activeTab === 'rescue-inventory' ? 'bg-amber-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-boxes-packing text-amber-500"></i><span>📦 Field Stock</span>
        </button>
        <button onclick="App.switchTab('rescue-shelters')" class="tab-btn ${this.activeTab === 'rescue-shelters' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-campground text-emerald-500"></i><span>⛺ Relief Camps</span>
        </button>
        <button onclick="App.switchTab('rescue-research')" class="tab-btn ${this.activeTab === 'rescue-research' ? 'bg-purple-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-microscope text-purple-500"></i><span>🔬 Analytics</span>
        </button>
        <button onclick="App.switchTab('db-logs')" class="tab-btn ${this.activeTab === 'db-logs' ? 'bg-blue-600 text-white shadow-lg' : 'bg-sky-100 text-slate-700 hover:bg-sky-200'} px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 shadow-sm">
          <i class="fa-solid fa-database text-blue-500"></i><span>📊 SQL Logs</span>
        </button>
      `;

      if (!['rescue-telemetry', 'dangerous-places', 'map', 'rescue-inventory', 'rescue-shelters', 'rescue-research', 'db-logs'].includes(this.activeTab)) {
        this.activeTab = 'rescue-telemetry';
      }
    }

    this.switchTab(this.activeTab);
  },

  /**
   * Movable / Draggable Floating Corner Navigation Arrows
   * W3C Pointer Capture • Fully mobile touch optimized • Tap never blocked
   */
  initDraggableCornerNav() {
    const widget = document.getElementById('cornerNavWidget');
    const btnPrev = document.getElementById('btnCornerPrev');
    const btnNext = document.getElementById('btnCornerNext');

    if (!widget) return;

    // Restore saved position if available with strict screen bounds
    const clampWidget = () => {
      const maxL = Math.max(8, window.innerWidth - (widget.offsetWidth || 110) - 8);
      const maxT = Math.max(8, window.innerHeight - (widget.offsetHeight || 50) - 8);
      const currentRect = widget.getBoundingClientRect();
      const safeL = Math.min(Math.max(8, currentRect.left), maxL);
      const safeT = Math.min(Math.max(8, currentRect.top), maxT);
      widget.style.left = safeL + 'px';
      widget.style.top = safeT + 'px';
      widget.style.right = 'auto';
    };

    try {
      const savedPos = JSON.parse(localStorage.getItem('tripsafe_nav_pos'));
      if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
        const maxL = Math.max(8, window.innerWidth - (widget.offsetWidth || 110) - 8);
        const maxT = Math.max(8, window.innerHeight - (widget.offsetHeight || 50) - 8);
        widget.style.left = Math.min(Math.max(8, savedPos.left), maxL) + 'px';
        widget.style.top = Math.min(Math.max(8, savedPos.top), maxT) + 'px';
        widget.style.right = 'auto';
      }
    } catch (e) {}

    window.addEventListener('resize', clampWidget);

    let isDragging = false;
    let startX = 0, startY = 0;
    let startLeft = 0, startTop = 0;
    let activePointerId = null;

    widget.addEventListener('pointerdown', (e) => {
      // If clicking directly on Prev or Next button, do not start drag
      if (e.target.closest('#btnCornerPrev') || e.target.closest('#btnCornerNext')) {
        return;
      }
      isDragging = true;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      const rect = widget.getBoundingClientRect();
      startLeft = rect.left;
      startTop = rect.top;
      widget.style.transition = 'none';
      try {
        widget.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    widget.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const minX = 8;
      const maxX = Math.max(minX, window.innerWidth - widget.offsetWidth - 8);
      const minY = 8;
      const maxY = Math.max(minY, window.innerHeight - widget.offsetHeight - 8);

      const targetX = Math.min(Math.max(minX, startLeft + dx), maxX);
      const targetY = Math.min(Math.max(minY, startTop + dy), maxY);

      widget.style.left = `${targetX}px`;
      widget.style.top = `${targetY}px`;
      widget.style.right = 'auto';
    });

    const onPointerEnd = (e) => {
      if (!isDragging) return;
      isDragging = false;
      activePointerId = null;
      widget.style.transition = 'box-shadow 0.2s ease';
      try {
        if (widget.hasPointerCapture && widget.hasPointerCapture(e.pointerId)) {
          widget.releasePointerCapture(e.pointerId);
        }
      } catch (err) {}
      try {
        const rect = widget.getBoundingClientRect();
        localStorage.setItem('tripsafe_nav_pos', JSON.stringify({ left: rect.left, top: rect.top }));
      } catch (err) {}
    };

    widget.addEventListener('pointerup', onPointerEnd);
    widget.addEventListener('pointercancel', onPointerEnd);

    // Direct mobile touch drag handlers (100% reliable across all Android touchscreens)
    const handleTouchStart = (e) => {
      if (e.target.closest('#btnCornerPrev') || e.target.closest('#btnCornerNext')) return;
      const touch = e.touches[0];
      if (!touch) return;
      isDragging = true;
      startX = touch.clientX;
      startY = touch.clientY;
      const rect = widget.getBoundingClientRect();
      startLeft = rect.left;
      startTop = rect.top;
      widget.style.transition = 'none';
    };

    const handleTouchMove = (e) => {
      if (!isDragging) return;
      const touch = e.touches[0];
      if (!touch) return;
      e.preventDefault();
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      const minX = 8;
      const maxX = Math.max(minX, window.innerWidth - widget.offsetWidth - 8);
      const minY = 8;
      const maxY = Math.max(minY, window.innerHeight - widget.offsetHeight - 8);

      const targetX = Math.min(Math.max(minX, startLeft + dx), maxX);
      const targetY = Math.min(Math.max(minY, startTop + dy), maxY);

      widget.style.left = `${targetX}px`;
      widget.style.top = `${targetY}px`;
      widget.style.right = 'auto';
    };

    const handleTouchEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      widget.style.transition = 'box-shadow 0.2s ease';
      try {
        const rect = widget.getBoundingClientRect();
        localStorage.setItem('tripsafe_nav_pos', JSON.stringify({ left: rect.left, top: rect.top }));
      } catch (err) {}
    };

    widget.addEventListener('touchstart', handleTouchStart, { passive: false });
    widget.addEventListener('touchmove', handleTouchMove, { passive: false });
    widget.addEventListener('touchend', handleTouchEnd);
    widget.addEventListener('touchcancel', handleTouchEnd);


    // Single click handler for navigation buttons with stopPropagation
    if (btnPrev) {
      btnPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        App.navPreviousTab();
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', (e) => {
        e.stopPropagation();
        App.navNextTab();
      });
    }
  },

  /**
   * Corner Navigation: Previous Tab (Back Button)
   */
  navPreviousTab() {
    const citizenTabs = ['citizen-sos', 'dangerous-places', 'map', 'firstaid', 'checklist', 'info-hub', 'manuals'];
    const rescueTabs = ['rescue-telemetry', 'dangerous-places', 'map', 'rescue-inventory', 'rescue-shelters', 'rescue-research', 'db-logs'];
    const currentList = AuthManager.currentRole === 'RESCUE' ? rescueTabs : citizenTabs;
    let idx = currentList.indexOf(this.activeTab);
    if (idx === -1) idx = 0;
    const prevIdx = (idx - 1 + currentList.length) % currentList.length;
    this.switchTab(currentList[prevIdx]);
  },

  /**
   * Corner Navigation: Next Tab (Forth Button)
   */
  navNextTab() {
    const citizenTabs = ['citizen-sos', 'dangerous-places', 'map', 'firstaid', 'checklist', 'info-hub', 'manuals'];
    const rescueTabs = ['rescue-telemetry', 'dangerous-places', 'map', 'rescue-inventory', 'rescue-shelters', 'rescue-research', 'db-logs'];
    const currentList = AuthManager.currentRole === 'RESCUE' ? rescueTabs : citizenTabs;
    let idx = currentList.indexOf(this.activeTab);
    if (idx === -1) idx = 0;
    const nextIdx = (idx + 1) % currentList.length;
    this.switchTab(currentList[nextIdx]);
  },

  switchTab(tabId) {
    this.activeTab = tabId;

    // Hide all dashboard tabs
    document.querySelectorAll('.dashboard-tab').forEach(tab => {
      tab.classList.add('hidden');
      tab.classList.remove('tab-entrance-active');
    });

    // Show target tab
    const target = document.getElementById(`tab-${tabId}`);
    if (target) {
      target.classList.remove('hidden');
      void target.offsetWidth;
      target.classList.add('tab-entrance-active');
    }

    // Update active tab button highlight
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const onclickAttr = btn.getAttribute('onclick');
      if (onclickAttr && onclickAttr.includes(`'${tabId}'`)) {
        btn.classList.add('shadow-lg', 'scale-105');
        if (tabId === 'citizen-sos' || tabId === 'dangerous-places') {
          btn.className = `tab-btn bg-red-600 text-white shadow-lg px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-1.5`;
        } else {
          btn.className = `tab-btn bg-sky-600 text-white shadow-lg px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5`;
        }
      } else {
        btn.classList.remove('shadow-lg', 'scale-105');
        btn.className = `tab-btn bg-sky-100 text-slate-700 hover:bg-sky-200 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center space-x-1.5`;
      }
    });

    // Trigger tab specific actions & manage simulation lifecycles
    if (tabId === 'map') {
      setTimeout(() => {
        MapEngine.init();
        if (MapEngine.map) MapEngine.map.invalidateSize();
      }, 100);
    } else if (tabId === 'citizen-sos' || tabId === 'rescue-telemetry') {
      SosManager.init();
    } else if (tabId === 'dangerous-places') {
      if (window.DangerousPlacesManager) DangerousPlacesManager.init();
    } else if (tabId === 'rescue-research') {
      if (window.ResearchManager) ResearchManager.startSeismicSimulation();
    } else if (tabId === 'db-logs') {
      this.fetchDbLogs();
    }

    // Stop background CPU simulations if leaving research tab
    if (tabId !== 'rescue-research' && window.ResearchManager) {
      ResearchManager.stopSeismicSimulation();
    }

    // Scroll to top cleanly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // --- DIRECT APK DOWNLOAD & QR SHARE MODAL ---
  openDirectDownloadModal() {
    const modal = document.getElementById('directDownloadModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  },

  closeDirectDownloadModal() {
    const modal = document.getElementById('directDownloadModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  copyDirectApkLink(link) {
    const targetLink = link || (window.location.origin + '/tripsafe.apk');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(targetLink).then(() => {
        const toast = document.getElementById('copyDirectLinkToast');
        if (toast) {
          toast.classList.remove('hidden');
          setTimeout(() => toast.classList.add('hidden'), 2500);
        }
      }).catch(() => {
        prompt("Copy direct APK link:", targetLink);
      });
    } else {
      prompt("Copy direct APK link:", targetLink);
    }
  },

  // --- HELP & INTERACTIVE USER GUIDE MODAL ---
  openHelpModal() {
    const modal = document.getElementById('appHelpModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  },

  closeHelpModal() {
    const modal = document.getElementById('appHelpModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  switchHelpTopic(topicId) {
    document.querySelectorAll('.help-topic-btn').forEach(btn => {
      btn.classList.remove('bg-amber-600', 'text-white', 'shadow-md');
      btn.classList.add('bg-slate-100', 'text-slate-700');
    });
    const activeBtn = document.getElementById(`helpBtn-${topicId}`);
    if (activeBtn) {
      activeBtn.classList.remove('bg-slate-100', 'text-slate-700');
      activeBtn.classList.add('bg-amber-600', 'text-white', 'shadow-md');
    }

    document.querySelectorAll('.help-topic-content').forEach(c => c.classList.add('hidden'));
    const targetContent = document.getElementById(`helpContent-${topicId}`);
    if (targetContent) {
      targetContent.classList.remove('hidden');
    }
  },

  // --- OFFLINE EMERGENCY MEDICAL VAULT ---
  openMedicalVaultModal() {
    const profile = StorageManager.getMedicalProfile();
    const rel = StorageManager.getRelativeContact();

    const bloodInput = document.getElementById('vaultBloodGroup');
    const allergiesInput = document.getElementById('vaultAllergies');
    const medsInput = document.getElementById('vaultMeds');
    const notesInput = document.getElementById('vaultNotes');
    const docNameInput = document.getElementById('vaultDocName');
    const docPhoneInput = document.getElementById('vaultDocPhone');

    if (bloodInput) bloodInput.value = profile.bloodGroup || 'O+';
    if (allergiesInput) allergiesInput.value = profile.allergies || '';
    if (medsInput) medsInput.value = profile.medications || '';
    if (notesInput) notesInput.value = profile.emergencyNotes || '';
    if (docNameInput) docNameInput.value = profile.doctorName || '';
    if (docPhoneInput) docPhoneInput.value = profile.doctorPhone || '';

    const modal = document.getElementById('offlineMedicalVaultModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  },

  closeMedicalVaultModal() {
    const modal = document.getElementById('offlineMedicalVaultModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  saveMedicalVaultFromUI() {
    const bloodInput = document.getElementById('vaultBloodGroup');
    const allergiesInput = document.getElementById('vaultAllergies');
    const medsInput = document.getElementById('vaultMeds');
    const notesInput = document.getElementById('vaultNotes');
    const docNameInput = document.getElementById('vaultDocName');
    const docPhoneInput = document.getElementById('vaultDocPhone');

    const profileObj = {
      bloodGroup: bloodInput ? bloodInput.value.trim() : 'O+',
      allergies: allergiesInput ? allergiesInput.value.trim() : 'None',
      medications: medsInput ? medsInput.value.trim() : 'None',
      emergencyNotes: notesInput ? notesInput.value.trim() : '',
      doctorName: docNameInput ? docNameInput.value.trim() : '',
      doctorPhone: docPhoneInput ? docPhoneInput.value.trim() : ''
    };

    StorageManager.saveMedicalProfile(profileObj);
    this.closeMedicalVaultModal();
    if (window.NetworkSyncEngine) {
      NetworkSyncEngine.showToast('✅ Offline Medical ID & Emergency Vault Saved!', 'success');
    }
  },

  async fetchDbLogs() {
    const container = document.getElementById('dbLogsContainer');
    if (!container) return;
    
    const localLogins = StorageManager.getLoginRecords();
    
    let serverLogins = [];
    try {
      if (window.ApiClient) {
        const data = await window.ApiClient.getStats();
        if (data && data.recentLogins) serverLogins = data.recentLogins;
      } else {
        const res = await fetch('http://localhost:3000/api/stats', { signal: AbortSignal.timeout(1200) });
        if (res.ok) {
          const data = await res.json();
          if (data && data.recentLogins) serverLogins = data.recentLogins;
        }
      }
    } catch (e) {}

    const combinedLogins = serverLogins.length > 0 ? serverLogins : localLogins;
    
    let html = `
      <div class="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 p-4 rounded-2xl mb-4 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
        <div>
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span class="font-bold text-blue-900 text-sm">Database System: Active & Persistent</span>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">All login entries and emergency bypass events are permanently stored on-device and in SQL database.</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs font-mono font-bold bg-blue-600 text-white px-3 py-1.5 rounded-xl shadow-sm">
            Total Logins: ${combinedLogins.length}
          </span>
          <button onclick="App.clearDatabaseLogins()" class="text-[11px] font-bold text-slate-500 hover:text-red-600 bg-white border border-slate-200 px-2 py-1 rounded-lg transition">
            Clear Logs
          </button>
        </div>
      </div>

      <div class="overflow-x-auto rounded-2xl border border-sky-200 shadow-sm">
        <table class="min-w-full bg-white text-xs">
          <thead class="bg-sky-100/80 text-sky-900 font-bold uppercase tracking-wider">
            <tr>
              <th class="py-2.5 px-3 text-left">Record ID</th>
              <th class="py-2.5 px-3 text-left">User / Account</th>
              <th class="py-2.5 px-3 text-left">Phone</th>
              <th class="py-2.5 px-3 text-left">Role</th>
              <th class="py-2.5 px-3 text-left">Time Logged</th>
              <th class="py-2.5 px-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-sky-100 text-slate-700">
    `;

    if (combinedLogins.length > 0) {
      combinedLogins.forEach(log => {
        const isBypass = log.status === 'BYPASS_LOGIN';
        const statusBadge = isBypass 
          ? '<span class="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-bold">EMERGENCY BYPASS</span>'
          : '<span class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">VERIFIED</span>';

        html += `
          <tr class="hover:bg-sky-50/50 transition">
            <td class="py-2.5 px-3 font-mono font-semibold text-slate-500">#${log.id}</td>
            <td class="py-2.5 px-3 font-bold text-slate-900">${log.username}</td>
            <td class="py-2.5 px-3 font-mono text-slate-600">${log.phone || 'N/A'}</td>
            <td class="py-2.5 px-3">
              <span class="${log.role === 'RESCUE' ? 'bg-red-100 text-red-700' : 'bg-sky-100 text-sky-700'} px-2 py-0.5 rounded text-[11px] font-bold">
                ${log.role}
              </span>
            </td>
            <td class="py-2.5 px-3 text-slate-500">${new Date(log.login_time).toLocaleString()}</td>
            <td class="py-2.5 px-3">${statusBadge}</td>
          </tr>
        `;
      });
    } else {
      html += `<tr><td colspan="6" class="py-6 text-center text-slate-400 italic">No login records found in database yet.</td></tr>`;
    }

    html += `</tbody></table></div>`;
    container.innerHTML = html;
  },

  async clearDatabaseLogins() {
    if (confirm('Are you sure you want to clear the stored database login records?')) {
      StorageManager.clearLoginRecords();
      if (window.ApiClient) {
        try { await window.ApiClient.clearLogins(); } catch (e) {}
      }
      this.fetchDbLogs();
      NetworkSyncEngine.showToast('Database login records cleared.', 'success');
    }
  },

  async openBackendSettingsModal() {
    const modal = document.getElementById('backendSettingsModal');
    if (!modal) return;
    
    const input = document.getElementById('customBackendUrlInput');
    const currentUrlSpan = document.getElementById('backendModalCurrentUrl');
    const connSpan = document.getElementById('backendModalConnStatus');
    
    const currentBase = window.ApiClient ? window.ApiClient.getBaseUrl() : 'http://localhost:3000';
    if (input) input.value = currentBase;
    if (currentUrlSpan) currentUrlSpan.textContent = currentBase;

    if (connSpan) {
      if (window.ApiClient && window.ApiClient.isBackendConnected) {
        connSpan.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> ONLINE (Connected)';
        connSpan.className = 'font-bold text-emerald-400 flex items-center gap-1.5';
      } else {
        connSpan.innerHTML = '<span class="w-2 h-2 rounded-full bg-sky-400 animate-spin"></span> Checking connection...';
        connSpan.className = 'font-bold text-sky-400 flex items-center gap-1.5';
      }
    }

    modal.classList.remove('hidden');

    // Run immediate live check on modal open
    if (window.ApiClient) {
      try {
        const health = await window.ApiClient.getHealth();
        window.ApiClient.isBackendConnected = true;
        window.ApiClient.updateBackendStatusBadge(true, health);
        if (connSpan) {
          const driver = health && health.databaseDriver ? health.databaseDriver.toUpperCase() : 'SQLITE';
          connSpan.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> ONLINE (${driver})`;
          connSpan.className = 'font-bold text-emerald-400 flex items-center gap-1.5';
        }
      } catch (e) {
        window.ApiClient.isBackendConnected = false;
        window.ApiClient.updateBackendStatusBadge(false);
        if (connSpan) {
          connSpan.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-400"></span> OFFLINE (Local Mode)';
          connSpan.className = 'font-bold text-amber-400 flex items-center gap-1.5';
        }
      }
    }
  },

  closeBackendSettingsModal() {
    const modal = document.getElementById('backendSettingsModal');
    if (modal) modal.classList.add('hidden');
  },

  applyBackendPreset(url) {
    const input = document.getElementById('customBackendUrlInput');
    if (input) input.value = url;
    this.testAndSaveBackendUrl();
  },

  async testAndSaveBackendUrl() {
    const input = document.getElementById('customBackendUrlInput');
    const currentUrlSpan = document.getElementById('backendModalCurrentUrl');
    const connSpan = document.getElementById('backendModalConnStatus');
    if (!input || !input.value.trim()) return;

    const targetUrl = input.value.trim().replace(/\/$/, '');
    if (currentUrlSpan) currentUrlSpan.textContent = targetUrl;
    if (connSpan) {
      connSpan.innerHTML = '<span class="w-2 h-2 rounded-full bg-sky-400 animate-spin"></span> Connecting...';
      connSpan.className = 'font-bold text-sky-400 flex items-center gap-1.5';
    }

    if (window.NetworkSyncEngine) {
      NetworkSyncEngine.showToast('Connecting to ' + targetUrl + '...', 'info');
    }

    if (window.ApiClient) {
      window.ApiClient.setBaseUrl(targetUrl);
      try {
        const health = await window.ApiClient.getHealth();
        window.ApiClient.isBackendConnected = true;
        window.ApiClient.updateBackendStatusBadge(true, health);
        const driver = health && health.databaseDriver ? health.databaseDriver.toUpperCase() : 'SQLITE';
        if (connSpan) {
          connSpan.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> ONLINE (${driver})`;
          connSpan.className = 'font-bold text-emerald-400 flex items-center gap-1.5';
        }
        if (window.NetworkSyncEngine) {
          NetworkSyncEngine.showToast(`✅ Connected to Backend (${driver})!`, 'success');
        }
        await window.ApiClient.syncAllFromBackend();
      } catch (e) {
        window.ApiClient.isBackendConnected = false;
        window.ApiClient.updateBackendStatusBadge(false);
        if (connSpan) {
          connSpan.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-400"></span> OFFLINE (Unreachable)';
          connSpan.className = 'font-bold text-amber-400 flex items-center gap-1.5';
        }
        if (window.NetworkSyncEngine) {
          NetworkSyncEngine.showToast('⚠️ Could not connect to ' + targetUrl + '. Saved for auto-retry.', 'warning');
        }
      }
    }
  },

  async triggerFullBackendSync() {
    if (window.ApiClient) {
      if (window.NetworkSyncEngine) {
        NetworkSyncEngine.showToast('Synchronizing all records from SQLite database...', 'info');
      }
      try {
        const ok = await window.ApiClient.syncAllFromBackend();
        if (ok) {
          if (window.NetworkSyncEngine) {
            NetworkSyncEngine.showToast('✅ Database Synchronization Complete!', 'success');
          }
        } else {
          if (window.NetworkSyncEngine) {
            NetworkSyncEngine.showToast('⚠️ Backend not reachable. Operating with offline cache.', 'warning');
          }
        }
      } catch (e) {
        if (window.NetworkSyncEngine) {
          NetworkSyncEngine.showToast('⚠️ Sync failed: ' + (e.message || 'Server error'), 'warning');
        }
      }
      this.closeBackendSettingsModal();
    }
  }
};

window.App = App;

// Bootstrap on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

