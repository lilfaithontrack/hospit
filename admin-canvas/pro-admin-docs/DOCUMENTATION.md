# MichuTech HMS — Pro Admin Dashboard Documentation

## Overview

A professional, standalone **Hospital Management System Admin Dashboard** built with pure **HTML5 + Tailwind CSS CDN** (no build step required). Features a **green & white branding** system aligned with the MichuTech HMS design language.

**File location:** `admin-canvas/pro-admin-docs/index.html`
**Open with:** Any modern browser — just double-click the file.

---

## Color Palette & Branding

| Token | Hex | Usage |
|---|---|---|
| `brand-50` | `#f0fdf4` | Page backgrounds, hover states |
| `brand-100` | `#dcfce7` | Table headers, badges, card icon bg |
| `brand-400` | `#4ade80` | Chart fills, progress bars |
| `brand-600` | `#16a34a` | Primary buttons, active sidebar, links |
| `brand-700` | `#15803d` | Sidebar gradient end, hover darken |
| `brand-900` | `#14532d` | Dark text on light green bg |
| White `#fff` | — | Cards, sidebar background |
| `gray-50` | `#f9fafb` | Main page background |

---

## Layout Structure

```
┌──────────────────────────────────────────────────────┐
│ SIDEBAR (fixed, w-64)  │  MAIN CONTENT (flex-1)      │
│                        │ ┌──────────────────────────┐│
│  Logo / Brand          │ │ HEADER (sticky, h-16)    ││
│  ───────────           │ │ Search · Alerts · Profile││
│  Navigation Groups:    │ └──────────────────────────┘│
│   · Overview           │ ┌──────────────────────────┐│
│   · Patient Care       │ │ PAGE TITLE + Action Btn  ││
│   · Clinical           │ ├──────────────────────────┤│
│   · Finance & HR       │ │ 4× STAT CARDS            ││
│   · System             │ ├───────────────┬──────────┤│
│  ───────────           │ │ BAR CHART (2) │ DONUT(1) ││
│  User Profile Card     │ ├───────────────┴──────────┤│
│                        │ │ TABLE (2) │ ACTIVITY (1) ││
└──────────────────────────┴──────────────────────────┘│
                         └──────────────────────────────┘
```

---

## Components

### 1. Sidebar
- **Fixed** on desktop (`lg:translate-x-0`), slides in on mobile via JS toggle
- Green gradient header with HMS logo + version
- Navigation items grouped by category with badge counts
- Pulsing dot indicator for urgent items (Appointments, Emergency)
- **Active state**: bright green gradient with shadow
- Hover state: soft green tint

### 2. Header
- Sticky top bar with search input
- Emergency alert button (red, pulsing)
- Notifications bell (green dot)
- User avatar initials
- Hamburger button (mobile only)

### 3. Stat Cards (×4)
| Card | Metric | Accent Color |
|---|---|---|
| Total Patients | 1,248 | Green |
| Appointments Today | 342 | Blue |
| Active Doctors | 86 | Purple |
| Revenue (Month) | ETB 824K | Amber |

Each has: colored icon, percentage badge, progress bar, and a **lift on hover** animation.

### 4. Patient Admissions Bar Chart
- Pure CSS bars using Tailwind height utilities
- Gradient fills (brand-400 → brand-600)
- Day labels (Mon–Sun)
- Dropdown to switch time range (UI-only)

### 5. Bed Occupancy Donut
- SVG `stroke-dasharray` technique — no chart library needed
- Shows Occupied / ICU / Available bed counts
- Center percentage label

### 6. Recent Patients Table
- Color-coded avatar initials per patient
- Status badges: **Admitted** (green) · **Pending** (amber) · **Emergency** (red) · **Discharged** (gray)
- Row hover highlight

### 7. Activity Feed
- Chronological list of recent events
- Icon + description + timestamp format
- "Load More" button

---

## Extending the Dashboard

### Add a new sidebar item
```html
<a href="#" class="sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 transition-all">
  <!-- Paste an SVG icon from Google Material Icons or Heroicons -->
  <svg class="w-4 h-4" ...>...</svg>
  Module Name
</a>
```

### Add a new stat card
```html
<div class="stat-card bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
  <div class="flex items-center justify-between mb-3">
    <div class="w-11 h-11 rounded-xl bg-{color}-50 flex items-center justify-center">
      <!-- Icon SVG -->
    </div>
    <span class="text-xs font-semibold text-{color}-600 bg-{color}-50 px-2.5 py-1 rounded-full">+X%</span>
  </div>
  <p class="text-3xl font-bold text-gray-900">VALUE</p>
  <p class="text-sm text-gray-500 mt-1">Label</p>
  <div class="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
    <div class="h-full bg-gradient-to-r from-{color}-400 to-{color}-600 rounded-full" style="width:XX%"></div>
  </div>
</div>
```

### Connect to a real API
Replace mock data in table rows with a `fetch()` call:
```javascript
async function loadPatients() {
  const res = await fetch('http://localhost:5000/api/patients?limit=5');
  const { data } = await res.json();
  const tbody = document.getElementById('patients-tbody');
  tbody.innerHTML = data.map(p => `
    <tr class="hover:bg-gray-50 transition-colors">
      <td class="px-5 py-3.5">${p.fullName}</td>
      ...
    </tr>
  `).join('');
}
loadPatients();
```

---

## Responsive Behavior

| Breakpoint | Behavior |
|---|---|
| Mobile (`<lg`) | Sidebar hidden, toggled by hamburger button. Cards stack in 1 column. |
| Tablet (`sm`) | Cards show 2 per row. Header search visible. |
| Desktop (`lg+`) | Sidebar fixed visible. Full 4-column card grid. |

---

## File Structure

```
admin-canvas/
└── pro-admin-docs/
    ├── index.html        ← Main dashboard (single file, open in browser)
    └── DOCUMENTATION.md  ← This file
```

---

## Modules Reference

Based on the `admin-canvas` application, the sidebar covers:

| Group | Modules |
|---|---|
| Patient Care | Patients, Appointments, OPD/IPD, Emergency |
| Clinical | Doctors, Lab Tests, Pharmacy, Radiology |
| Finance & HR | Billing, Payroll, Reports |
| System | Security, Settings |

Each maps to routes in `App.tsx` (e.g., `/patients`, `/appointments`, `/billing`).

---

*MichuTech HMS — Pro Admin Dashboard · Made by Kaleb Eyasu Tekia*
