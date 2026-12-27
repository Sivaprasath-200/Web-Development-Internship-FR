# AlcottCRM — Customer Management System

A complete, responsive, pure-frontend **Customer Management System (CRM)** built for the **Data Alcott Systems Free Web Development Internship**.

- **Task ID:** `WD-CRM-001` / `#7573`
- **Student Code:** `DAS017680`

---

## Tech Stack & Architecture
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Data Persistence:** `localStorage` (`alcott_crm_state_v1`), pre-populated with realistic sample data on first load
- **CDN Libraries:**
  - [Font Awesome 6.5.1](https://fontawesome.com/) (Icons)
  - [Chart.js 4.4.1](https://www.chartjs.org/) (Dashboard visualizations)
- **Zero Build Tools:** Runs directly in any modern browser or on static hosts (GitHub Pages, Netlify, Vercel).

---

## Features
1. **Simulated Authentication & Role-Based Access**
   - Login and Registration forms with validation.
   - **1-Click Demo Login (Admin)** for instant testing.
   - Role switcher (**Admin**, **Manager**, **Agent**) in **Settings & Profile**, reflected in the topbar badge.
2. **Interactive Dashboard**
   - 4 dynamic KPI cards: *Total Customers*, *Active Customers*, *Active Leads*, and *Total Interactions*.
   - 2 Chart.js charts: *Customer Status Breakdown* (Doughnut) and *Monthly Leads & Interactions* (Bar).
   - Recent Activity Feed.
3. **Customer Management (CRUD + Search & Filter)**
   - Responsive table (`Name`, `Company`, `Email`, `Phone`, `Segment/Status`).
   - Live search (directory search + topbar global quick search) and segment filter (`All`, `Active`, `Lead`, `VIP`, `Inactive`).
   - Add/Edit Customer modal with validation and Delete Customer with confirmation.
4. **Customer Detail View & Interaction Logging**
   - Click any customer row to view their full profile, account notes, and interaction history.
   - Log new Calls, Emails, Meetings, or Notes inline.
5. **UI/UX & Dark Mode**
   - Indigo (`#4F46E5`), Pure White (`#FFFFFF`), Light Gray (`#F4F6FB`), and Dark Slate (`#1E293B`) palette with full **Dark Mode** toggle.
   - Collapsible desktop sidebar and mobile hamburger menu.

---

## Project Structure
```text
├── index.html                  # Main SPA structure & CDN imports
├── styles.css                  # Responsive styles & Dark Mode theme
├── app.js                      # ES6+ state management, CRUD & charts
└── AlcottCRM_Project_Report.doc # Project report document
```

---

## Getting Started
1. Clone or download this repository.
2. Open `index.html` directly in your web browser.
3. Click **1-Click Demo Login (Admin)** to explore the application.
