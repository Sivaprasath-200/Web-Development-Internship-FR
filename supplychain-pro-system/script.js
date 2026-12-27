/* ==========================================================================
   SupplyChainPro — Application Logic (ES6+)
   Task ID: WD-LOG-005 | Student Code: DAS017680
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'supplychainpro_state_v1';
  const STATUS_OPTIONS = ['Planned', 'Pending', 'In Progress', 'Completed', 'Delayed'];

  // ==================== DEFAULT SAMPLE DATA ====================
  const defaultState = {
    theme: 'light',
    currentUser: null,
    users: [
      { name: 'Admin User', email: 'admin@supplychainpro.io', password: 'admin', role: 'Supply Chain Lead' }
    ],
    suppliers: [
      { id: 'SUP-101', name: 'Apex Semiconductors', contact: 'ops@apexsemi.com', category: 'Electronics', rating: 5, leadTime: 7, status: 'Active' },
      { id: 'SUP-102', name: 'Nordic Timber & Pack', contact: 'sales@nordicpack.io', category: 'Packaging', rating: 4, leadTime: 5, status: 'Active' },
      { id: 'SUP-103', name: 'Titan Steel Works', contact: 'supply@titansteel.com', category: 'Raw Materials', rating: 4, leadTime: 12, status: 'Active' },
      { id: 'SUP-104', name: 'SwiftFreight Global', contact: 'dispatch@swiftfreight.net', category: 'Logistics', rating: 3, leadTime: 4, status: 'Pending' },
      { id: 'SUP-105', name: 'Vanguard Hardware Co.', contact: 'orders@vanguardhw.com', category: 'Hardware', rating: 5, leadTime: 6, status: 'Active' }
    ],
    procurement: [
      { id: 'PO-2026-01', supplier: 'Apex Semiconductors', items: 'ARM Cortex Microcontrollers', qty: 500, totalCost: 14500, status: 'In Progress', date: '2026-12-10' },
      { id: 'PO-2026-02', supplier: 'Nordic Timber & Pack', items: 'Corrugated Shipping Boxes', qty: 2000, totalCost: 3200, status: 'Completed', date: '2026-12-05' },
      { id: 'PO-2026-03', supplier: 'Titan Steel Works', items: 'Cold-Rolled Steel Sheets', qty: 150, totalCost: 18900, status: 'Delayed', date: '2026-12-01' },
      { id: 'PO-2026-04', supplier: 'Vanguard Hardware Co.', items: 'Industrial Fastener Kits', qty: 800, totalCost: 4800, status: 'Pending', date: '2026-12-16' },
      { id: 'PO-2026-05', supplier: 'Apex Semiconductors', items: 'IoT Sensor Modules', qty: 300, totalCost: 9600, status: 'Planned', date: '2026-12-19' }
    ],
    inventory: [
      { id: 'INV-01', name: 'ARM Cortex Microcontrollers', sku: 'MCU-ARM-402', qty: 18, location: 'WH-A1', reorder_level: 50 },
      { id: 'INV-02', name: 'Corrugated Shipping Boxes', sku: 'PKG-BOX-100', qty: 1450, location: 'WH-B3', reorder_level: 400 },
      { id: 'INV-03', name: 'Cold-Rolled Steel Sheets', sku: 'RAW-STL-88', qty: 22, location: 'WH-C2', reorder_level: 40 },
      { id: 'INV-04', name: 'Industrial Fastener Kits', sku: 'HW-FST-210', qty: 620, location: 'WH-A4', reorder_level: 150 },
      { id: 'INV-05', name: 'IoT Sensor Modules', sku: 'IOT-SNS-09', qty: 12, location: 'WH-A2', reorder_level: 30 }
    ],
    orders: [
      { id: 'ORD-9001', customer: 'Nova Robotics Inc.', items: 'IoT Sensor Modules (x120)', totalAmount: 16800, status: 'In Progress', date: '2026-12-14' },
      { id: 'ORD-9002', customer: 'Metro Retail Group', items: 'Corrugated Boxes (x500)', totalAmount: 2450, status: 'Completed', date: '2026-12-11' },
      { id: 'ORD-9003', customer: 'Helios Energy Ltd.', items: 'Steel Sheets (x60)', totalAmount: 11200, status: 'Delayed', date: '2026-12-08' },
      { id: 'ORD-9004', customer: 'Vertex Automation', items: 'ARM Microcontrollers (x200)', totalAmount: 9400, status: 'Pending', date: '2026-12-18' }
    ],
    shipments: [
      { id: 'SHP-501', orderId: 'ORD-9001', carrier: 'DHL Express', tracking: 'DHL-88492011', status: 'In Progress', eta: '2026-12-23' },
      { id: 'SHP-502', orderId: 'ORD-9002', carrier: 'FedEx Freight', tracking: 'FDX-44109283', status: 'Completed', eta: '2026-12-13' },
      { id: 'SHP-503', orderId: 'ORD-9003', carrier: 'Maersk Logistics', tracking: 'MSK-77310944', status: 'Delayed', eta: '2026-12-21' },
      { id: 'SHP-504', orderId: 'ORD-9004', carrier: 'UPS Supply Chain', tracking: 'UPS-19283746', status: 'Pending', eta: '2026-12-26' }
    ],
    activities: [
      { text: 'PO-2026-05 planned with Apex Semiconductors', time: 'Just now' },
      { text: 'SHP-503 marked Delayed (Maersk Logistics)', time: '2 hours ago' },
      { text: 'ORD-9002 fulfilled for Metro Retail Group', time: 'Yesterday' }
    ]
  };

  let state = loadState();
  let statusChartInstance = null;
  let monthlyChartInstance = null;

  // ==================== STATE PERSISTENCE ====================
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return { ...structuredClone(defaultState), ...JSON.parse(raw) };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function logActivity(text) {
    state.activities.unshift({ text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    if (state.activities.length > 8) state.activities.pop();
    saveState();
  }

  // ==================== UTILITIES ====================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function formatCurrency(num) {
    return '$' + Number(num || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  function statusBadge(status) {
    const slug = String(status).toLowerCase().replace(/\s+/g, '-');
    return `<span class="status-badge status-${slug}">${status}</span>`;
  }

  function showToast(message, type = 'info') {
    const container = $('#toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  // ==================== AUTHENTICATION ====================
  function initAuth() {
    $$('.auth-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        $$('.auth-tab').forEach((t) => t.classList.remove('active'));
        $$('.auth-form').forEach((f) => f.classList.remove('active'));
        tab.classList.add('active');
        $(`#${tab.dataset.tab}-form`).classList.add('active');
      });
    });

    $('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#login-email').value.trim().toLowerCase();
      const password = $('#login-password').value;
      const user = state.users.find((u) => u.email.toLowerCase() === email && u.password === password);
      if (!user) {
        showToast('Invalid credentials. Try Demo Login!', 'warning');
        return;
      }
      loginUser(user);
    });

    $('#register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#reg-name').value.trim();
      const email = $('#reg-email').value.trim().toLowerCase();
      const password = $('#reg-password').value;
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        showToast('Email already registered.', 'warning');
        return;
      }
      const newUser = { name, email, password, role: 'Operations Analyst' };
      state.users.push(newUser);
      logActivity(`New user registered: ${name}`);
      loginUser(newUser);
    });

    $('#demo-login-btn').addEventListener('click', () => {
      loginUser(state.users[0]);
      showToast('Signed in with Demo Admin account', 'success');
    });

    $('#logout-btn').addEventListener('click', () => {
      state.currentUser = null;
      saveState();
      $('#app-shell').classList.add('hidden');
      $('#auth-overlay').classList.remove('hidden');
    });
  }

  function loginUser(user) {
    state.currentUser = { name: user.name, email: user.email, role: user.role };
    saveState();
    $('#user-display-name').textContent = user.name;
    const initials = user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
    $('#user-avatar').textContent = initials || 'US';
    $('#auth-overlay').classList.add('hidden');
    $('#app-shell').classList.remove('hidden');
    renderAll();
  }

  // ==================== THEME & NAVIGATION ====================
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = $('#theme-toggle-btn i');
    icon.className = theme === 'dark' ? 'fa-regular fa-sun' : 'fa-regular fa-moon';
  }

  function initNavigation() {
    applyTheme(state.theme);

    $('#theme-toggle-btn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme(state.theme);
      renderCharts();
    });

    $('#sidebar-collapse-btn').addEventListener('click', () => {
      $('#sidebar').classList.toggle('collapsed');
    });

    const toggleMobileMenu = () => {
      $('#sidebar').classList.toggle('mobile-open');
      $('#sidebar-backdrop').classList.toggle('active');
    };
    $('#mobile-menu-btn').addEventListener('click', toggleMobileMenu);
    $('#sidebar-backdrop').addEventListener('click', toggleMobileMenu);

    $$('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.section;
        $$('.nav-item').forEach((n) => n.classList.remove('active'));
        $$('.page-section').forEach((s) => s.classList.remove('active'));
        btn.classList.add('active');
        $(`#section-${target}`).classList.add('active');
        if (window.innerWidth <= 900) toggleMobileMenu();
        if (target === 'dashboard') renderCharts();
        if (target === 'analytics') renderAnalytics();
      });
    });

    // Global Quick Search
    $('#global-search-input').addEventListener('input', (e) => {
      const q = e.target.value.trim();
      $('#supplier-search').value = q;
      $('#po-search').value = q;
      $('#inventory-search').value = q;
      $('#order-search').value = q;
      $('#shipment-search').value = q;
      renderSuppliers();
      renderProcurement();
      renderInventory();
      renderOrders();
      renderLogistics();
    });

    // Notifications Dropdown
    $('#notification-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      $('#notification-dropdown').classList.toggle('hidden');
    });
    document.addEventListener('click', () => {
      $('#notification-dropdown').classList.add('hidden');
    });
  }

  // ==================== DASHBOARD & CHARTS ====================
  function renderDashboard() {
    const lowStockItems = state.inventory.filter((i) => i.qty < i.reorder_level);
    const activePOs = state.procurement.filter((p) => p.status !== 'Completed');
    const pendingShipments = state.shipments.filter((s) => s.status !== 'Completed');
    const totalRevenue = state.orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const totalSpend = state.procurement.reduce((sum, p) => sum + Number(p.totalCost || 0), 0);

    $('#kpi-suppliers').textContent = state.suppliers.length;
    $('#kpi-pos').textContent = activePOs.length;
    $('#kpi-low-stock').textContent = lowStockItems.length;
    $('#kpi-shipments').textContent = pendingShipments.length;
    $('#kpi-revenue').textContent = formatCurrency(totalRevenue);
    $('#kpi-spend-sub').textContent = `PO Spend: ${formatCurrency(totalSpend)}`;

    // Live Alerts
    const delayedShipments = state.shipments.filter((s) => s.status === 'Delayed');
    const alerts = [
      ...lowStockItems.map((i) => ({
        type: 'warning',
        text: `Low Stock: ${i.name} (${i.qty} left, reorder at ${i.reorder_level})`
      })),
      ...delayedShipments.map((s) => ({
        type: 'danger',
        text: `Delayed Shipment: ${s.id} via ${s.carrier} (Order ${s.orderId})`
      }))
    ];

    const badge = $('#alert-badge');
    badge.textContent = alerts.length;
    badge.classList.toggle('hidden', alerts.length === 0);
    $('#alert-summary-text').textContent = `${alerts.length} active`;

    const alertsHtml = alerts.length
      ? alerts.map((a) => `<div class="alert-row ${a.type}"><span>${a.text}</span></div>`).join('')
      : '<div class="alert-row"><span>All systems nominal. No active alerts.</span></div>';

    $('#dashboard-alerts-list').innerHTML = alertsHtml;
    $('#notification-list').innerHTML = alerts.length
      ? alerts.map((a) => `<div class="notif-item"><i class="fa-solid fa-circle-exclamation text-amber"></i><span>${a.text}</span></div>`).join('')
      : '<div class="notif-item"><span>No new notifications</span></div>';

    // Recent Activity
    $('#recent-activity-list').innerHTML = state.activities
      .map((act) => `<div class="activity-row"><span>${act.text}</span><small style="color:var(--text-muted)">${act.time}</small></div>`)
      .join('');

    renderCharts();
  }

  function renderCharts() {
    if (typeof Chart === 'undefined') return;
    const isDark = state.theme === 'dark';
    const textColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';

    // 1. Status Doughnut Chart (Orders + Shipments)
    const statusCounts = STATUS_OPTIONS.map((st) =>
      state.orders.filter((o) => o.status === st).length +
      state.shipments.filter((s) => s.status === st).length
    );

    const ctx1 = $('#statusChart').getContext('2d');
    if (statusChartInstance) statusChartInstance.destroy();
    statusChartInstance = new Chart(ctx1, {
      type: 'doughnut',
      data: {
        labels: STATUS_OPTIONS,
        datasets: [{
          data: statusCounts,
          backgroundColor: ['#64748B', '#F59E0B', '#0EA5E9', '#10B981', '#EF4444'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, padding: 14 } }
        }
      }
    });

    // 2. Monthly Procurement Spend vs Revenue Bar Chart
    const ctx2 = $('#monthlyChart').getContext('2d');
    if (monthlyChartInstance) monthlyChartInstance.destroy();
    const totalPO = state.procurement.reduce((s, p) => s + Number(p.totalCost || 0), 0);
    const totalRev = state.orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    monthlyChartInstance = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec (Live)'],
        datasets: [
          {
            label: 'Procurement Spend ($)',
            data: [32000, 28500, 41000, 36800, totalPO],
            backgroundColor: '#0EA5E9',
            borderRadius: 6
          },
          {
            label: 'Order Revenue ($)',
            data: [44000, 39200, 52000, 48500, totalRev],
            backgroundColor: '#10B981',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } }
        },
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor } }
        }
      }
    });
  }

  // ==================== 3. SUPPLIERS CRUD ====================
  function renderSuppliers() {
    const q = $('#supplier-search').value.trim().toLowerCase();
    const cat = $('#supplier-category-filter').value;
    const st = $('#supplier-status-filter').value;

    const filtered = state.suppliers.filter((s) =>
      (s.name.toLowerCase().includes(q) || s.contact.toLowerCase().includes(q)) &&
      (cat === 'all' || s.category === cat) &&
      (st === 'all' || s.status === st)
    );

    $('#suppliers-tbody').innerHTML = filtered.map((s) => `
      <tr>
        <td><strong>${s.name}</strong></td>
        <td>${s.contact}</td>
        <td>${s.category}</td>
        <td>${'★'.repeat(s.rating)}${'☆'.repeat(5 - s.rating)}</td>
        <td>${s.leadTime} days</td>
        <td>${statusBadge(s.status)}</td>
        <td class="action-btns">
          <button class="btn btn-outline btn-sm" onclick="window.scp.editSupplier('${s.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-outline btn-sm" onclick="window.scp.deleteItem('suppliers', '${s.id}')"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="7">No suppliers found.</td></tr>';
  }

  // ==================== 4. PROCUREMENT CRUD ====================
  function renderProcurement() {
    const q = $('#po-search').value.trim().toLowerCase();
    const st = $('#po-status-filter').value;

    const filtered = state.procurement.filter((p) =>
      (p.id.toLowerCase().includes(q) || p.supplier.toLowerCase().includes(q) || p.items.toLowerCase().includes(q)) &&
      (st === 'all' || p.status === st)
    );

    $('#procurement-tbody').innerHTML = filtered.map((p) => `
      <tr>
        <td><strong>${p.id}</strong></td>
        <td>${p.supplier}</td>
        <td>${p.items}</td>
        <td>${p.qty}</td>
        <td>${formatCurrency(p.totalCost)}</td>
        <td>${statusBadge(p.status)}</td>
        <td>${p.date}</td>
        <td class="action-btns">
          <button class="btn btn-outline btn-sm" onclick="window.scp.editPO('${p.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-outline btn-sm" onclick="window.scp.deleteItem('procurement', '${p.id}')"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="8">No purchase orders found.</td></tr>';
  }

  // ==================== 5. INVENTORY CRUD ====================
  function renderInventory() {
    const q = $('#inventory-search').value.trim().toLowerCase();
    const filter = $('#inventory-stock-filter').value;

    const filtered = state.inventory.filter((i) => {
      const isLow = i.qty < i.reorder_level;
      const matchText = i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q) || i.location.toLowerCase().includes(q);
      const matchFilter = filter === 'all' || (filter === 'low' && isLow) || (filter === 'healthy' && !isLow);
      return matchText && matchFilter;
    });

    $('#inventory-tbody').innerHTML = filtered.map((i) => {
      const isLow = i.qty < i.reorder_level;
      return `
        <tr class="${isLow ? 'low-stock-row' : ''}">
          <td><strong>${i.name}</strong></td>
          <td><code>${i.sku}</code></td>
          <td><strong>${i.qty}</strong></td>
          <td>${i.location}</td>
          <td>${i.reorder_level}</td>
          <td>${isLow ? '<span class="status-badge status-delayed">Low Stock</span>' : '<span class="status-badge status-completed">Healthy</span>'}</td>
          <td class="action-btns">
            <button class="btn btn-outline btn-sm" title="Stock In (+10)" onclick="window.scp.adjustStock('${i.id}', 10)">+10</button>
            <button class="btn btn-outline btn-sm" title="Stock Out (-10)" onclick="window.scp.adjustStock('${i.id}', -10)">-10</button>
            <button class="btn btn-outline btn-sm" onclick="window.scp.editInventory('${i.id}')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-outline btn-sm" onclick="window.scp.deleteItem('inventory', '${i.id}')"><i class="fa-solid fa-trash"></i></button>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="7">No inventory items found.</td></tr>';
  }

  // ==================== 6. ORDERS CRUD ====================
  function renderOrders() {
    const q = $('#order-search').value.trim().toLowerCase();
    const st = $('#order-status-filter').value;

    const filtered = state.orders.filter((o) =>
      (o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.items.toLowerCase().includes(q)) &&
      (st === 'all' || o.status === st)
    );

    $('#orders-tbody').innerHTML = filtered.map((o) => `
      <tr>
        <td><strong>${o.id}</strong></td>
        <td>${o.customer}</td>
        <td>${o.items}</td>
        <td>${formatCurrency(o.totalAmount)}</td>
        <td>${statusBadge(o.status)}</td>
        <td>${o.date}</td>
        <td class="action-btns">
          <button class="btn btn-outline btn-sm" onclick="window.scp.editOrder('${o.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-outline btn-sm" onclick="window.scp.deleteItem('orders', '${o.id}')"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="7">No customer orders found.</td></tr>';
  }

  // ==================== 7. LOGISTICS & SHIPPING CRUD ====================
  function renderLogistics() {
    const q = $('#shipment-search').value.trim().toLowerCase();
    const st = $('#shipment-status-filter').value;

    const filtered = state.shipments.filter((s) =>
      (s.id.toLowerCase().includes(q) || s.orderId.toLowerCase().includes(q) || s.carrier.toLowerCase().includes(q) || s.tracking.toLowerCase().includes(q)) &&
      (st === 'all' || s.status === st)
    );

    $('#logistics-tbody').innerHTML = filtered.map((s) => `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td>${s.orderId}</td>
        <td>${s.carrier}</td>
        <td><code>${s.tracking}</code></td>
        <td>${statusBadge(s.status)}</td>
        <td>${s.eta}</td>
        <td class="action-btns">
          <button class="btn btn-outline btn-sm" title="Advance Status" onclick="window.scp.advanceShipment('${s.id}')"><i class="fa-solid fa-forward-step"></i></button>
          <button class="btn btn-outline btn-sm" onclick="window.scp.editShipment('${s.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-outline btn-sm" onclick="window.scp.deleteItem('shipments', '${s.id}')"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="7">No shipments found.</td></tr>';
  }

  // ==================== 8. ANALYTICS & EXPORTS ====================
  function renderAnalytics() {
    $('#analytics-supplier-ratings').innerHTML = state.suppliers
      .map((s) => `<div class="analytics-item"><span>${s.name}</span><strong>${'★'.repeat(s.rating)} (${s.rating}/5)</strong></div>`)
      .join('');

    const totalPO = state.procurement.reduce((s, p) => s + Number(p.totalCost || 0), 0);
    const totalRev = state.orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
    const netMargin = totalRev - totalPO;

    $('#analytics-cost-breakdown').innerHTML = `
      <div class="analytics-item"><span>Total Procurement Spend</span><strong>${formatCurrency(totalPO)}</strong></div>
      <div class="analytics-item"><span>Total Customer Revenue</span><strong>${formatCurrency(totalRev)}</strong></div>
      <div class="analytics-item"><span>Net Operational Margin</span><strong style="color:${netMargin >= 0 ? '#10B981' : '#EF4444'}">${formatCurrency(netMargin)}</strong></div>
    `;

    const avgLead = state.suppliers.length
      ? (state.suppliers.reduce((s, x) => s + Number(x.leadTime || 0), 0) / state.suppliers.length).toFixed(1)
      : 0;
    const completedOrders = state.orders.filter((o) => o.status === 'Completed').length;

    $('#analytics-lead-times').innerHTML = `
      <div class="analytics-item"><span>Average Supplier Lead Time</span><strong>${avgLead} days</strong></div>
      <div class="analytics-item"><span>Completed Customer Orders</span><strong>${completedOrders} / ${state.orders.length}</strong></div>
      <div class="analytics-item"><span>Low Stock SKUs</span><strong>${state.inventory.filter((i) => i.qty < i.reorder_level).length}</strong></div>
    `;
  }

  function exportToCSV(datasetKey) {
    const rows = state[datasetKey] || [];
    if (!rows.length) {
      showToast('No data available to export.', 'warning');
      return;
    }
    const headers = Object.keys(rows[0]);
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SupplyChainPro_${datasetKey}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${datasetKey}.csv`, 'success');
  }

  // ==================== MODAL SYSTEM ====================
  function openModal(title, fieldsHtml, onSubmit) {
    $('#modal-title').textContent = title;
    const form = $('#modal-form');
    form.innerHTML = `${fieldsHtml}
      <div class="modal-actions">
        <button type="button" class="btn btn-outline" id="modal-cancel-btn">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Changes</button>
      </div>`;
    $('#modal-overlay').classList.remove('hidden');
    $('#modal-cancel-btn').onclick = closeModal;
    form.onsubmit = (e) => {
      e.preventDefault();
      onSubmit(new FormData(form));
      closeModal();
      renderAll();
    };
  }

  function closeModal() {
    $('#modal-overlay').classList.add('hidden');
  }

  // ==================== GLOBAL ACTIONS (window.scp) ====================
  window.scp = {
    deleteItem(collection, id) {
      state[collection] = state[collection].filter((item) => item.id !== id);
      logActivity(`Deleted ${id} from ${collection}`);
      saveState();
      renderAll();
      showToast(`Removed ${id}`, 'info');
    },
    adjustStock(id, delta) {
      const item = state.inventory.find((i) => i.id === id);
      if (!item) return;
      item.qty = Math.max(0, Number(item.qty) + delta);
      logActivity(`Adjusted ${item.sku} stock by ${delta > 0 ? '+' : ''}${delta}`);
      saveState();
      renderAll();
    },
    advanceShipment(id) {
      const shp = state.shipments.find((s) => s.id === id);
      if (!shp) return;
      const order = ['Planned', 'Pending', 'In Progress', 'Completed'];
      const idx = order.indexOf(shp.status);
      shp.status = order[(idx + 1) % order.length];
      logActivity(`Shipment ${shp.id} updated to ${shp.status}`);
      saveState();
      renderAll();
    },
    editSupplier(id) {
      const s = state.suppliers.find((x) => x.id === id) || {};
      openModal(id ? 'Edit Supplier' : 'Add Supplier', `
        <div class="form-group"><label>Supplier Name</label><input name="name" value="${s.name || ''}" required /></div>
        <div class="form-group"><label>Contact Email</label><input name="contact" value="${s.contact || ''}" required /></div>
        <div class="form-group"><label>Category</label>
          <select name="category">${['Electronics', 'Raw Materials', 'Packaging', 'Logistics', 'Hardware'].map((c) => `<option ${s.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Rating (1-5)</label><input type="number" name="rating" min="1" max="5" value="${s.rating || 5}" required /></div>
        <div class="form-group"><label>Lead Time (days)</label><input type="number" name="leadTime" min="1" value="${s.leadTime || 7}" required /></div>
        <div class="form-group"><label>Status</label>
          <select name="status">${['Active', 'Pending', 'Inactive'].map((st) => `<option ${s.status === st ? 'selected' : ''}>${st}</option>`).join('')}</select>
        </div>
      `, (fd) => {
        const entry = {
          id: id || `SUP-${Math.floor(100 + Math.random() * 900)}`,
          name: fd.get('name'),
          contact: fd.get('contact'),
          category: fd.get('category'),
          rating: Number(fd.get('rating')),
          leadTime: Number(fd.get('leadTime')),
          status: fd.get('status')
        };
        if (id) Object.assign(s, entry);
        else state.suppliers.unshift(entry);
        logActivity(`${id ? 'Updated' : 'Added'} supplier ${entry.name}`);
        saveState();
        showToast('Supplier saved', 'success');
      });
    },
    editPO(id) {
      const p = state.procurement.find((x) => x.id === id) || {};
      openModal(id ? 'Edit Purchase Order' : 'Create Purchase Order', `
        <div class="form-group"><label>Supplier</label><input name="supplier" value="${p.supplier || state.suppliers[0]?.name || ''}" required /></div>
        <div class="form-group"><label>Items</label><input name="items" value="${p.items || ''}" required /></div>
        <div class="form-group"><label>Quantity</label><input type="number" name="qty" min="1" value="${p.qty || 100}" required /></div>
        <div class="form-group"><label>Total Cost ($)</label><input type="number" name="totalCost" min="1" value="${p.totalCost || 1000}" required /></div>
        <div class="form-group"><label>Status</label>
          <select name="status">${STATUS_OPTIONS.map((st) => `<option ${p.status === st ? 'selected' : ''}>${st}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Date</label><input type="date" name="date" value="${p.date || new Date().toISOString().slice(0, 10)}" required /></div>
      `, (fd) => {
        const entry = {
          id: id || `PO-2026-${Math.floor(10 + Math.random() * 89)}`,
          supplier: fd.get('supplier'),
          items: fd.get('items'),
          qty: Number(fd.get('qty')),
          totalCost: Number(fd.get('totalCost')),
          status: fd.get('status'),
          date: fd.get('date')
        };
        if (id) Object.assign(p, entry);
        else state.procurement.unshift(entry);
        logActivity(`${id ? 'Updated' : 'Created'} ${entry.id}`);
        saveState();
        showToast('Purchase Order saved', 'success');
      });
    },
    editInventory(id) {
      const i = state.inventory.find((x) => x.id === id) || {};
      openModal(id ? 'Edit Product' : 'Add Product', `
        <div class="form-group"><label>Product Name</label><input name="name" value="${i.name || ''}" required /></div>
        <div class="form-group"><label>SKU</label><input name="sku" value="${i.sku || ''}" required /></div>
        <div class="form-group"><label>Stock Quantity</label><input type="number" name="qty" min="0" value="${i.qty ?? 0}" required /></div>
        <div class="form-group"><label>Warehouse Location</label><input name="location" value="${i.location || 'WH-A1'}" required /></div>
        <div class="form-group"><label>Reorder Level</label><input type="number" name="reorder_level" min="1" value="${i.reorder_level || 25}" required /></div>
      `, (fd) => {
        const entry = {
          id: id || `INV-${Math.floor(10 + Math.random() * 89)}`,
          name: fd.get('name'),
          sku: fd.get('sku'),
          qty: Number(fd.get('qty')),
          location: fd.get('location'),
          reorder_level: Number(fd.get('reorder_level'))
        };
        if (id) Object.assign(i, entry);
        else state.inventory.unshift(entry);
        logActivity(`${id ? 'Updated' : 'Added'} inventory ${entry.sku}`);
        saveState();
        showToast('Inventory updated', 'success');
      });
    },
    editOrder(id) {
      const o = state.orders.find((x) => x.id === id) || {};
      openModal(id ? 'Edit Customer Order' : 'New Customer Order', `
        <div class="form-group"><label>Customer Name</label><input name="customer" value="${o.customer || ''}" required /></div>
        <div class="form-group"><label>Items</label><input name="items" value="${o.items || ''}" required /></div>
        <div class="form-group"><label>Total Amount ($)</label><input type="number" name="totalAmount" min="1" value="${o.totalAmount || 1500}" required /></div>
        <div class="form-group"><label>Status</label>
          <select name="status">${STATUS_OPTIONS.map((st) => `<option ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Date</label><input type="date" name="date" value="${o.date || new Date().toISOString().slice(0, 10)}" required /></div>
      `, (fd) => {
        const entry = {
          id: id || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          customer: fd.get('customer'),
          items: fd.get('items'),
          totalAmount: Number(fd.get('totalAmount')),
          status: fd.get('status'),
          date: fd.get('date')
        };
        if (id) Object.assign(o, entry);
        else state.orders.unshift(entry);
        logActivity(`${id ? 'Updated' : 'Created'} order ${entry.id}`);
        saveState();
        showToast('Order saved', 'success');
      });
    },
    editShipment(id) {
      const s = state.shipments.find((x) => x.id === id) || {};
      openModal(id ? 'Edit Shipment' : 'Schedule Shipment', `
        <div class="form-group"><label>Order ID</label><input name="orderId" value="${s.orderId || state.orders[0]?.id || ''}" required /></div>
        <div class="form-group"><label>Carrier</label><input name="carrier" value="${s.carrier || 'DHL Express'}" required /></div>
        <div class="form-group"><label>Tracking Number</label><input name="tracking" value="${s.tracking || 'TRK-' + Math.floor(100000 + Math.random() * 900000)}" required /></div>
        <div class="form-group"><label>Status</label>
          <select name="status">${STATUS_OPTIONS.map((st) => `<option ${s.status === st ? 'selected' : ''}>${st}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Estimated Delivery</label><input type="date" name="eta" value="${s.eta || new Date().toISOString().slice(0, 10)}" required /></div>
      `, (fd) => {
        const entry = {
          id: id || `SHP-${Math.floor(100 + Math.random() * 900)}`,
          orderId: fd.get('orderId'),
          carrier: fd.get('carrier'),
          tracking: fd.get('tracking'),
          status: fd.get('status'),
          eta: fd.get('eta')
        };
        if (id) Object.assign(s, entry);
        else state.shipments.unshift(entry);
        logActivity(`${id ? 'Updated' : 'Scheduled'} shipment ${entry.id}`);
        saveState();
        showToast('Shipment saved', 'success');
      });
    }
  };

  // ==================== INITIALIZATION ====================
  function renderAll() {
    renderDashboard();
    renderSuppliers();
    renderProcurement();
    renderInventory();
    renderOrders();
    renderLogistics();
    renderAnalytics();
  }

  function bindEvents() {
    $('#modal-close-btn').addEventListener('click', closeModal);
    $('#refresh-dashboard-btn').addEventListener('click', () => {
      renderDashboard();
      showToast('Dashboard refreshed', 'info');
    });

    $('#add-supplier-btn').addEventListener('click', () => window.scp.editSupplier(null));
    $('#add-po-btn').addEventListener('click', () => window.scp.editPO(null));
    $('#add-inventory-btn').addEventListener('click', () => window.scp.editInventory(null));
    $('#add-order-btn').addEventListener('click', () => window.scp.editOrder(null));
    $('#add-shipment-btn').addEventListener('click', () => window.scp.editShipment(null));

    // Search & Filter listeners
    ['#supplier-search', '#supplier-category-filter', '#supplier-status-filter'].forEach((id) =>
      $(id).addEventListener('input', renderSuppliers)
    );
    ['#po-search', '#po-status-filter'].forEach((id) =>
      $(id).addEventListener('input', renderProcurement)
    );
    ['#inventory-search', '#inventory-stock-filter'].forEach((id) =>
      $(id).addEventListener('input', renderInventory)
    );
    ['#order-search', '#order-status-filter'].forEach((id) =>
      $(id).addEventListener('input', renderOrders)
    );
    ['#shipment-search', '#shipment-status-filter'].forEach((id) =>
      $(id).addEventListener('input', renderLogistics)
    );

    $('#export-csv-btn').addEventListener('click', () => exportToCSV($('#export-dataset-select').value));
    $('#print-report-btn').addEventListener('click', () => window.print());
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initNavigation();
    bindEvents();

    if (state.currentUser) {
      loginUser(state.currentUser);
    }
  });
})();
