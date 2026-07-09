// ============================================================
// HIREND — Admin Portal JavaScript
// ============================================================

'use strict';

// ── Admin Credentials ──
// Change these to secure credentials before going live!
const ADMIN_CREDENTIALS = {
  username: 'hirend_admin',
  password: 'Hirend@2025!'
};

const SESSION_KEY = 'hirend_admin_session';

/* ── Check if already logged in ── */
window.addEventListener('DOMContentLoaded', () => {
  const session = sessionStorage.getItem(SESSION_KEY);
  if (session === 'authenticated') {
    showDashboard();
  }
});

/* ── Login ── */
function doLogin(e) {
  e.preventDefault();
  const username = document.getElementById('admin-username').value.trim();
  const password = document.getElementById('admin-password').value;
  const errorEl = document.getElementById('loginError');

  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    errorEl.style.display = 'none';
    sessionStorage.setItem(SESSION_KEY, 'authenticated');
    showDashboard();
  } else {
    errorEl.style.display = 'block';
    document.getElementById('admin-password').value = '';
    // Shake animation
    const card = document.querySelector('.login-card');
    card.style.animation = 'none';
    card.offsetHeight; // reflow
    card.style.animation = 'shake 0.4s ease';
  }
}

/* ── Logout ── */
function doLogout() {
  sessionStorage.removeItem(SESSION_KEY);
  document.getElementById('adminDashboard').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('loginForm').reset();
}

/* ── Show Dashboard ── */
function showDashboard() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminDashboard').style.display = 'block';
  loadAllData();
}

/* ── Load All Data ── */
function loadAllData() {
  const seekers   = JSON.parse(localStorage.getItem('hirend_seekers') || '[]');
  const companies = JSON.parse(localStorage.getItem('hirend_companies') || '[]');

  // Update stats
  document.getElementById('stat-seekers').textContent   = seekers.length;
  document.getElementById('stat-companies').textContent = companies.length;
  document.getElementById('stat-total').textContent     = seekers.length + companies.length;

  // Today's submissions
  const today = new Date().toDateString();
  const todayCount = [...seekers, ...companies].filter(s => {
    return s.submittedAt && new Date(s.submittedAt).toDateString() === today;
  }).length;
  document.getElementById('stat-today').textContent = todayCount;

  // Populate tables
  populateSeekers(seekers);
  populateCompanies(companies);
}

/* ── Format Date ── */
function formatDate(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    + ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

/* ── Escape HTML ── */
function esc(str) {
  if (!str) return '—';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ── Populate Seekers Table ── */
function populateSeekers(seekers) {
  const tbody = document.getElementById('seekers-body');

  if (seekers.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10">
          <div class="empty-state">
            <div class="empty-icon">📭</div>
            <h3>No submissions yet</h3>
            <p>When job seekers fill out the form, their details will appear here.</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = seekers.map((s, i) => `
    <tr>
      <td class="row-num">${i + 1}</td>
      <td>${esc(s.name)}</td>
      <td>${esc(s.email)}</td>
      <td>${esc(s.phone)}</td>
      <td>${esc(s.location)}</td>
      <td>${esc(s.experience)}</td>
      <td>${esc(s.expectedSalary)}</td>
      <td class="td-long" title="${esc(s.jobTypes)}">${esc(s.jobTypes)}</td>
      <td class="td-long" title="${esc(s.bio)}">${esc(s.bio)}</td>
      <td class="submitted-date">${formatDate(s.submittedAt)}</td>
    </tr>
  `).join('');
}

/* ── Populate Companies Table ── */
function populateCompanies(companies) {
  const tbody = document.getElementById('companies-body');

  if (companies.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="11">
          <div class="empty-state">
            <div class="empty-icon">🏢</div>
            <h3>No companies yet</h3>
            <p>When companies register, their details will appear here.</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = companies.map((c, i) => {
    const vacList = c.vacancies ? c.vacancies.map(v => `${esc(v.role)} (${esc(v.count)})`).join('<br/>') : '—';
    return `
    <tr>
      <td class="row-num">${i + 1}</td>
      <td>${esc(c.companyName)}</td>
      <td>${esc(c.industry)}</td>
      <td>${esc(c.companyEmail)}</td>
      <td>${esc(c.phone)}</td>
      <td>${esc(c.location)}</td>
      <td class="td-long">${vacList}</td>
      <td>${esc(c.salaryOffer)}</td>
      <td class="td-long" title="${esc(c.roleTypes)}">${esc(c.roleTypes)}</td>
      <td class="td-long" title="${esc(c.description)}">${esc(c.description)}</td>
      <td class="submitted-date">${formatDate(c.submittedAt)}</td>
    </tr>
  `}).join('');
}

/* ── Switch Admin Tab ── */
function switchAdminTab(tab) {
  document.getElementById('atab-seekers').classList.toggle('active', tab === 'seekers');
  document.getElementById('atab-companies').classList.toggle('active', tab === 'companies');
  document.getElementById('asection-seekers').classList.toggle('active', tab === 'seekers');
  document.getElementById('asection-companies').classList.toggle('active', tab === 'companies');
}

/* ── Export CSV ── */
function exportCSV(type) {
  const key = type === 'seekers' ? 'hirend_seekers' : 'hirend_companies';
  const data = JSON.parse(localStorage.getItem(key) || '[]');

  if (data.length === 0) {
    alert('No data to export.');
    return;
  }

  let csv = '';
  let headers = [];
  let rows = [];

  if (type === 'seekers') {
    headers = ['#', 'Name', 'Email', 'Phone', 'Location', 'Experience', 'Expected Salary', 'Job Types', 'Bio / Skills', 'Submitted At'];
    rows = data.map((s, i) => [
      i + 1,
      s.name, s.email, s.phone, s.location,
      s.experience,
      s.expectedSalary,
      s.jobTypes,
      s.bio,
      formatDate(s.submittedAt)
    ]);
  } else {
    headers = ['#', 'Company Name', 'Industry', 'Email', 'Phone', 'Location', 'Job Vacancies', 'Salary Offered', 'Job Types', 'Description', 'Submitted At'];
    rows = data.map((c, i) => {
      const vacStr = c.vacancies ? c.vacancies.map(v => `${v.role} (${v.count})`).join(' | ') : '—';
      return [
        i + 1,
        c.companyName, c.industry, c.companyEmail, c.phone, c.location,
        vacStr,
        c.salaryOffer,
        c.roleTypes,
        c.description,
        formatDate(c.submittedAt)
      ];
    });
  }

  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  csv = [headers, ...rows].map(row => row.map(escapeCSV).join(',')).join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const filename = `hirend_${type}_${new Date().toISOString().split('T')[0]}.csv`;
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ── Clear Data ── */
function clearData(type) {
  const label = type === 'seekers' ? 'job seeker' : 'company';
  const confirmed = confirm(`⚠️ Are you sure you want to permanently delete ALL ${label} submissions? This cannot be undone.`);
  if (!confirmed) return;

  const key = type === 'seekers' ? 'hirend_seekers' : 'hirend_companies';
  localStorage.removeItem(key);
  loadAllData();
}

/* ── Shake animation keyframes (injected) ── */
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-10px); }
    40% { transform: translateX(10px); }
    60% { transform: translateX(-8px); }
    80% { transform: translateX(8px); }
  }
`;
document.head.appendChild(style);
