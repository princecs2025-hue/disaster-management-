import os
import re

BASE_DIR = r"c:\Users\acer\Desktop\mini project\disaster management"

# 1. Read SVG
svg_path = os.path.join(BASE_DIR, "img", "disaster_bg.svg")
with open(svg_path, "r", encoding="utf-8") as f:
    svg_content = f.read().strip()

# 2. Read styles.css
css_path = os.path.join(BASE_DIR, "css", "styles.css")
with open(css_path, "r", encoding="utf-8") as f:
    css_content = f.read().strip()

# Fix z-index in css_content
css_content_fixed = css_content.replace("z-index: -10 !important;", "z-index: 0 !important;")
with open(css_path, "w", encoding="utf-8") as f:
    f.write(css_content_fixed)
print("Updated css/styles.css with z-index: 0")

# 3. Update index.html
index_path = os.path.join(BASE_DIR, "index.html")
with open(index_path, "r", encoding="utf-8") as f:
    html = f.read()

# Update body tag: remove bg-slate-950 and ensure background-color: #060b17
html = re.sub(
    r'<body class="bg-slate-950 text-slate-800 font-sans min-h-screen flex flex-col antialiased selection:bg-red-500 selection:text-white">',
    r'<body class="text-slate-800 font-sans min-h-screen flex flex-col antialiased selection:bg-red-500 selection:text-white" style="background-color: #060b17;">',
    html
)

# Replace <div id="appGlobalBackground" aria-hidden="true"></div> with inline SVG
bg_div_inline = f'''  <!-- DEDICATED HARDWARE-ACCELERATED DISASTER TELEMETRY BACKGROUND (Inline SVG Guaranteed) -->
  <div id="appGlobalBackground" aria-hidden="true" style="position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 0; pointer-events: none; overflow: hidden; background-color: #060b17;">
    {svg_content}
  </div>'''

html = re.sub(
    r'<!-- DEDICATED HARDWARE-ACCELERATED DISASTER TELEMETRY BACKGROUND -->\s*<div id="appGlobalBackground" aria-hidden="true"></div>',
    bg_div_inline,
    html
)

# Ensure header has relative z-20
html = html.replace(
    '<header class="bg-white/85 backdrop-blur-md border-b border-sky-300/60 sticky top-0 z-50 shadow-sm">',
    '<header class="relative z-50 bg-white/85 backdrop-blur-md border-b border-sky-300/60 sticky top-0 shadow-sm">'
)

# Ensure appContainer has relative z-10
html = html.replace(
    '<main id="appContainer" class="flex-grow flex flex-col">',
    '<main id="appContainer" class="relative z-10 flex-grow flex flex-col">'
)

# Embed CSS inside <style id="app-custom-animations"> before </head>
embedded_css = f'''
  <!-- Inlined Critical Animations & Theme Stylesheet (Guaranteed zero-delay mobile rendering) -->
  <style id="app-custom-animations">
{css_content_fixed}
  </style>
</head>'''

if '<style id="app-custom-animations">' not in html:
    html = html.replace('</head>', embedded_css)

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html)
print("Updated index.html with inline SVG background and inlined CSS!")

# 4. Update js/app.js
app_js_path = os.path.join(BASE_DIR, "js", "app.js")
with open(app_js_path, "r", encoding="utf-8") as f:
    app_js = f.read()

# Add touchstart listener in init if not present
if "document.addEventListener('touchstart'" not in app_js:
    app_js = app_js.replace(
        "console.log('[App] Initializing DisasterGuard Application...');",
        "console.log('[App] Initializing DisasterGuard Application...');\n    // Enable mobile :active touch feedback on Android\n    document.addEventListener('touchstart', function() {}, { passive: true });"
    )

# Add touch dragging handlers to setupDraggableCornerNav
touch_drag_code = '''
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
'''

if "handleTouchStart" not in app_js:
    app_js = app_js.replace(
        "widget.addEventListener('pointercancel', onPointerEnd);",
        "widget.addEventListener('pointercancel', onPointerEnd);\n" + touch_drag_code
    )

with open(app_js_path, "w", encoding="utf-8") as f:
    f.write(app_js)
print("Updated js/app.js with touch drag handlers and touchstart listener!")

# 5. Update sw.js to v5.0
sw_path = os.path.join(BASE_DIR, "sw.js")
with open(sw_path, "r", encoding="utf-8") as f:
    sw_code = f.read()

sw_code = re.sub(r"const CACHE_NAME = 'disaster-guard-v\d+\.\d+';", "const CACHE_NAME = 'disaster-guard-v5.0';", sw_code)
with open(sw_path, "w", encoding="utf-8") as f:
    f.write(sw_code)
print("Updated sw.js to cache version v5.0!")
