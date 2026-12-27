(() => {
  'use strict';

  const STORAGE_KEY = 'alcott_crm_state_v1';

  const DEFAULT_DATA = {
    users: [
      { id: 'u1', name: 'Alex Mercer', email: 'alex@alcottsystems.com', password: 'password123', role: 'Admin' },
      { id: 'u2', name: 'Priya Nair', email: 'priya@alcottsystems.com', password: 'password123', role: 'Manager' }
    ],
    currentUser: null,
    settings: { theme: 'light', sidebarCollapsed: false },
    customers: [
      { id: 'c1', name: 'Sarah Jenkins', company: 'Northstar Logistics', email: 'sarah.j@northstar.io', phone: '+1 (555) 234-8890', status: 'VIP', notes: 'Enterprise annual renewal due next quarter. Prefers email updates.', createdAt: '2026-09-14' },
      { id: 'c2', name: 'Marcus Vance', company: 'Vance FinTech', email: 'm.vance@vancefintech.com', phone: '+1 (555) 491-2201', status: 'Active', notes: 'Using 45 seats. Interested in API webhooks.', createdAt: '2026-10-02' },
      { id: 'c3', name: 'Elena Rostova', company: 'Helios Biotech', email: 'elena@heliosbio.org', phone: '+1 (555) 832-1140', status: 'Lead', notes: 'Requested custom security compliance checklist.', createdAt: '2026-11-11' },
      { id: 'c4', name: 'David Kim', company: 'PixelCraft Studio', email: 'dkim@pixelcraft.co', phone: '+1 (555) 609-4412', status: 'Active', notes: 'Monthly plan. High engagement with support.', createdAt: '2026-11-19' },
      { id: 'c5', name: 'Amara Okafor', company: 'GreenGrid Energy', email: 'amara@greengrid.com', phone: '+1 (555) 774-9033', status: 'Lead', notes: 'Scheduled product demo for next Tuesday.', createdAt: '2026-12-01' },
      { id: 'c6', name: 'Lucas Meyer', company: 'Meyer Manufacturing', email: 'l.meyer@meyermfg.de', phone: '+49 30 901820', status: 'Inactive', notes: 'Paused subscription until Q2.', createdAt: '2026-08-22' }
    ],
    interactions: [
      { id: 'i1', customerId: 'c1', type: 'Meeting', summary: 'Q4 Executive Business Review completed; 98% satisfaction.', date: '2026-12-18 14:30' },
      { id: 'i2', customerId: 'c3', type: 'Email', summary: 'Sent SOC2 Type II & GDPR compliance documentation.', date: '2026-12-17 11:15' },
      { id: 'i3', customerId: 'c2', type: 'Call', summary: 'Discussed webhook rate limits and sandbox credentials.', date: '2026-12-15 16:00' },
      { id: 'i4', customerId: 'c5', type: 'Call', summary: 'Discovery call: 120 field agents need mobile CRM access.', date: '2026-12-12 09:45' },
      { id: 'i5', customerId: 'c4', type: 'Note', summary: 'Upgraded storage tier for design asset attachments.', date: '2026-12-10 17:20' }
    ]
  };

  let state = loadState();
  let selectedCustomerId = null;
  let statusChartInstance = null;
  let monthlyChartInstance = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to parse localStorage state, using defaults.', e);
    }
    const clone = JSON.parse(JSON.stringify(DEFAULT_DATA));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clone));
    return clone;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  // Theme & Sidebar
  function applyTheme() {
    const theme = state.settings.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.querySelector('#theme-toggle-btn i');
    if (icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }

  function toggleTheme() {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
    if (state.currentUser) renderCharts();
  }

  // Auth
  function renderAuthOrApp() {
    const authOverlay = document.getElementById('auth-overlay');
    const appShell = document.getElementById('app-shell');
    if (state.currentUser) {
      authOverlay.classList.add('hidden');
      appShell.classList.remove('hidden');
      updateUserUI();
      renderAll();
    } else {
      authOverlay.classList.remove('hidden');
      appShell.classList.add('hidden');
    }
  }

  function updateUserUI() {
    const u = state.currentUser;
    if (!u) return;
    document.getElementById('topbar-user-name').textContent = u.name;
    document.getElementById('topbar-role-badge').textContent = u.role;
    document.getElementById('topbar-avatar').textContent = u.name.charAt(0).toUpperCase();
    document.getElementById('settings-role-select').value = u.role;
    renderRolePermissions(u.role);
  }

  function renderRolePermissions(role) {
    const map = {
      Admin: '<strong>Admin:</strong> Full access to Dashboard, Customer CRUD, Interaction logs, Role management, and Data reset.',
      Manager: '<strong>Manager:</strong> Can view all analytics, create/edit customers, and log interactions.',
      Agent: '<strong>Agent:</strong> Standard access to view assigned customers, search directory, and log interactions.'
    };
    document.getElementById('role-permissions-box').innerHTML = map[role] || map.Agent;
  }

  // Navigation
  function switchSection(sectionName) {
    document.querySelectorAll('.page-section').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(`section-${sectionName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === sectionName);
    });

    // Close mobile sidebar
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebar-backdrop').classList.remove('active');
  }

  // Dashboard
  function renderDashboard() {
    const customers = state.customers;
    const interactions = state.interactions;

    document.getElementById('kpi-total-customers').textContent = customers.length;
    document.getElementById('kpi-active-customers').textContent = customers.filter((c) => c.status === 'Active' || c.status === 'VIP').length;
    document.getElementById('kpi-active-leads').textContent = customers.filter((c) => c.status === 'Lead').length;
    document.getElementById('kpi-total-interactions').textContent = interactions.length;

    renderCharts();
    renderActivityList('recent-activity-list', interactions.slice(0, 5));
  }

  function renderCharts() {
    if (typeof Chart === 'undefined') return;
    const isDark = state.settings.theme === 'dark';
    const textColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark ? '#334155' : '#E2E8F0';

    const counts = {
      Active: state.customers.filter((c) => c.status === 'Active').length,
      Lead: state.customers.filter((c) => c.status === 'Lead').length,
      VIP: state.customers.filter((c) => c.status === 'VIP').length,
      Inactive: state.customers.filter((c) => c.status === 'Inactive').length
    };

    const statusCtx = document.getElementById('statusChart').getContext('2d');
    if (statusChartInstance) statusChartInstance.destroy();
    statusChartInstance = new Chart(statusCtx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          data: Object.values(counts),
          backgroundColor: ['#10B981', '#F59E0B', '#4F46E5', '#64748B'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: textColor, padding: 16 } } }
      }
    });

    const monthlyCtx = document.getElementById('monthlyChart').getContext('2d');
    if (monthlyChartInstance) monthlyChartInstance.destroy();
    monthlyChartInstance = new Chart(monthlyCtx, {
      type: 'bar',
      data: {
        labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          { label: 'New Leads', data: [4, 7, 5, 9, 8, Math.max(6, counts.Lead * 3)], backgroundColor: '#4F46E5', borderRadius: 6 },
          { label: 'Interactions', data: [12, 19, 15, 22, 26, Math.max(18, state.interactions.length * 4)], backgroundColor: '#0EA5E9', borderRadius: 6 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } }
        },
        plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
      }
    });
  }

  // Customers Table
  function renderCustomersTable() {
    const query = (document.getElementById('customer-search-input').value || '').trim().toLowerCase();
    const filter = document.getElementById('customer-status-filter').value;

    const filtered = state.customers.filter((c) => {
      const matchesQuery = !query ||
        c.name.toLowerCase().includes(query) ||
        c.company.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query);
      const matchesFilter = filter === 'All' || c.status === filter;
      return matchesQuery && matchesFilter;
    });

    const tbody = document.getElementById('customers-tbody');
    const emptyEl = document.getElementById('customers-empty');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    filtered.forEach((c) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td>${escapeHtml(c.company)}</td>
        <td>${escapeHtml(c.email)}</td>
        <td>${escapeHtml(c.phone)}</td>
        <td><span class="status-badge status-${escapeHtml(c.status)}">${escapeHtml(c.status)}</span></td>
        <td class="text-right">
          <button class="icon-btn edit-cust-btn" data-id="${c.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn del-cust-btn" data-id="${c.id}" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;
      tr.addEventListener('click', (e) => {
        if (e.target.closest('.edit-cust-btn')) {
          e.stopPropagation();
          openCustomerModal(c.id);
          return;
        }
        if (e.target.closest('.del-cust-btn')) {
          e.stopPropagation();
          deleteCustomer(c.id);
          return;
        }
        openCustomerDetail(c.id);
      });
      tbody.appendChild(tr);
    });
  }

  // Customer Detail View
  function openCustomerDetail(id) {
    const c = state.customers.find((item) => item.id === id);
    if (!c) return;
    selectedCustomerId = id;

    document.getElementById('detail-avatar').textContent = c.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
    document.getElementById('detail-name').textContent = c.name;
    document.getElementById('detail-company').textContent = c.company;
    const badge = document.getElementById('detail-status-badge');
    badge.textContent = c.status;
    badge.className = `status-badge status-${c.status}`;

    document.getElementById('detail-email').textContent = c.email;
    document.getElementById('detail-phone').textContent = c.phone;
    document.getElementById('detail-created').textContent = c.createdAt || 'N/A';
    document.getElementById('detail-notes-text').textContent = c.notes || 'No notes added.';

    const custInteractions = state.interactions.filter((i) => i.customerId === id);
    renderActivityList('detail-interactions-list', custInteractions);
    switchSection('customer-detail');
  }

  function renderActivityList(elementId, list) {
    const ul = document.getElementById(elementId);
    ul.innerHTML = '';
    if (list.length === 0) {
      ul.innerHTML = '<li class="empty-state"><p>No interactions recorded yet.</p></li>';
      return;
    }
    const iconMap = { Call: 'fa-phone', Email: 'fa-envelope', Meeting: 'fa-calendar-check', Note: 'fa-sticky-note' };
    list.forEach((item) => {
      const cust = state.customers.find((c) => c.id === item.customerId);
      const li = document.createElement('li');
      li.className = 'activity-item';
      li.innerHTML = `
        <div class="activity-left">
          <div class="activity-icon"><i class="fa-solid ${iconMap[item.type] || 'fa-comment'}"></i></div>
          <div>
            <div class="activity-title">${escapeHtml(item.type)} &bull; ${escapeHtml(cust ? cust.name : 'Unknown Customer')}</div>
            <div class="activity-desc">${escapeHtml(item.summary)}</div>
          </div>
        </div>
        <span class="activity-time">${escapeHtml(item.date)}</span>
      `;
      ul.appendChild(li);
    });
  }

  // Customer Modal CRUD
  function openCustomerModal(id = null) {
    const modal = document.getElementById('customer-modal');
    const title = document.getElementById('customer-modal-title');
    const err = document.getElementById('cust-form-error');
    err.classList.add('hidden');

    if (id) {
      const c = state.customers.find((item) => item.id === id);
      if (!c) return;
      title.textContent = 'Edit Customer';
      document.getElementById('cust-id').value = c.id;
      document.getElementById('cust-name').value = c.name;
      document.getElementById('cust-company').value = c.company;
      document.getElementById('cust-email').value = c.email;
      document.getElementById('cust-phone').value = c.phone;
      document.getElementById('cust-status').value = c.status;
      document.getElementById('cust-notes').value = c.notes || '';
    } else {
      title.textContent = 'Add Customer';
      document.getElementById('customer-form').reset();
      document.getElementById('cust-id').value = '';
    }
    modal.classList.remove('hidden');
  }

  function closeCustomerModal() {
    document.getElementById('customer-modal').classList.add('hidden');
  }

  function deleteCustomer(id) {
    const c = state.customers.find((item) => item.id === id);
    if (!c) return;
    if (!confirm(`Are you sure you want to delete ${c.name} (${c.company})?`)) return;

    state.customers = state.customers.filter((item) => item.id !== id);
    state.interactions = state.interactions.filter((i) => i.customerId !== id);
    saveState();
    showToast(`Deleted ${c.name}`);
    if (selectedCustomerId === id) {
      selectedCustomerId = null;
      switchSection('customers');
    }
    renderAll();
  }

  function renderAll() {
    renderDashboard();
    renderCustomersTable();
    renderActivityList('all-interactions-list', state.interactions);
  }

  // Event Listeners
  function bindEvents() {
    // Auth tabs
    document.getElementById('tab-login').addEventListener('click', () => {
      document.getElementById('tab-login').classList.add('active');
      document.getElementById('tab-register').classList.remove('active');
      document.getElementById('login-form').classList.remove('hidden');
      document.getElementById('register-form').classList.add('hidden');
    });
    document.getElementById('tab-register').addEventListener('click', () => {
      document.getElementById('tab-register').classList.add('active');
      document.getElementById('tab-login').classList.remove('active');
      document.getElementById('register-form').classList.remove('hidden');
      document.getElementById('login-form').classList.add('hidden');
    });

    // Login submit
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pass = document.getElementById('login-password').value;
      const user = state.users.find((u) => u.email.toLowerCase() === email && u.password === pass);
      const err = document.getElementById('login-error');
      if (!user) {
        err.textContent = 'Invalid email or password. Try 1-Click Demo Login!';
        err.classList.remove('hidden');
        return;
      }
      err.classList.add('hidden');
      state.currentUser = user;
      saveState();
      renderAuthOrApp();
      showToast(`Welcome back, ${user.name}!`);
    });

    // Demo login
    document.getElementById('demo-login-btn').addEventListener('click', () => {
      state.currentUser = state.users[0];
      saveState();
      renderAuthOrApp();
      showToast('Signed in with Demo Admin account');
    });

    // Register submit
    document.getElementById('register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const role = document.getElementById('reg-role').value;
      const password = document.getElementById('reg-password').value;
      const err = document.getElementById('reg-error');

      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        err.textContent = 'An account with this email already exists.';
        err.classList.remove('hidden');
        return;
      }
      const newUser = { id: 'u' + Date.now(), name, email, role, password };
      state.users.push(newUser);
      state.currentUser = newUser;
      saveState();
      err.classList.add('hidden');
      renderAuthOrApp();
      showToast('Account created & signed in!');
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
      state.currentUser = null;
      saveState();
      renderAuthOrApp();
    });

    // Sidebar & Navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.nav));
    });
    document.getElementById('topbar-user-pill').addEventListener('click', () => switchSection('settings'));

    document.getElementById('sidebar-collapse-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    });
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('mobile-open');
      document.getElementById('sidebar-backdrop').classList.add('active');
    });
    document.getElementById('sidebar-backdrop').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('mobile-open');
      document.getElementById('sidebar-backdrop').classList.remove('active');
    });

    // Theme toggles
    document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);
    document.getElementById('settings-theme-btn').addEventListener('click', toggleTheme);

    // Global Quick Search
    document.getElementById('global-search-input').addEventListener('input', (e) => {
      document.getElementById('customer-search-input').value = e.target.value;
      switchSection('customers');
      renderCustomersTable();
    });

    // Customer search & filter
    document.getElementById('customer-search-input').addEventListener('input', renderCustomersTable);
    document.getElementById('customer-status-filter').addEventListener('change', renderCustomersTable);

    // Add Customer buttons
    document.getElementById('add-customer-btn').addEventListener('click', () => openCustomerModal());
    document.getElementById('dash-add-customer-btn').addEventListener('click', () => openCustomerModal());

    // Modal close
    document.querySelectorAll('.modal-close-btn, .modal-backdrop').forEach((el) => {
      el.addEventListener('click', closeCustomerModal);
    });

    // Customer Form Save
    document.getElementById('customer-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('cust-id').value;
      const name = document.getElementById('cust-name').value.trim();
      const company = document.getElementById('cust-company').value.trim();
      const email = document.getElementById('cust-email').value.trim();
      const phone = document.getElementById('cust-phone').value.trim();
      const status = document.getElementById('cust-status').value;
      const notes = document.getElementById('cust-notes').value.trim();

      if (!name || !company || !email || !phone) {
        const err = document.getElementById('cust-form-error');
        err.textContent = 'Please fill in all required fields.';
        err.classList.remove('hidden');
        return;
      }

      if (id) {
        const idx = state.customers.findIndex((c) => c.id === id);
        if (idx !== -1) {
          state.customers[idx] = { ...state.customers[idx], name, company, email, phone, status, notes };
          showToast(`Updated ${name}`);
        }
      } else {
        const newCust = {
          id: 'c' + Date.now(),
          name, company, email, phone, status, notes,
          createdAt: new Date().toISOString().slice(0, 10)
        };
        state.customers.unshift(newCust);
        showToast(`Added ${name}`);
      }

      saveState();
      closeCustomerModal();
      renderAll();
      if (selectedCustomerId && id === selectedCustomerId) openCustomerDetail(id);
    });

    // Customer Detail Actions
    document.getElementById('back-to-customers-btn').addEventListener('click', () => switchSection('customers'));
    document.getElementById('detail-edit-btn').addEventListener('click', () => {
      if (selectedCustomerId) openCustomerModal(selectedCustomerId);
    });
    document.getElementById('detail-delete-btn').addEventListener('click', () => {
      if (selectedCustomerId) deleteCustomer(selectedCustomerId);
    });

    // Log interaction from Detail View
    document.getElementById('detail-interaction-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!selectedCustomerId) return;
      const type = document.getElementById('detail-int-type').value;
      const summary = document.getElementById('detail-int-summary').value.trim();
      if (!summary) return;

      const now = new Date();
      const dateStr = now.toISOString().slice(0, 16).replace('T', ' ');
      state.interactions.unshift({
        id: 'i' + Date.now(),
        customerId: selectedCustomerId,
        type,
        summary,
        date: dateStr
      });
      saveState();
      document.getElementById('detail-int-summary').value = '';
      openCustomerDetail(selectedCustomerId);
      renderDashboard();
      renderActivityList('all-interactions-list', state.interactions);
      showToast('Interaction logged');
    });

    // Role Switcher
    document.getElementById('settings-role-select').addEventListener('change', (e) => {
      if (!state.currentUser) return;
      state.currentUser.role = e.target.value;
      saveState();
      updateUserUI();
      showToast(`Switched active role to ${e.target.value}`);
    });

    // Reset Sample Data
    document.getElementById('reset-data-btn').addEventListener('click', () => {
      if (!confirm('Reset all customers and interactions to the default sample data?')) return;
      const current = state.currentUser;
      state = JSON.parse(JSON.stringify(DEFAULT_DATA));
      state.currentUser = current;
      saveState();
      renderAll();
      showToast('Sample data restored');
    });
  }

  // Init
  applyTheme();
  bindEvents();
  renderAuthOrApp();
})();
