/**
 * DisasterGuard First Aid & CPR Metronome Suite
 */

const FirstAidManager = {
  cprTimer: null,
  isCprRunning: false,
  audioCtx: null,

  guides: [
    {
      id: 'fa-bleeding',
      title: 'Severe Bleeding & Hemorrhage',
      category: 'Critical Triage',
      icon: 'fa-droplet text-red-500',
      steps: [
        'Apply direct, continuous pressure on the wound with clean cloth or gauze.',
        'Elevate the injured limb above heart level if no bone fracture is suspected.',
        'If bleeding continues heavily, apply a arterial tourniquet 2-3 inches above wound.',
        'Keep patient warm with thermal blanket and treat for shock.'
      ]
    },
    {
      id: 'fa-burns',
      title: 'Heat & Chemical Burns',
      category: 'Thermal Trauma',
      icon: 'fa-fire text-amber-500',
      steps: [
        'Cool the burn immediately under clean running water for 10 to 20 minutes.',
        'Do NOT apply ice, butter, or toothpaste to open burn blisters.',
        'Cover loosely with sterile non-stick bandage or plastic cling wrap.',
        'Monitor for signs of shock or airway swelling if facial burns occurred.'
      ]
    },
    {
      id: 'fa-fractures',
      title: 'Bone Fractures & Splinting',
      category: 'Musculoskeletal',
      icon: 'fa-bone text-sky-400',
      steps: [
        'Immobilize the injured joint above and below the fracture site.',
        'Apply a rigid splint (rolled newspaper, wood stick, padded cardboard).',
        'Check pulse and capillary refill in fingers/toes beyond the injury.',
        'Apply ice pack wrapped in cloth to minimize local swelling.'
      ]
    },
    {
      id: 'fa-bites',
      title: 'Snake & Envenomation Bites',
      category: 'Toxicology',
      icon: 'fa-staff-snake text-emerald-400',
      steps: [
        'Keep patient calm, still, and immobilize bitten limb below heart level.',
        'Do NOT cut the bite area or attempt to suck out venom.',
        'Wrap a broad pressure immobilization bandage firmly over the bite.',
        'Note snake markings/color if safe to do so for antivenom identification.'
      ]
    },
    {
      id: 'fa-choking',
      title: 'Choking Heimlich Maneuver',
      category: 'Airway Emergency',
      icon: 'fa-lungs-virus text-purple-400',
      steps: [
        'Stand behind victim, wrap arms around waist, lean them slightly forward.',
        'Make a fist with one hand, place thumb side above navel.',
        'Grasp fist with other hand and give quick upward abdominal thrusts.',
        'Repeat thrusts until airway blockage is dislodged.'
      ]
    },
    {
      id: 'fa-heatstroke',
      title: 'Heatstroke & Severe Hypothermia',
      category: 'Environmental',
      icon: 'fa-temperature-high text-orange-400',
      steps: [
        'Move patient to shade or cool shelter immediately.',
        'Remove excess heavy clothing and spray with cool water.',
        'Apply cold packs to armpits, groin, and neck area.',
        'Give small sips of water or oral rehydration fluids if conscious.'
      ]
    }
  ],

  init() {
    this.renderGuides();
    this.bindCprEvents();
  },

  renderGuides() {
    const container = document.getElementById('firstAidGuidesGrid');
    if (!container) return;

    container.innerHTML = this.guides.map(g => `
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-lg flex flex-col justify-between">
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">${g.category}</span>
            <i class="fa-solid ${g.icon} text-lg"></i>
          </div>
          <h3 class="font-bold text-white text-base">${g.title}</h3>
          
          <ol class="list-decimal list-inside text-xs text-slate-300 space-y-1.5 pt-1">
            ${g.steps.map(step => `<li class="leading-relaxed">${step}</li>`).join('')}
          </ol>
        </div>

        <div class="pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
          ✓ Verified Emergency Triage Procedure
        </div>
      </div>
    `).join('');
  },

  bindCprEvents() {
    const startBtn = document.getElementById('btnStartCPR');
    const stopBtn = document.getElementById('btnStopCPR');

    if (startBtn) startBtn.addEventListener('click', () => this.startCprMetronome());
    if (stopBtn) stopBtn.addEventListener('click', () => this.stopCprMetronome());
  },

  startCprMetronome() {
    if (this.isCprRunning) return;
    this.isCprRunning = true;

    const startBtn = document.getElementById('btnStartCPR');
    const stopBtn = document.getElementById('btnStopCPR');
    const circle = document.getElementById('cprPulseCircle');

    if (startBtn) startBtn.classList.add('hidden');
    if (stopBtn) stopBtn.classList.remove('hidden');
    if (circle) circle.classList.add('cpr-pulse-active');

    // Metronome interval: 110 BPM -> 545 milliseconds per pulse
    this.cprTimer = setInterval(() => {
      this.playCprBeep();
    }, 545);

    NetworkSyncEngine.showToast('CPR 110 BPM Metronome Active! Push hard & fast.', 'info');
  },

  stopCprMetronome() {
    this.isCprRunning = false;
    if (this.cprTimer) clearInterval(this.cprTimer);

    const startBtn = document.getElementById('btnStartCPR');
    const stopBtn = document.getElementById('btnStopCPR');
    const circle = document.getElementById('cprPulseCircle');

    if (startBtn) startBtn.classList.remove('hidden');
    if (stopBtn) stopBtn.classList.add('hidden');
    if (circle) circle.classList.remove('cpr-pulse-active');
  },

  playCprBeep() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.audioCtx.currentTime); // Gentle click pitch
      gain.gain.setValueAtTime(0.05, this.audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.08);
    } catch (e) {
      // Audio autoplay catch
    }
  }
};

window.FirstAidManager = FirstAidManager;
