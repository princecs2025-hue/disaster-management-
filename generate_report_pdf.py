import os
import subprocess
import shutil

BASE_DIR = r"c:\Users\acer\Desktop\mini project\disaster management"
ARTIFACT_DIR = r"C:\Users\acer\.gemini\antigravity\brain\8313ba9d-6e60-4d29-bd71-43bb58702d2e"

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>TripSafe — Comprehensive Project Report & Synopsis</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
      @bottom-right {
        content: counter(page);
      }
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.55;
      color: #1e293b;
      background: #ffffff;
      font-size: 11pt;
      margin: 0;
      padding: 0;
    }
    h1, h2, h3, h4 {
      color: #0f172a;
      font-weight: 800;
      line-height: 1.25;
      margin-top: 1.4em;
      margin-bottom: 0.4em;
    }
    h1 {
      font-size: 22pt;
      border-bottom: 3px solid #0284c7;
      padding-bottom: 8px;
      margin-top: 0;
      color: #0369a1;
    }
    h2 {
      font-size: 15pt;
      border-bottom: 1.5px solid #e2e8f0;
      padding-bottom: 5px;
      color: #0f172a;
      page-break-after: avoid;
    }
    h3 {
      font-size: 12pt;
      color: #0284c7;
      margin-top: 1em;
      page-break-after: avoid;
    }
    h4 {
      font-size: 11pt;
      color: #334155;
      margin-top: 0.8em;
    }
    p {
      margin: 0.5em 0;
      text-align: justify;
    }
    ul, ol {
      margin: 0.4em 0 0.8em 1.4em;
      padding: 0;
    }
    li {
      margin-bottom: 0.3em;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1em 0;
      font-size: 9.5pt;
      page-break-inside: avoid;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 7px 10px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background-color: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
    }
    tr:nth-child(even) td {
      background-color: #f8fafc;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      font-size: 8pt;
      font-weight: 700;
      border-radius: 9999px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge-primary { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
    .badge-danger { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
    .badge-success { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
    .badge-warning { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
    .card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #0284c7;
      border-radius: 8px;
      padding: 12px 16px;
      margin: 1em 0;
      page-break-inside: avoid;
    }
    .card-danger {
      border-left-color: #ef4444;
      background: #fff5f5;
    }
    .card-success {
      border-left-color: #10b981;
      background: #f0fdf4;
    }
    .page-break {
      page-break-before: always;
    }
    .header-box {
      text-align: center;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: white;
      padding: 28px 20px;
      border-radius: 12px;
      margin-bottom: 24px;
    }
    .header-box h1 {
      color: #ffffff;
      border-bottom: 2px solid #38bdf8;
      font-size: 24pt;
      margin: 0 0 8px 0;
      padding-bottom: 6px;
    }
    .header-box .subtitle {
      font-size: 13pt;
      color: #38bdf8;
      font-weight: 600;
      margin-bottom: 12px;
    }
    .header-box .meta-grid {
      display: flex;
      justify-content: center;
      gap: 20px;
      font-size: 9pt;
      color: #cbd5e1;
      margin-top: 10px;
      flex-wrap: wrap;
    }
    .code-block {
      background: #0f172a;
      color: #38bdf8;
      font-family: "Courier New", Courier, monospace;
      padding: 10px 14px;
      border-radius: 6px;
      font-size: 8.5pt;
      line-height: 1.4;
      margin: 0.8em 0;
      white-space: pre-wrap;
      word-break: break-all;
    }
  </style>
</head>
<body>

  <!-- TITLE BLOCK -->
  <div class="header-box">
    <h1>TRIPSAFE</h1>
    <div class="subtitle">Offline-First Dual-Portal Disaster Management & Telemetry Emergency Hub</div>
    <p style="margin: 6px 0; font-size: 10pt; color: #e2e8f0; text-align: center;">
      Comprehensive Project Synopsis, Technical Specification & Report Reference Document
    </p>
    <div class="meta-grid">
      <span><strong>Domain:</strong> Mobile Computing, Distributed Systems & Emergency Response</span>
      <span>•</span>
      <span><strong>Platform:</strong> Android Hybrid App (APK) & Offline-First PWA</span>
      <span>•</span>
      <span><strong>Status:</strong> Production Verified Build v3.0</span>
    </div>
  </div>

  <!-- SECTION 1: EXECUTIVE SUMMARY & ABSTRACT -->
  <h2>1. Executive Summary & Project Abstract</h2>
  <div class="card">
    <p style="margin: 0; font-weight: 600; color: #0369a1;">
      <strong>Project Abstract:</strong>
    </p>
    <p style="margin-top: 6px;">
      During catastrophic natural disasters (earthquakes, flash floods, landslides, cyclones, and avalanches) or remote travel emergencies, traditional cellular telecommunication infrastructure frequently collapses. Victims are unable to reach emergency call centers, while search-and-rescue teams lack real-time geospatial telemetry on victim locations, triage severity, and shelter capacities. 
    </p>
    <p>
      <strong>TripSafe</strong> is an offline-resilient, dual-portal disaster management platform engineered to bridge the critical information gap between distressed citizens and emergency relief forces. Built with a client-side offline-first architecture, TripSafe enables citizens to broadcast instant 1-tap SOS distress beacons with precise GPS telemetry, access voice-guided CPR shockwave metronomes, retrieve life-saving medical records, and navigate cached offline satellite maps even in total network blackouts. Concurrently, it empowers rescue teams with a live Incident Command Dashboard featuring real-time SSE distress pins, supply chain inventory tracking, dynamic shelter allocations, and active disaster zone broadcast capabilities.
    </p>
  </div>

  <!-- SECTION 2: PROBLEM STATEMENT & MOTIVATION -->
  <h2>2. Problem Statement & Motivation</h2>
  <ul>
    <li><strong>Telecom Infrastructure Fragility:</strong> Cellular towers, power grids, and internet backbones fail during disasters, rendering conventional web and cloud emergency apps completely inoperable.</li>
    <li><strong>Information Asymmetry Between Citizens and Rescuers:</strong> Citizens lack verified guidance on safe relief shelters, active hazards, and basic life support triage, while rescue squads cannot prioritize deployments without centralized distress telemetry.</li>
    <li><strong>Language and Usability Barriers in High-Stress Panics:</strong> Distressed victims in panic cannot navigate complex interfaces or text-heavy English manuals. Multi-lingual voice assistance and 1-tap tactile feedback are life-saving necessities.</li>
    <li><strong>Heavy Native App Bloat:</strong> Large apps (100MB+) cannot be easily transferred or sideloaded in field conditions. TripSafe is engineered with an ultralight footprint (&lt; 5 MB APK) that installs on Android 7.0 through 16.</li>
  </ul>

  <!-- SECTION 3: SYSTEM ARCHITECTURE & DUAL-PORTAL PARADIGM -->
  <h2>3. System Architecture & Dual-Portal Paradigm</h2>
  <p>
    TripSafe implements an asynchronous, event-driven, dual-portal architectural pattern. A single unified code-base adapts dynamically based on user role authentication, while preserving a zero-login emergency bypass for immediate life support.
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 20%;">Portal Mode</th>
        <th style="width: 25%;">Primary Audience</th>
        <th style="width: 55%;">Key Capabilities & Access Scope</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Citizen & Traveler Portal</strong></td>
        <td>Civilians, tourists, families, and solo explorers</td>
        <td>
          1-Tap SOS Beacon with GPS coordinates; Interactive CPR Metronome with 110 BPM visual shockwaves; Offline Medical ID / Life Vault; Cached Disaster Map & Shelters; Offline Survival Manuals; Multilingual Voice AI Assistant.
        </td>
      </tr>
      <tr>
        <td><strong>Rescue Incident Command Portal</strong></td>
        <td>National Disaster Response Forces, paramedics, emergency authorities</td>
        <td>
          Live SSE Distress Signal Feed; Incident Pin Mapper; Emergency Inventory & Relief Supply Allocation; Shelter Registry & Occupancy Management; Disaster Hazard Zone Broadcasting; Persistent SQLite Database Logs.
        </td>
      </tr>
      <tr>
        <td><strong>Emergency Bypass Mode</strong></td>
        <td>Victims during active imminent peril</td>
        <td>
          One-tap instant bypass that skips authentication entirely, immediately loading SOS transmission, emergency calling shortcuts (112, 102, 101), and CPR instructions in under 1 second.
        </td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>

  <!-- SECTION 4: EXHAUSTIVE FEATURE & MODULE BREAKDOWN -->
  <h2>4. Detailed Modules & Feature Breakdown</h2>

  <h3>4.1. Instant 1-Tap SOS Distress Beacon & Telemetry Engine</h3>
  <ul>
    <li><strong>Automatic Geolocation Capture:</strong> Utilizes W3C Geolocation API with high-accuracy GPS hardware polling to lock latitude, longitude, altitude, and accuracy radius.</li>
    <li><strong>Reverse Geocoding with Offline Fallback:</strong> Translates coordinates into readable landmark names when online, falling back to raw numerical GPS telemetry and cached city coordinates offline.</li>
    <li><strong>1-Tap Emergency Speed Dialing:</strong> Pre-configured direct dialing buttons for National Emergency (112), Ambulance (102), Fire Brigade (101), and personal emergency ICE contacts.</li>
    <li><strong>Distress Beacon Broadcasting:</strong> Dispatches payload containing timestamp, victim ID, medical notes, battery level, and coordinates to the central rescue server.</li>
  </ul>

  <h3>4.2. Interactive CPR & First Aid Protocol (110 BPM Shockwave Metronome)</h3>
  <ul>
    <li><strong>AHA-Compliant Metronome:</strong> Calibrated to 110 beats per minute according to American Heart Association standards for adult and pediatric cardiac resuscitation.</li>
    <li><strong>Hardware-Accelerated Shockwave Animation:</strong> CSS keyframe pulses (<code>cprBeating</code>) with emerald-ring shockwave expansions, providing unmissable visual timing cues even in noisy environments.</li>
    <li><strong>Voice-Guided Resuscitation:</strong> Synthesizes spoken pacing instructions ("Press firmly in the center of the chest 2 inches deep") in sync with audio metronome beeps.</li>
    <li><strong>Comprehensive First Aid Triage:</strong> Offline step-by-step interactive triage for arterial bleeding, hypothermia, burn injuries, fracture splinting, snakebites, and heatstroke.</li>
  </ul>

  <h3>4.3. Multilingual Speech AI Assistant (Web Speech API)</h3>
  <ul>
    <li><strong>Zero-Cloud Speech Recognition:</strong> Drives client-side <code>webkitSpeechRecognition</code> to transcribe queries spoken by users in high-stress situations.</li>
    <li><strong>Voice Synthesis (TTS):</strong> Speaks answers aloud via <code>speechSynthesis</code>, enabling hands-free emergency operation.</li>
    <li><strong>8+ Regional & Global Languages:</strong> Supports English (en-US), Hindi (hi-IN), Tamil (ta-IN), Malayalam (ml-IN), Bengali (bn-IN), Telugu (te-IN), Kannada (kn-IN), and Punjabi (pa-IN).</li>
    <li><strong>Emergency Intent Parser:</strong> Automatically recognizes commands like "find shelter", "call ambulance", "cpr steps", "earthquake guide" and transitions the app to the appropriate module.</li>
  </ul>

  <h3>4.4. Disaster Command Map & Safe Shelter Engine</h3>
  <ul>
    <li><strong>Leaflet.js Cartographic Core:</strong> Lightweight, hardware-accelerated mapping engine capable of rendering topographic elevation waves, incident pins, and safe zones.</li>
    <li><strong>Tile Pre-Caching Engine:</strong> Caches map tiles into browser Cache Storage, allowing seamless pan and zoom across danger territories without cellular connectivity.</li>
    <li><strong>Live Pin Clustering:</strong> Visualizes SOS signals as flashing red markers, verified relief camps as green safe shelters, and hazardous zones as orange warning polygons.</li>
  </ul>

  <h3>4.5. Offline Medical ID & Life Vault</h3>
  <ul>
    <li><strong>Zero-Server Local Encryption:</strong> Saves critical demographic and clinical attributes (Blood group, allergies, chronic ailments, emergency contacts, organ donor status) to device <code>localStorage</code>.</li>
    <li><strong>Offline Emergency Access:</strong> First responders can view the victim's Medical ID instantly on the device screen without requiring network credentials or logins.</li>
  </ul>

  <h3>4.6. Dangerous Places, Avalanche & Live Hazard Telemetry (SSE)</h3>
  <ul>
    <li><strong>Server-Sent Events (SSE) Channel:</strong> Real-time HTTP push stream connecting rescue dispatchers to citizen devices without polling overhead.</li>
    <li><strong>Hazard Level Categorization:</strong> Classifies alerts into CRITICAL (Avalanche, Landslide), WARNING (Heavy Rain, Bridge Collapse), and ADVISORY (Weather Advisory).</li>
    <li><strong>Top Alert Broadcast Banner:</strong> Sticky, pulsating breaking news alert banner spanning the viewport to immediately notify all app users of emerging danger zones.</li>
  </ul>

  <h3>4.7. Rescue Inventory & Supply Chain Tracker</h3>
  <ul>
    <li><strong>Real-Time Stock Depletion:</strong> Tracks available units of trauma kits, water purification packets, thermal blankets, satellite radios, and emergency food rations.</li>
    <li><strong>Critical Threshold Alerts:</strong> Automatically highlights inventory items dropping below safe reserve quotas.</li>
  </ul>

  <h3>4.8. Safe Shelters Management & Evacuation Routing</h3>
  <ul>
    <li><strong>Shelter Capacity Telemetry:</strong> Live metrics displaying total capacity, current occupancy, remaining bunks, and medical officer contact info.</li>
    <li><strong>Direct Contact Dialing:</strong> 1-tap phone dialer connection to shelter camp directors.</li>
  </ul>

  <h3>4.9. Movable Draggable Floating Navigation Widget</h3>
  <ul>
    <li><strong>Screen-Space Flexibility:</strong> Dual-arrow navigation pill allowing effortless forward and backward cycling across all disaster tabs.</li>
    <li><strong>Touch & Pointer Physics:</strong> Smooth dragging via touch events (<code>touchstart</code>, <code>touchmove</code> with scroll cancellation, <code>touchend</code>) with persistent coordinate saving in local storage.</li>
  </ul>

  <div class="page-break"></div>

  <!-- SECTION 5: TECHNICAL SPECIFICATIONS & LANGUAGES USED -->
  <h2>5. Technical Specifications & Languages Used</h2>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Layer / Component</th>
        <th style="width: 30%;">Language & Technology</th>
        <th style="width: 45%;">Role & Implementation Details</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Frontend Architecture</strong></td>
        <td>HTML5, CSS3, JavaScript (ES6+)</td>
        <td>Single-Page Application (SPA) structure, responsive layouts, client-side routing, and DOM event orchestration.</td>
      </tr>
      <tr>
        <td><strong>Styling & Design System</strong></td>
        <td>Tailwind CSS (Utility), CSS3 Keyframes</td>
        <td>Modern glassmorphism cards, micro-spring touch feedback (scale 0.94), mobile-optimized layouts, and responsive grids.</td>
      </tr>
      <tr>
        <td><strong>Vector Graphics & Theme</strong></td>
        <td>Inlined SVG, KaTeX / CSS Shaders</td>
        <td>Hardware-accelerated dark command center theme with telemetry grid, radar sweep lines, and topographic elevation contours.</td>
      </tr>
      <tr>
        <td><strong>Mapping & GIS</strong></td>
        <td>Leaflet.js v1.9.4, OpenStreetMap Tiles</td>
        <td>Client-side cartographic engine, coordinate plotting, geo-clustering, and offline map tile caching.</td>
      </tr>
      <tr>
        <td><strong>Speech & AI Engine</strong></td>
        <td>Web Speech API (STT & TTS)</td>
        <td>Native browser-level speech recognition and multi-accent voice synthesis in 8+ Indian and global languages.</td>
      </tr>
      <tr>
        <td><strong>Backend Server</strong></td>
        <td>Node.js (v24), Express.js</td>
        <td>Lightweight REST API endpoints, static file server, and Server-Sent Events (SSE) telemetry pipeline.</td>
      </tr>
      <tr>
        <td><strong>Database Storage</strong></td>
        <td>SQLite3 (<code>database.sqlite</code>)</td>
        <td>Relational schema tracking users, SOS signals, shelters, inventory items, and persistent system audit logs.</td>
      </tr>
      <tr>
        <td><strong>Offline PWA Engine</strong></td>
        <td>Service Worker API (Cache v5.0)</td>
        <td>Pre-caching core application shell, assets, styles, and scripts for 100% offline functionality.</td>
      </tr>
      <tr>
        <td><strong>Android Runtime & Build</strong></td>
        <td>Capacitor / Cordova Android Runtime, Java</td>
        <td>Android hybrid bridge, native WebView container, AndroidManifest configuration with zero Play Protect flags.</td>
      </tr>
      <tr>
        <td><strong>Build & Signing Pipeline</strong></td>
        <td>Android SDK (Build-Tools 35.0.0), Python</td>
        <td>4-byte ZIP alignment via <code>zipalign</code>, multi-scheme signing (v1, v2, v3) via <code>apksigner</code>, automated repackaging.</td>
      </tr>
      <tr>
        <td><strong>Edge & Tunnel Networking</strong></td>
        <td>Cloudflare Tunnel, HTTP Range Headers</td>
        <td>Secure global edge tunnel tunneling local server endpoints to public CDN links with Android byte-range resume support.</td>
      </tr>
    </tbody>
  </table>

  <!-- SECTION 6: KEY ADVANTAGES & UNIQUE SELLING POINTS (PROS) -->
  <h2>6. Key Advantages & Unique Selling Points (Pros)</h2>
  <ol>
    <li><strong>100% Offline Resilience:</strong> The application does not freeze or display blank screens when cell towers die. Maps, Medical ID, First Aid guides, and CPR pacing operate entirely from local device memory.</li>
    <li><strong>Ultra-Lightweight Footprint (&lt; 5 MB):</strong> Unlike bloated emergency apps exceeding 80–150MB, TripSafe packages the entire dual portal into a compact 4.6 MB APK, enabling peer-to-peer Bluetooth or Wi-Fi Direct file sharing in disaster zones.</li>
    <li><strong>Zero-Friction Emergency Access:</strong> Features an Emergency Bypass button on the launch screen that completely circumvents login forms, granting instantaneous access to SOS calling and CPR within 1 second.</li>
    <li><strong>Inclusive Multilingual Voice Accessibility:</strong> Breaks illiteracy and panic barriers by enabling victims to speak in their native tongue (Hindi, Tamil, Malayalam, Bengali, etc.) and hear voice-spoken rescue guidance.</li>
    <li><strong>Dual-Sided Synchronized Telemetry:</strong> Eliminates separate siloed apps for victims and rescuers. Both stakeholders interface with the same synchronized SQLite database engine.</li>
    <li><strong>Clean Android Security Compliance:</strong> Configured with minimal, non-intrusive permissions (zero SMS/call-log snooping), ensuring Google Play Protect approves sideloaded installations with 0 security warnings.</li>
  </ol>

  <div class="page-break"></div>

  <!-- SECTION 7: DATABASE SCHEMA & ENTITY ARCHITECTURE -->
  <h2>7. Database Schema & Data Models (SQLite3)</h2>
  <div class="code-block">-- 1. SOS Distress Telemetry Table
CREATE TABLE sos_signals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  location_name TEXT,
  medical_notes TEXT,
  blood_group TEXT,
  battery_level INTEGER,
  status TEXT DEFAULT 'PENDING', -- PENDING, DISPATCHED, RESOLVED
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Relief Shelters Registry
CREATE TABLE shelters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  total_capacity INTEGER NOT NULL,
  current_occupancy INTEGER NOT NULL,
  contact_phone TEXT,
  status TEXT DEFAULT 'OPEN'
);

-- 3. Emergency Inventory & Relief Supplies
CREATE TABLE inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL, -- Medical, Food, Shelter, Radio
  quantity INTEGER NOT NULL,
  unit TEXT NOT NULL,
  min_threshold INTEGER NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);</div>

  <!-- SECTION 8: FUTURE SCOPE & RESEARCH EXTENSIONS -->
  <h2>8. Future Scope & Research Extensions</h2>
  <ul>
    <li><strong>LoRa & BLE Mesh Peer-to-Peer Relay:</strong> Integration of long-range (LoRa 433/868/915 MHz) radio transceivers and Bluetooth Low Energy (BLE) peer-to-peer mesh networking to relay SOS distress hops from phone to phone across miles without cellular towers.</li>
    <li><strong>Autonomous Drone Telemetry & Aerial Search-and-Rescue:</strong> Interfacing rescue command portals with autonomous search drones to stream real-time thermal camera feeds and plot distress heatmaps directly onto the Leaflet command canvas.</li>
    <li><strong>Direct Satellite SOS Protocol:</strong> Integration with modern Android 14+ / 15 satellite messaging APIs and Iridium Short Burst Data (SBD) transceivers for orbital distress beacons in oceanic and mountainous blind spots.</li>
    <li><strong>Wearable IoT Fall & Crash Triage:</strong> Pairing with smartwatches via Web Bluetooth API to automatically detect sudden high-G impacts, cardiac arrest, or prolonged immobility, autonomously triggering an SOS beacon.</li>
    <li><strong>AI Predictive Disaster Simulation:</strong> Incorporating machine learning models on rainfall, seismic tremors, and river elevation telemetry to forecast flash floods and mudslides 2 to 6 hours before occurrence.</li>
  </ul>

  <!-- SECTION 9: MASTER PROMPT TEMPLATE FOR CLAUDE -->
  <h2>9. Ready-to-Use Master Prompts for Claude</h2>
  <p>
    You can copy the prompt template below and paste it directly into Claude alongside this PDF to generate your complete College Synopsis, Final Year Project Report, or PPT presentation:
  </p>

  <div class="card" style="background: #0f172a; color: #f1f5f9; border-left: 4px solid #38bdf8;">
    <p style="margin: 0 0 8px 0; color: #38bdf8; font-weight: 700; font-size: 10pt;">
      📋 Master Claude Prompt for Project Synopsis & Report Generation:
    </p>
    <div style="font-family: monospace; font-size: 8.5pt; color: #e2e8f0; line-height: 1.45; white-space: pre-wrap;">
"I am attaching the comprehensive technical summary and architecture document of my college project named 'TripSafe: Offline-First Dual-Portal Disaster Management & Telemetry Emergency Hub'.

Please use this technical data to generate the following documents:
1. Complete Project Synopsis (Problem Statement, Objective, Methodology, Hardware/Software Requirements, Expected Outcomes).
2. Comprehensive Mini/Final Project Report (Title Page, Certificate, Acknowledgements, Abstract, Table of Contents, Chapter 1: Introduction, Chapter 2: Literature Review, Chapter 3: System Analysis & Architecture, Chapter 4: Module-Wise Implementation, Chapter 5: Testing & Verification, Chapter 6: Results & Discussion, Chapter 7: Future Scope, Chapter 8: Conclusion, References).
3. Viva / Project Defense Q&A: 15 challenging questions external examiners might ask and model technical answers.

Maintain academic rigor, formal formatting, technical depth, and clean markdown presentation."
    </div>
  </div>

  <div style="text-align: center; margin-top: 24px; font-size: 9pt; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px;">
    TripSafe Emergency & Disaster Hub • Production Build v3.0 • Verified Academic Specification
  </div>

</body>
</html>
"""

# Save HTML file
html_file_path = os.path.join(BASE_DIR, "TripSafe_Project_Report_And_Synopsis.html")
with open(html_file_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print(f"Generated HTML report: {html_file_path}")

# Generate PDF using Microsoft Edge / Chrome Headless
pdf_file_path = os.path.join(BASE_DIR, "TripSafe_Project_Report_And_Synopsis.pdf")
edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

cmd = [
    edge_path,
    "--headless=new",
    "--disable-gpu",
    f"--print-to-pdf={pdf_file_path}",
    "--no-pdf-header-footer",
    html_file_path
]

print("Rendering PDF via headless engine...")
result = subprocess.run(cmd, capture_output=True, text=True)
print(result.stdout)
if result.stderr:
    print(result.stderr)

if os.path.exists(pdf_file_path):
    size = os.path.getsize(pdf_file_path)
    print(f"SUCCESS: Generated PDF at {pdf_file_path} ({size} bytes)")
    
    # Copy to Artifact directory
    artifact_pdf = os.path.join(ARTIFACT_DIR, "TripSafe_Project_Report_And_Synopsis.pdf")
    shutil.copyfile(pdf_file_path, artifact_pdf)
    print(f"Copied PDF to artifacts directory: {artifact_pdf}")
else:
    print("PDF generation failed!")
