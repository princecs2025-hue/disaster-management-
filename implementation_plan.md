# Implementation Plan - DisasterGuard: Dual-Portal Disaster Management & Emergency Hub

A complete offline-capable Progressive Web Application (PWA) built with **React 18 + Vite** featuring role-based authentication, dual dedicated portals for **Citizens/Travelers** and **Rescue & Research Teams**, interactive first-aid, trip accessory checklist, live SOS distress telemetry, and rescue inventory management.

---

## Architecture & Authentication Flow

1. **Authentication Portal (`/login`)**:
   - Modern emergency-styled login screen with quick role selector:
     - **Citizen / Traveler (People)**: Access safety guides, trip planner, first-aid, & SOS broadcast.
     - **Rescue & Research Worker**: Access distress alert console, incident map grid, field inventory, & disaster research analytics.
   - Option for demo quick-login as well as custom user session persistence in `localStorage`.

2. **Portal 1: Citizen / Traveler Portal ("People Page")**:
   - **Emergency SOS Broadcast**: Instant location capture (GPS lat/lng) with panic distress signal, sending live alerts to the Rescue Team dashboard.
   - **First Aid & Triage Suite**: Step-by-step guides for CPR (with 100-120 BPM metronome), severe bleeding, burns, bites, choking.
   - **Trip & Trek Accessories Column**: Packability & readiness gear checklist for trips (Mountain, Camping, Alpine, Coastal) with custom item management.
   - **Offline Medical Profile**: Emergency contacts, blood type, allergies, downloadable offline Emergency Card.
   - **Disaster Survival Guides & 72-Hr Kit**: Action plans for earthquakes, floods, wildfires, landslips.

3. **Portal 2: Rescue & Research Team Portal ("Rescue Worker Page")**:
   - **Live SOS Distress Telemetry Console**: Real-time queue of incoming distress calls with status (Pending, En Route, Rescued), GPS coordinates, medical severity grade.
   - **Rescue Field Inventory & Accessories Manager**: Equipment stock monitor (Stretcher kits, Satellite phones, Oxygen cylinders, First Aid units, Rations, Inflatable boats) with item check-in/out and low stock alerts.
   - **Incident & Shelter Grid**: Interactive map grid of reported disaster zones, active shelters, medical camps, and capacity trackers.
   - **Disaster Research & Analytics**: Seismic data simulation, weather advisory feed, research team logbook, and emergency radio channel frequency database.

4. **PWA & Offline System**:
   - `sw.js` Service worker for 100% offline asset and guide caching.
   - Offline queue system: SOS signals raised while offline are queued and auto-synced to the Rescue Team portal upon reconnection/storage sync.

---

## Proposed Project Structure

```
C:\Users\acer\.gemini\antigravity\scratch\disaster-guard/
├── index.html
├── manifest.webmanifest
├── public/
│   ├── sw.js
│   └── icons/
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── CitizenDashboard.jsx
│   │   └── RescueDashboard.jsx
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── CprTimerModal.jsx
│   │   ├── SosSignalModal.jsx
│   │   ├── MedicalProfileModal.jsx
│   │   ├── Citizen/
│   │   │   ├── FirstAidSection.jsx
│   │   │   ├── TripAccessoriesSection.jsx
│   │   │   ├── DisasterGuidesSection.jsx
│   │   │   └── SosBroadcastSection.jsx
│   │   ├── Rescue/
│   │   │   ├── DistressAlertsConsole.jsx
│   │   │   ├── InventoryManager.jsx
│   │   │   ├── IncidentMapGrid.jsx
│   │   │   └── ResearchAnalytics.jsx
│   │   └── Shared/
│   │       ├── OfflineBadge.jsx
│   │       └── StatCard.jsx
│   └── data/
│       ├── firstAidData.js
│       ├── tripChecklists.js
│       ├── disasterGuides.js
│       ├── initialRescueInventory.js
│       └── initialDistressAlerts.js
└── package.json
```

---

## User Review Required

> [!IMPORTANT]
> The project will be initialized in `C:\Users\acer\.gemini\antigravity\scratch\disaster-guard`.
> The login screen allows effortless testing of both roles (**Citizen** and **Rescue Worker**) with pre-filled demo logins or custom input.

> [!NOTE]
> SOS distress alerts sent from the Citizen view instantly reflect on the Rescue Worker view via browser broadcast/local storage synchronization, giving a real-world multi-user feel even when operating offline!

---

## Verification Plan

### Automated Verification
- Initialize project with Vite + React.
- Run `npm run build` to verify standard compilation with zero errors.

### Manual Verification
- Test login transition for both **Citizen / People** and **Rescue Worker** roles.
- Trigger an emergency SOS from the Citizen view with GPS location, switch to Rescue Worker view, and verify the live alert appears in the Distress Alert Console.
- Test the Trip Accessories checklist in the Citizen view.
- Update rescue accessories inventory stock in the Rescue Worker view and verify persistence.
- Test offline Service Worker functionality and browser offline mode.
