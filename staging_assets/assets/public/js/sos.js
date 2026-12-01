/**
 * DisasterGuard SOS & Distress Telemetry Module
 * Handles SOS broadcast, direct emergency calling (112 and relative),
 * automated SMS help message dispatch, and rescue team live response feed.
 */

const SosManager = {
  currentFilter: 'ALL',
  audioCtx: null,
  currentLat: 28.6139,
  currentLng: 77.2090,

  init() {
    this.bindEvents();
    this.fetchUserGps();
    this.loadRelativeContact();
    this.renderSosFeeds();
  },

  bindEvents() {
    const triggerSosBtn = document.getElementById('btnTriggerSOS');
    if (triggerSosBtn) {
      triggerSosBtn.addEventListener('click', () => this.dispatchSosSignal());
    }

    // Save Relative Contact Button
    const saveContactBtn = document.getElementById('btnSaveRelativeContact');
    if (saveContactBtn) {
      saveContactBtn.addEventListener('click', () => this.saveRelativeContactFromUI());
    }

    // Direct 112 call shortcut button
    const direct112Btn = document.getElementById('btnDirectCall112');
    if (direct112Btn) {
      direct112Btn.addEventListener('click', () => {
        window.location.href = 'tel:112';
      });
    }

    // Filter Buttons in Rescue Telemetry Console
    const filterBtns = document.querySelectorAll('.sos-filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => {
          b.classList.remove('active', 'bg-red-600', 'text-white');
          b.classList.add('bg-slate-800', 'text-slate-300');
        });
        const target = e.currentTarget;
        target.classList.add('active', 'bg-red-600', 'text-white');
        target.classList.remove('bg-slate-800', 'text-slate-300');

        this.currentFilter = target.getAttribute('data-filter') || 'ALL';
        this.renderSosFeeds();
      });
    });
  },

  loadRelativeContact() {
    const rel = StorageManager.getRelativeContact();
    const userPhone = StorageManager.getUserPhone();

    const nameInput = document.getElementById('relativeNameInput');
    const phoneInput = document.getElementById('relativePhoneInput');
    const userPhoneInput = document.getElementById('userPhoneInput');
    const displayCard = document.getElementById('currentRelativeDisplay');

    if (nameInput && rel.name) nameInput.value = rel.name;
    if (phoneInput && rel.phone) phoneInput.value = rel.phone;
    if (userPhoneInput && userPhone) userPhoneInput.value = userPhone;

    if (displayCard) {
      displayCard.innerHTML = `
        <div class="flex items-center justify-between">
          <div>
            <div class="text-[10px] text-slate-500 uppercase font-mono">Connected Relative</div>
            <div class="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <i class="fa-solid fa-heart text-red-400"></i> ${rel.name || 'Emergency Contact'}
            </div>
            <div class="text-xs text-red-700 font-mono">${rel.phone || '112'}</div>
          </div>
          <a href="tel:${rel.phone || '112'}" class="bg-red-600 hover:bg-red-700 border border-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition">
            <i class="fa-solid fa-phone"></i> Test Call
          </a>
        </div>
      `;
    }
  },

  saveRelativeContactFromUI() {
    const nameInput = document.getElementById('relativeNameInput');
    const phoneInput = document.getElementById('relativePhoneInput');
    const userPhoneInput = document.getElementById('userPhoneInput');

    const name = nameInput ? nameInput.value.trim() : 'Emergency Contact';
    const phone = phoneInput ? phoneInput.value.trim() : '112';
    const userPhone = userPhoneInput ? userPhoneInput.value.trim() : '+91 9876543210';

    if (!phone) {
      NetworkSyncEngine.showToast('Please enter a valid phone number for your relative.', 'warning');
      return;
    }

    StorageManager.saveRelativeContact({ name: name || 'Family Contact', phone });
    StorageManager.saveUserPhone(userPhone);

    this.loadRelativeContact();
    NetworkSyncEngine.showToast('✅ Relative & Personal Emergency Contact Saved!', 'success');
  },

  fetchUserGps() {
    const coordsDisplay = document.getElementById('gpsCoordsDisplay');
    const statusText = document.getElementById('gpsStatusText');

    if (!navigator.geolocation) {
      if (statusText) statusText.textContent = 'GPS Unavailable (Manual Coords Active)';
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        this.currentLat = latitude;
        this.currentLng = longitude;

        if (statusText) statusText.textContent = 'GPS Position Locked';
        if (coordsDisplay) coordsDisplay.textContent = `Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`;
      },
      (err) => {
        console.warn('GPS position error:', err);
        this.currentLat = 28.6139 + (Math.random() - 0.5) * 0.02;
        this.currentLng = 77.2090 + (Math.random() - 0.5) * 0.02;
        if (statusText) statusText.textContent = 'GPS Signal Weak (Estimated Grid)';
        if (coordsDisplay) coordsDisplay.textContent = `Lat: ${this.currentLat.toFixed(5)}, Lng: ${this.currentLng.toFixed(5)}`;
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  },

  dispatchSosSignal() {
    const category = document.getElementById('sosCategory')?.value || 'General Urgent Evacuation';
    const severity = document.getElementById('sosSeverity')?.value || 'CRITICAL';
    const people = parseInt(document.getElementById('sosPeopleCount')?.value || '1', 10);
    const notes = document.getElementById('sosNotes')?.value.trim() || '';
    const userName = (AuthManager.currentUser && AuthManager.currentUser.name) ? AuthManager.currentUser.name : 'Citizen in Distress';
    
    // Relative contact & personal phone
    const rel = StorageManager.getRelativeContact();
    const userPhone = document.getElementById('userPhoneInput')?.value.trim() || StorageManager.getUserPhone() || '+91 9876543210';
    const relPhone = rel.phone || '112';

    const alertId = 'sos-' + Date.now().toString().slice(-6);
    const lat = this.currentLat || 28.6139;
    const lng = this.currentLng || 77.2090;

    const sosObj = {
      id: alertId,
      name: userName,
      phone: userPhone,
      relativeName: rel.name || 'Relative',
      relativePhone: relPhone,
      category,
      severity,
      people,
      notes,
      lat,
      lng,
      status: 'PENDING',
      timestamp: new Date().toISOString()
    };

    // Save alert to database and broadcast to rescue team
    StorageManager.saveSosAlert(sosObj);
    NetworkSyncEngine.broadcast('NEW_SOS_ALERT', sosObj);
    if (window.ApiClient) {
      window.ApiClient.createSosAlert(sosObj).catch((e) => {
        console.warn('Backend offline, queued SOS alert locally:', e);
        StorageManager.addToOfflineQueue({ action: 'CREATE_SOS', payload: sosObj });
      });
    }

    this.playBeepSound();
    this.renderSosFeeds();
    if (window.MapEngine) window.MapEngine.refreshMapMarkers();

    // Prepare SMS message for 112 and relative
    const mapsLink = `https://maps.google.com/?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
    const smsMessage = encodeURIComponent(
      `🚨 EMERGENCY SOS ALERT! I need immediate rescue! Name: ${userName}, Phone: ${userPhone}, GPS: ${lat.toFixed(5)},${lng.toFixed(5)}. Map: ${mapsLink}. Category: ${category}. Stranded: ${people} person(s). Note: ${notes || 'Immediate help requested'}`
    );

    // Show instant Emergency Action Modal on screen
    this.showEmergencyActionModal(sosObj, smsMessage, relPhone);

    // DIRECT CALL: Immediately trigger call to relative or 112 without prompting
    const targetCall = relPhone && relPhone !== '112' ? relPhone : '112';
    try {
      window.location.href = `tel:${targetCall}`;
    } catch (e) {
      console.warn('Call trigger:', e);
    }

    NetworkSyncEngine.showToast(`🚨 SOS Broadcasted! Name, Phone & GPS sent to Rescue Team!`, 'danger');
  },

  showEmergencyActionModal(sosObj, encodedSms, relPhone) {
    const existing = document.getElementById('emergencySosModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'emergencySosModal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in';
    modal.innerHTML = `
      <div class="bg-slate-900 border-2 border-red-600 rounded-3xl p-5 max-w-md w-full shadow-2xl space-y-4 text-center">
        
        <div class="w-16 h-16 bg-red-600/20 text-red-500 rounded-full flex items-center justify-center mx-auto text-3xl animate-pulse border border-red-500/50">
          <i class="fa-solid fa-triangle-exclamation"></i>
        </div>

        <div>
          <span class="bg-red-950 text-red-400 border border-red-800 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            SOS Signal Dispatched
          </span>
          <h3 class="text-xl font-extrabold text-white mt-2">HELP IS ON THE WAY</h3>
          <p class="text-xs text-slate-300 mt-1">
            Your name <strong>${sosObj.name}</strong>, phone <strong>${sosObj.phone}</strong>, and GPS coordinates <strong>(${sosObj.lat.toFixed(4)}, ${sosObj.lng.toFixed(4)})</strong> were instantly transmitted to the Rescue Command Team.
          </p>
        </div>

        <!-- Direct Instant Actions -->
        <div class="space-y-2 pt-2">
          <a href="tel:${relPhone}" class="w-full bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-950 text-sm">
            <i class="fa-solid fa-phone-volume text-lg"></i>
            <span>Call Connected Relative (${relPhone})</span>
          </a>

          <a href="tel:112" class="w-full bg-slate-800 hover:bg-slate-700 border border-red-500/40 text-red-400 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs">
            <i class="fa-solid fa-shield-halved"></i>
            <span>Call National Emergency (112)</span>
          </a>

          <a href="sms:112?body=${encodedSms}" class="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium py-2 px-4 rounded-xl flex items-center justify-center gap-2 text-xs">
            <i class="fa-solid fa-comment-sms text-amber-400"></i>
            <span>Send Direct SOS SMS to 112</span>
          </a>

          ${relPhone && relPhone !== '112' ? `
            <a href="sms:${relPhone}?body=${encodedSms}" class="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium py-2 px-4 rounded-xl flex items-center justify-center gap-2 text-xs">
              <i class="fa-solid fa-comment-sms text-emerald-400"></i>
              <span>Send SOS SMS to Relative (${relPhone})</span>
            </a>
          ` : ''}
        </div>

        <button onclick="document.getElementById('emergencySosModal').remove()" class="w-full bg-slate-950 hover:bg-slate-800 text-slate-400 font-semibold py-2 rounded-xl text-xs border border-slate-800 transition">
          Dismiss Window
        </button>
      </div>
    `;
    document.body.appendChild(modal);
  },

  onIncomingSosBroadcast(sosPayload) {
    this.playBeepSound();
    NetworkSyncEngine.showToast(`🚨 INCOMING CRITICAL SOS: ${sosPayload.category} from ${sosPayload.name} (${sosPayload.phone || 'No phone'})`, 'danger');
    this.renderSosFeeds();
    if (window.MapEngine) window.MapEngine.refreshMapMarkers();
  },

  renderSosFeeds() {
    this.renderMyCitizenHistory();
    this.renderRescueConsoleFeed();
  },

  // Renders citizen's own dispatch history
  renderMyCitizenHistory() {
    const container = document.getElementById('mySosHistoryList');
    if (!container) return;

    const allAlerts = StorageManager.getSosAlerts();
    const myName = AuthManager.currentUser ? AuthManager.currentUser.name : 'Citizen in Distress';
    const myAlerts = allAlerts.filter(a => a.name === myName);

    if (myAlerts.length === 0) {
      container.innerHTML = `<div class="text-center py-6 text-xs text-slate-500 italic">No active distress signals dispatched yet.</div>`;
      return;
    }

    container.innerHTML = myAlerts.map(a => {
      let statusBadge = '<span class="bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded text-[10px] font-bold">PENDING RESCUE</span>';
      if (a.status === 'EN_ROUTE') statusBadge = '<span class="bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">RESCUE TEAM EN ROUTE</span>';
      if (a.status === 'RESOLVED') statusBadge = '<span class="bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">RESCUED / RESOLVED</span>';

      return `
        <div class="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="font-bold text-white">${a.category}</span>
            ${statusBadge}
          </div>
          <div class="text-slate-400 text-[11px]">${a.notes || 'No extra notes.'}</div>
          <div class="flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Stranded: ${a.people} person(s)</span>
            <span>Phone: ${a.phone || 'N/A'}</span>
          </div>
          <div class="flex items-center justify-between text-[10px] text-slate-500 pt-1 font-mono border-t border-slate-900">
            <span class="text-emerald-400">GPS: ${a.lat.toFixed(4)}, ${a.lng.toFixed(4)}</span>
            <span>${new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      `;
    }).join('');
  },

  // Renders the Rescue Console SOS feed
  renderRescueConsoleFeed() {
    const container = document.getElementById('rescueTelemetryFeed');
    if (!container) return;

    let alerts = StorageManager.getSosAlerts();

    if (this.currentFilter !== 'ALL') {
      alerts = alerts.filter(a => a.severity === this.currentFilter);
    }

    if (alerts.length === 0) {
      container.innerHTML = `<div class="col-span-2 text-center py-12 text-slate-500 text-sm italic">No SOS distress signals matching filter.</div>`;
      return;
    }

    container.innerHTML = alerts.map(a => {
      const isCritical = a.severity === 'CRITICAL';
      const borderClass = isCritical ? 'border-red-600/80 bg-red-950/20' : 'border-slate-800 bg-slate-900';

      return `
        <div class="${borderClass} border p-4 rounded-2xl space-y-3 shadow-lg relative">
          
          <div class="flex items-start justify-between">
            <div>
              <div class="flex items-center space-x-2">
                <span class="bg-red-950 text-red-400 border border-red-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">${a.severity}</span>
                <span class="text-xs text-slate-400 font-mono">${a.id}</span>
              </div>
              <h4 class="font-bold text-white text-sm mt-1">${a.category}</h4>
            </div>
            
            <div class="flex items-center space-x-1">
              <button onclick="SosManager.centerOnMap(${a.lat}, ${a.lng})" class="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-700 flex items-center space-x-1" title="Pinpoint on Map">
                <i class="fa-solid fa-crosshairs text-red-400"></i>
                <span>Map</span>
              </button>
            </div>
          </div>

          <!-- Victim Identification & Instant Call Direct -->
          <div class="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 space-y-1.5 text-xs">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-slate-500">Victim:</span>
                <strong class="text-white ml-1">${a.name}</strong>
                <span class="text-slate-400 text-[11px]">(${a.people} people)</span>
              </div>
              
              ${a.phone ? `
                <a href="tel:${a.phone}" class="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 shadow transition">
                  <i class="fa-solid fa-phone"></i>
                  <span>Call Victim (${a.phone})</span>
                </a>
              ` : `
                <span class="text-slate-500 text-[10px]">No direct phone</span>
              `}
            </div>

            ${a.relativePhone ? `
              <div class="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-900">
                <span>Emergency Relative: <strong class="text-slate-300">${a.relativeName || 'Family'}</strong></span>
                <a href="tel:${a.relativePhone}" class="text-red-400 hover:underline font-mono text-[10px]">
                  <i class="fa-solid fa-phone text-[9px]"></i> ${a.relativePhone}
                </a>
              </div>
            ` : ''}

            <div class="text-slate-400 text-[11px]"><span class="text-slate-500">Situation:</span> ${a.notes || 'Urgent evacuation needed'}</div>
            <div class="text-[11px] text-emerald-400 font-mono flex items-center justify-between">
              <span>GPS: ${a.lat.toFixed(5)}, ${a.lng.toFixed(5)}</span>
              <span>${new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>

          <!-- Status Workflow Buttons -->
          <div class="pt-2 border-t border-slate-800 flex items-center justify-between">
            <div class="text-[10px] text-slate-400 font-mono">
              Status: <strong class="text-amber-400 uppercase">${a.status}</strong>
            </div>
            
            <div class="flex items-center space-x-1.5">
              ${a.status !== 'EN_ROUTE' && a.status !== 'RESOLVED' ? `
                <button onclick="SosManager.updateStatus('${a.id}', 'EN_ROUTE')" class="bg-amber-600 hover:bg-amber-500 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition">
                  Dispatch Rescue
                </button>
              ` : ''}

              ${a.status !== 'RESOLVED' ? `
                <button onclick="SosManager.updateStatus('${a.id}', 'RESOLVED')" class="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold transition">
                  Mark Rescued
                </button>
              ` : `
                <span class="text-emerald-400 text-xs font-bold"><i class="fa-solid fa-check-double"></i> Resolved</span>
              `}
            </div>
          </div>

        </div>
      `;
    }).join('');
  },

  updateStatus(alertId, newStatus) {
    StorageManager.updateSosStatus(alertId, newStatus);
    NetworkSyncEngine.broadcast('SOS_STATUS_UPDATE', { alertId, newStatus });
    if (window.ApiClient) {
      window.ApiClient.updateSosStatus(alertId, newStatus).catch(() => {});
    }
    this.renderSosFeeds();
    if (window.MapEngine) window.MapEngine.refreshMapMarkers();
    NetworkSyncEngine.showToast(`SOS ${alertId} status updated to ${newStatus}`, 'success');
  },

  centerOnMap(lat, lng) {
    if (window.App) window.App.switchTab('map');
    setTimeout(() => {
      if (window.MapEngine && window.MapEngine.map) {
        window.MapEngine.map.setView([lat, lng], 16);
      }
    }, 200);
  },

  playBeepSound() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, this.audioCtx.currentTime); // High alarm pitch
      gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.3);
    } catch (e) {
      // Audio autoplay restrictions catch
    }
  }
};

window.SosManager = SosManager;
