# SupplyChainPro — Supply Chain Management System

A complete, responsive, zero-build **Supply Chain Management System (SupplyChainPro)** web application built with pure HTML5, CSS3, and Vanilla JavaScript (ES6+).

- **Company:** Data Alcott Systems (Free Web Development Internship)
- **Task ID:** `WD-LOG-005`
- **Student Code:** `DAS017680`
- **Mandatory Task Link:** https://www.freeinternships.in/blog/

---

## Key Features

1. **Simulated Authentication:**
   - Sign In & Register forms with `localStorage` user persistence and a **1-Click Demo Login** button.
2. **Executive Dashboard:**
   - 5 dynamic KPI Stat Cards (Total Suppliers, Active Purchase Orders, Low Stock Alerts, Pending Shipments, Total Order Revenue).
   - 2 interactive **Chart.js** visualizations (Order & Shipment Status Doughnut Chart + Monthly Procurement Spend vs. Revenue Bar Chart).
   - Live Operational Alerts panel & Recent Activity feed.
3. **Supplier Management (CRUD):**
   - Add, edit, delete, search, and filter suppliers by category and status, with 1–5★ ratings and lead times.
4. **Procurement Management:**
   - Create and manage Purchase Orders (`PO ID`, `Supplier`, `Items`, `Quantity`, `Total Cost`, `Status`, `Date`).
5. **Inventory Management:**
   - Track stock levels, warehouse locations, and `reorder_level` thresholds.
   - Automatic **Low Stock** highlighting and quick `+10` / `-10` stock adjustment buttons.
6. **Customer Order Management:**
   - Create, edit, search, and filter customer orders with status badges (`Planned`, `Pending`, `In Progress`, `Completed`, `Delayed`).
7. **Logistics & Shipping:**
   - Manage carrier shipments, tracking numbers, and estimated delivery dates with 1-click status progression.
8. **Analytics & Reports:**
   - Supplier performance ratings, cost/revenue breakdown, lead time overview, **Export to CSV**, and **Print / Save as PDF** (`window.print()`).
9. **UI/UX & Dark Mode:**
   - Collapsible sidebar, sticky topbar with global quick search, notification bell with live alert count, full Dark Mode toggle, and mobile-responsive layout.

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (CSS Variables, Flexbox, Grid), Vanilla JavaScript (ES6+)
- **Persistence:** Browser `localStorage` (pre-populated with realistic sample data)
- **Libraries (CDN):** Font Awesome 6, Chart.js 4, Google Fonts (`Inter`)

---

## Setup & Usage

No build tools or backend required:

1. Clone or download the repository.
2. Open `index.html` directly in any modern web browser.
3. Click **1-Click Demo Login (Admin)** to explore all modules immediately.
