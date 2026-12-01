const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Replace background colors
html = html.replace(/bg-slate-900/g, 'bg-white');
html = html.replace(/bg-slate-950\/90/g, 'bg-sky-100/90');
html = html.replace(/bg-slate-950\/80/g, 'bg-sky-100/80');
html = html.replace(/bg-slate-950\/60/g, 'bg-sky-50/60');
html = html.replace(/bg-slate-950\/40/g, 'bg-sky-50/40');
html = html.replace(/bg-slate-950/g, 'bg-sky-50');

html = html.replace(/bg-slate-800\/80/g, 'bg-sky-100/80');
html = html.replace(/bg-slate-800/g, 'bg-sky-100');
html = html.replace(/hover:bg-slate-800/g, 'hover:bg-sky-200');
html = html.replace(/hover:bg-slate-700/g, 'hover:bg-sky-300');

// Replace borders
html = html.replace(/border-slate-800/g, 'border-sky-200');
html = html.replace(/border-slate-700/g, 'border-sky-300');
html = html.replace(/divide-slate-800/g, 'divide-sky-200');

// Replace text colors
html = html.replace(/text-slate-100/g, 'text-slate-800');
html = html.replace(/text-slate-200/g, 'text-slate-700');
html = html.replace(/text-slate-300/g, 'text-slate-600');
html = html.replace(/text-slate-400/g, 'text-slate-500');
html = html.replace(/text-slate-500/g, 'text-slate-400');

// Careful with text-white: we want to keep it white if it's on a dark background (like a button or badge)
// So we'll replace text-white with text-slate-900 ONLY where it's used as a main heading.
// Better yet, just leave text-white on buttons and replace text-white with text-slate-900 elsewhere.
// I will target specific headings:
html = html.replace(/text-white/g, 'text-slate-800');
// Restore text-white on buttons and colored badges
html = html.replace(/(bg-[a-z]+-600[^>]*)text-slate-800/g, '$1text-white');
html = html.replace(/(bg-[a-z]+-500[^>]*)text-slate-800/g, '$1text-white');
html = html.replace(/(from-[a-z]+-[56]00[^>]*)text-slate-800/g, '$1text-white');
html = html.replace(/(id="activePortalBanner"[^>]*)text-slate-800/g, '$1text-white');
// The logo text:
html = html.replace(/tracking-wider text-slate-800/g, 'tracking-wider text-slate-900');

// Make it more playful
html = html.replace(/rounded-xl/g, 'rounded-2xl');
html = html.replace(/rounded-2xl/g, 'rounded-3xl');
html = html.replace(/shadow-lg/g, 'shadow-xl');

// Add flowchart visual for Auth screen (instead of text)
const newHeroText = `
  <div class="space-y-4 text-center">
    <div class="inline-flex items-center space-x-2 bg-red-100 text-red-600 border border-red-200 px-4 py-2 rounded-full text-sm font-bold shadow-sm">
      <i class="fa-solid fa-heart text-red-500 animate-pulse"></i>
      <span>We are here to help!</span>
    </div>
    <h1 class="text-4xl font-extrabold text-slate-800 tracking-tight leading-tight">
      Be Safe, Be Smart.<br><span class="text-sky-500">Trip Safe! 🌍</span>
    </h1>
    <p class="text-lg text-slate-600 leading-relaxed font-medium">
      Easy emergency buttons, fun map, and cool first-aid steps!
    </p>
    
    <!-- Flowchart for kids -->
    <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
      <div class="bg-white p-4 rounded-3xl shadow-lg border-2 border-sky-100 flex flex-col items-center">
        <span class="text-4xl mb-2">🆘</span>
        <span class="font-bold text-slate-700 text-sm">1. Press SOS</span>
      </div>
      <i class="fa-solid fa-arrow-right text-sky-300 hidden sm:block text-2xl"></i>
      <i class="fa-solid fa-arrow-down text-sky-300 sm:hidden text-2xl"></i>
      <div class="bg-white p-4 rounded-3xl shadow-lg border-2 border-sky-100 flex flex-col items-center">
        <span class="text-4xl mb-2">📍</span>
        <span class="font-bold text-slate-700 text-sm">2. We Find You</span>
      </div>
      <i class="fa-solid fa-arrow-right text-sky-300 hidden sm:block text-2xl"></i>
      <i class="fa-solid fa-arrow-down text-sky-300 sm:hidden text-2xl"></i>
      <div class="bg-white p-4 rounded-3xl shadow-lg border-2 border-sky-100 flex flex-col items-center">
        <span class="text-4xl mb-2">🚑</span>
        <span class="font-bold text-slate-700 text-sm">3. Help Arrives</span>
      </div>
    </div>
  </div>
`;

// Replace the old hero section
html = html.replace(/<div class="space-y-4">[\s\S]*?<\/div>[\s]*<div class="space-y-3 bg-sky-50\/60 p-4 rounded-3xl border border-sky-200">[\s\S]*?<\/div>/m, newHeroText);

// Modify SOS button to be super clear
const sosButton = `
<button id="btnTriggerSOS" class="w-full sm:w-auto bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white font-extrabold text-2xl px-10 py-8 rounded-full shadow-2xl shadow-red-600/50 border-4 border-white transform active:scale-95 transition-all flex flex-col items-center justify-center space-y-2 group">
  <span class="text-5xl group-hover:scale-110 transition">🚨</span>
  <span>SEND HELP NOW!</span>
</button>
`;
html = html.replace(/<button id="btnTriggerSOS"[^>]*>[\s\S]*?<\/button>/m, sosButton);

// CPR Metronome changes for kids
html = html.replace(/Cardiopulmonary Resuscitation \(CPR\) Trainer/g, 'Heart Beat Helper (CPR)');
html = html.replace(/Maintain 100-120 chest compressions per minute[^<]*/g, 'Push hard and fast on the chest matching the heartbeat below! 💓');
html = html.replace(/<i class="fa-solid fa-play"><\/i>[\s]*<span>Start CPR Metronome \(110 BPM\)<\/span>/m, '▶️ Start Heartbeat Sound (110 BPM)');

// Rescue Role description
html = html.replace(/Rescue & Research Portal/g, 'Hero Rescue Team');
html = html.replace(/Citizen \/ Traveler Portal/g, 'Explorer & Family');

// Fix Map Geolocation for local file testing (if navigator.geolocation is blocked, fallback to dummy coordinates)
// I will just add this to app.js later or write a script tag to override geolocation in dev.

fs.writeFileSync('index.html', html);
console.log('HTML updated.');
