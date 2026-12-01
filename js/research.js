/**
 * DisasterGuard Disaster Research & Environmental Analytics Module
 */

const ResearchManager = {
  seismicInterval: null,

  manuals: [
    {
      id: 'man-eq',
      title: 'Earthquake Survival Manual',
      category: 'Seismic Hazard',
      icon: 'fa-house-crack text-amber-500',
      dos: [
        'DROP to hands and knees under a sturdy table or desk.',
        'COVER your head and neck with your arms.',
        'HOLD ON until shaking stops completely.',
        'Stay indoors away from glass windows and tall bookshelves.'
      ],
      donts: [
        'Do NOT use elevators during or immediately after shaking.',
        'Do NOT run outside while building structure is actively shaking.'
      ]
    },
    {
      id: 'man-flood',
      title: 'Flash Flood & Inundation',
      category: 'Hydrological Hazard',
      icon: 'fa-water text-sky-400',
      dos: [
        'Move immediately to higher ground or upper floor levels.',
        'Disconnect electrical main power switches if safe to do so.',
        'Keep emergency radio and water purification kit ready.'
      ],
      donts: [
        'Do NOT drive or walk through moving floodwaters (6 inches can knock you down).',
        'Do NOT touch downed power lines immersed in water.'
      ]
    },
    {
      id: 'man-fire',
      title: 'Wildfire Evacuation Protocol',
      category: 'Thermal Hazard',
      icon: 'fa-fire-flame-curved text-red-500',
      dos: [
        'Wear N95 mask or wet cotton cloth over mouth and nose.',
        'Close all windows, vents, and interior doors to block draughts.',
        'Evacuate immediately along pre-planned emergency escape routes.'
      ],
      donts: [
        'Do NOT delay evacuation to collect non-essential personal items.',
        'Do NOT travel towards dense smoke plumes.'
      ]
    }
  ],

  init() {
    this.renderManuals();
    this.startSeismicSimulation();
  },

  renderManuals() {
    const container = document.getElementById('disasterManualsGrid');
    if (!container) return;

    container.innerHTML = this.manuals.map(m => `
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-lg flex flex-col justify-between">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">${m.category}</span>
            <i class="fa-solid ${m.icon} text-xl"></i>
          </div>
          <h3 class="font-bold text-white text-base">${m.title}</h3>

          <div class="space-y-2 text-xs">
            <div class="bg-emerald-950/40 border border-emerald-800/60 p-2.5 rounded-xl space-y-1">
              <div class="font-bold text-emerald-400 text-[11px] flex items-center space-x-1">
                <i class="fa-solid fa-circle-check"></i>
                <span>DOs (Action Steps)</span>
              </div>
              <ul class="list-disc list-inside text-slate-300 space-y-1 text-[11px]">
                ${m.dos.map(d => `<li>${d}</li>`).join('')}
              </ul>
            </div>

            <div class="bg-red-950/40 border border-red-800/60 p-2.5 rounded-xl space-y-1">
              <div class="font-bold text-red-400 text-[11px] flex items-center space-x-1">
                <i class="fa-solid fa-circle-xmark"></i>
                <span>DON'Ts (Avoid)</span>
              </div>
              <ul class="list-disc list-inside text-slate-300 space-y-1 text-[11px]">
                ${m.donts.map(d => `<li>${d}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>

        <div class="pt-2 border-t border-slate-800 text-[10px] text-slate-500 font-mono text-center">
          Available in 100% Offline Mode
        </div>
      </div>
    `).join('');
  },

  startSeismicSimulation() {
    const container = document.getElementById('seismicCanvasContainer');
    if (!container) return;

    if (this.seismicInterval) clearInterval(this.seismicInterval);

    // Generate initial 25 bars only if empty
    if (container.children.length === 0) {
      container.innerHTML = Array.from({ length: 25 }).map(() => {
        const heightPercent = Math.floor(Math.random() * 40) + 10;
        return `<div class="seismic-bar flex-1 bg-purple-500/80 rounded-t transition-all duration-300" style="height: ${heightPercent}%;"></div>`;
      }).join('');
    }

    // Dynamic wave animation throttled to smooth 1.2s and only when active
    this.seismicInterval = setInterval(() => {
      if (window.App && window.App.activeTab !== 'rescue-research') {
        this.stopSeismicSimulation();
        return;
      }
      const bars = container.querySelectorAll('.seismic-bar');
      bars.forEach((bar, idx) => {
        const isSpike = idx === 12 && Math.random() > 0.75;
        const newHeight = isSpike ? 92 : Math.floor(Math.random() * 40) + 10;
        bar.style.height = `${newHeight}%`;
        bar.className = isSpike 
          ? 'seismic-bar flex-1 bg-red-500 rounded-t transition-all duration-300' 
          : 'seismic-bar flex-1 bg-purple-500/80 rounded-t transition-all duration-300';
      });
    }, 1200);
  },

  stopSeismicSimulation() {
    if (this.seismicInterval) {
      clearInterval(this.seismicInterval);
      this.seismicInterval = null;
    }
  }
};

window.ResearchManager = ResearchManager;

