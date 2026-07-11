// ============================================================
// HIREND — Main Website JavaScript v2.0
// ============================================================
'use strict';

/* ── Navbar scroll ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── Smooth scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
    }
  });
});

function scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

/* ── Fade-up observer ── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

/* ── Tab Switching ── */
function switchTab(type) {
  document.getElementById('tab-seeker').classList.toggle('active', type === 'seeker');
  document.getElementById('tab-company').classList.toggle('active', type === 'company');
  document.getElementById('panel-seeker').classList.toggle('active', type === 'seeker');
  document.getElementById('panel-company').classList.toggle('active', type === 'company');
  const f = document.getElementById('forms');
  if (f) setTimeout(() => window.scrollTo({ top: f.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }), 50);
}

/* ── Toast ── */
function showToast(message, type = 'success') {
  const t = document.getElementById('toast');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  t.innerHTML = `<span>${icons[type] || '✅'}</span> ${message}`;
  t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove('show'), 4000);
}

/* ── Validation ── */
function validateField(field) {
  const v = field.value.trim();
  if (field.hasAttribute('required') && !v) {
    field.style.borderColor = 'rgba(239,68,68,0.7)';
    field.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.15)';
    return false;
  }
  if (field.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    field.style.borderColor = 'rgba(239,68,68,0.7)';
    field.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.15)';
    return false;
  }
  field.style.borderColor = ''; field.style.boxShadow = '';
  return true;
}

function resetFieldStyles(form) {
  form.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(f => {
    f.style.borderColor = ''; f.style.boxShadow = '';
  });
}

function validateCheckboxGroup(id) {
  const c = document.getElementById(id);
  const ok = c.querySelectorAll('input[type="checkbox"]:checked').length > 0;
  c.style.outline = ok ? '' : '1px solid rgba(239,68,68,0.5)';
  c.style.borderRadius = ok ? '' : '8px';
  return ok;
}

function getCheckedValues(id) {
  return Array.from(document.getElementById(id).querySelectorAll('input:checked')).map(cb => cb.value).join(', ');
}

/* ── Save to localStorage ── */
function saveSubmission(type, data) {
  const key = type === 'seeker' ? 'hirend_seekers' : 'hirend_companies';
  const arr = JSON.parse(localStorage.getItem(key) || '[]');
  data.submittedAt = new Date().toISOString();
  data.id = Date.now();
  arr.push(data);
  localStorage.setItem(key, JSON.stringify(arr));
}

/* ── Real-time field clearing ── */
document.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(f => {
  ['input', 'change'].forEach(evt => f.addEventListener(evt, () => {
    f.style.borderColor = ''; f.style.boxShadow = '';
  }));
});

/* ── JOB SEEKER SUBMIT ── */
document.getElementById('seekerForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  let valid = true;
  form.querySelectorAll('.form-input[required], .form-textarea[required]').forEach(f => { if (!validateField(f)) valid = false; });
  if (!validateCheckboxGroup('s-jobtypes')) valid = false;
  if (!valid) { showToast('Please fill in all required fields.', 'error'); return; }

  const data = {
    type: 'seeker',
    name: document.getElementById('s-name').value.trim(),
    email: document.getElementById('s-email').value.trim(),
    phone: document.getElementById('s-phone').value.trim(),
    location: document.getElementById('s-location').value.trim(),
    experience: document.getElementById('s-experience').value.trim(),
    expectedSalary: document.getElementById('s-salary').value.trim(),
    jobTypes: getCheckedValues('s-jobtypes'),
    bio: document.getElementById('s-bio').value.trim(),
  };
  saveSubmission('seeker', data);
  form.querySelector('.form-grid').style.display = 'none';
  form.querySelector('.form-submit-wrap').style.display = 'none';
  document.getElementById('seeker-success').style.display = 'block';
  showToast('Application submitted successfully! 🎉');
  form.reset(); resetFieldStyles(form);
});

/* ── COMPANY SUBMIT ── */
document.getElementById('companyForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  let valid = true;
  form.querySelectorAll('.form-input[required], .form-textarea[required]').forEach(f => { if (!validateField(f)) valid = false; });
  if (!validateCheckboxGroup('c-roletypes')) valid = false;
  if (!valid) { showToast('Please fill in all required fields.', 'error'); return; }

  const data = {
    type: 'company',
    companyName: document.getElementById('c-name').value.trim(),
    password: document.getElementById('c-password').value,
    industry: document.getElementById('c-industry').value.trim(),
    companyEmail: document.getElementById('c-email').value.trim(),
    phone: document.getElementById('c-phone').value.trim(),
    location: document.getElementById('c-location').value.trim(),
    salaryOffer: document.getElementById('c-salary').value.trim(),
    roleTypes: getCheckedValues('c-roletypes'),
    description: document.getElementById('c-description').value.trim(),
    vacancies: Array.from(document.querySelectorAll('#c-vacancies-list .vacancy-row')).map(row => ({
      role: row.querySelector('.vacancy-role').value.trim(),
      count: row.querySelector('.vacancy-count').value.trim()
    })).filter(v => v.role && v.count),
  };

  saveSubmission('company', data);

  // Save company account for login
  const accounts = JSON.parse(localStorage.getItem('hirend_company_accounts') || '{}');
  const key = data.companyName.toLowerCase();
  accounts[key] = { companyName: data.companyName, password: data.password, data: data };
  localStorage.setItem('hirend_company_accounts', JSON.stringify(accounts));
  localStorage.setItem('hirend_logged_company', data.companyName);

  form.querySelector('.form-grid').style.display = 'none';
  form.querySelector('.form-submit-wrap').style.display = 'none';
  document.getElementById('company-success').style.display = 'block';
  showToast('Company registered successfully! 🏢');
  form.reset(); resetFieldStyles(form);
});

/* ══════════════════════════════════════════════════════
   COMPANY LOGIN MODAL
   ══════════════════════════════════════════════════════ */
function openCompanyLogin() {
  document.getElementById('companyLoginModal').classList.add('active');
  document.getElementById('cl-error').style.display = 'none';
  document.getElementById('cl-name').value = '';
  document.getElementById('cl-password').value = '';
}

function closeCompanyLogin() {
  document.getElementById('companyLoginModal').classList.remove('active');
}

function doCompanyLogin(e) {
  e.preventDefault();
  const name = document.getElementById('cl-name').value.trim();
  const pass = document.getElementById('cl-password').value;
  const accounts = JSON.parse(localStorage.getItem('hirend_company_accounts') || '{}');
  const account = accounts[name.toLowerCase()];

  if (account && account.password === pass) {
    document.getElementById('cl-error').style.display = 'none';
    localStorage.setItem('hirend_logged_company', account.companyName);
    closeCompanyLogin();
    openCompanyDashboard(account.companyName);
    showToast(`Welcome back, ${account.companyName}!`);
  } else {
    document.getElementById('cl-error').style.display = 'block';
    // Shake
    const card = document.querySelector('#companyLoginModal .modal-card');
    card.style.animation = 'none'; card.offsetHeight;
    card.style.animation = 'shake 0.4s ease';
  }
}

/* ══════════════════════════════════════════════════════
   COMPANY DASHBOARD
   ══════════════════════════════════════════════════════ */
const DASHBOARD_FIELDS = [
  { key: 'companyName', label: 'Company Name', editable: false },
  { key: 'industry', label: 'Industry', editable: false },
  { key: 'companyEmail', label: 'Email', editable: false },
  { key: 'phone', label: 'Phone Number', editable: false },
  { key: 'location', label: 'Location', editable: false },
  { key: 'salaryOffer', label: 'Salary Offered', editable: false },
  { key: 'roleTypes', label: 'Job Types', editable: false },
  { key: 'vacancies', label: 'Job Vacancies', isVacancies: true },
  { key: 'description', label: 'Description', long: true, editable: false },
];

function addVacancyRow() {
  const container = document.getElementById('c-vacancies-list');
  const row = document.createElement('div');
  row.className = 'vacancy-row';
  row.style.cssText = 'display:flex; gap:10px; margin-bottom:10px;';
  row.innerHTML = `
    <input type="text" class="form-input vacancy-role" placeholder="e.g. Software Engineer" required style="flex:2;" />
    <input type="number" class="form-input vacancy-count" placeholder="No. of Vacancies" required style="flex:1;" />
    <button type="button" onclick="this.parentElement.remove()" style="background:transparent; border:none; color:#ef4444; cursor:pointer; font-size:1.2rem; padding:0 10px;">✕</button>
  `;
  container.appendChild(row);
}

function openCompanyDashboard(companyName) {
  const accounts = JSON.parse(localStorage.getItem('hirend_company_accounts') || '{}');
  const account = accounts[companyName.toLowerCase()];
  if (!account) return;

  document.getElementById('cd-company-name').textContent = account.companyName;
  const content = document.getElementById('cd-content');

  // Only show the vacancies field
  const vacList = account.data.vacancies || [];
  const vacHTML = vacList.length
    ? vacList.map(v => `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
        <span style="flex:2;color:var(--text-primary);">${escHTML(v.role)}</span>
        <span style="flex:1;color:#22d3ee;font-weight:600;">${escHTML(v.count)} vacancies</span>
      </div>`).join('')
    : '<p style="color:var(--text-muted);">No vacancies added yet.</p>';

  content.innerHTML = `
    <div class="cd-field" data-key="vacancies" data-editable="true" data-is-vacancies="true">
      <div class="cd-label" style="font-size:1rem;font-weight:700;margin-bottom:12px;">📋 Job Vacancies</div>
      <div class="cd-value">${vacHTML}</div>
    </div>`;

  document.getElementById('cd-edit-btn').style.display = '';
  document.getElementById('cd-save-btn').style.display = 'none';
  document.getElementById('companyDashboard').classList.add('active');
}

function closeCompanyDashboard() {
  document.getElementById('companyDashboard').classList.remove('active');
}

function enableEditMode() {
  const companyName = document.getElementById('cd-company-name').textContent;
  const accounts = JSON.parse(localStorage.getItem('hirend_company_accounts') || '{}');
  const account = accounts[companyName.toLowerCase()];
  
  const fields = document.querySelectorAll('#cd-content .cd-field');
  fields.forEach(field => {
    const editable = field.dataset.editable === 'true';
    if (!editable) return;
    
    const valueEl = field.querySelector('.cd-value');
    const key = field.dataset.key;
    const isVacancies = field.dataset.isVacancies === 'true';
    
    if (isVacancies) {
      const currentVal = account.data.vacancies || [];
      let editHTML = '<div class="cd-vacancies-edit">';
      currentVal.forEach(v => {
        editHTML += `<div style="display:flex;gap:5px;margin-bottom:8px;">
          <input type="text" class="cd-value-input cd-vac-role" value="${escHTML(v.role)}" style="flex:2" placeholder="Job Role">
          <input type="number" class="cd-value-input cd-vac-count" value="${escHTML(v.count)}" style="flex:1" placeholder="Count">
          <button type="button" onclick="this.parentElement.remove()" style="background:transparent; border:none; color:#ef4444; cursor:pointer; font-size:1.1rem; padding:0 8px;">✕</button>
        </div>`;
      });
      editHTML += `<button type="button" onclick="addEditVacancyRow(this)" style="background:transparent; border:1px dashed rgba(255,255,255,0.2); color:var(--text-secondary); padding:8px; border-radius:var(--radius-sm); cursor:pointer; width:100%; font-size:0.8rem; margin-top:5px;">+ Add Role</button></div>`;
      valueEl.innerHTML = editHTML;
    } else {
      const currentVal = valueEl.textContent;
      const isLong = DASHBOARD_FIELDS.find(f => f.key === key)?.long;
      if (isLong) {
        valueEl.innerHTML = `<textarea class="cd-value-input" data-key="${key}" rows="3">${currentVal === '—' ? '' : currentVal}</textarea>`;
      } else {
        valueEl.innerHTML = `<input class="cd-value-input" data-key="${key}" value="${currentVal === '—' ? '' : currentVal}" />`;
      }
    }
  });
  document.getElementById('cd-edit-btn').style.display = 'none';
  document.getElementById('cd-save-btn').style.display = '';
}

function addEditVacancyRow(btn) {
  const div = document.createElement('div');
  div.style.cssText = 'display:flex;gap:5px;margin-bottom:8px;';
  div.innerHTML = `
    <input type="text" class="cd-value-input cd-vac-role" placeholder="Job Role" style="flex:2">
    <input type="number" class="cd-value-input cd-vac-count" placeholder="Count" style="flex:1">
    <button type="button" onclick="this.parentElement.remove()" style="background:transparent; border:none; color:#ef4444; cursor:pointer; font-size:1.1rem; padding:0 8px;">✕</button>
  `;
  btn.parentNode.insertBefore(div, btn);
}

function saveCompanyEdits() {
  const companyName = document.getElementById('cd-company-name').textContent;
  const accounts = JSON.parse(localStorage.getItem('hirend_company_accounts') || '{}');
  const key = companyName.toLowerCase();
  const account = accounts[key];
  if (!account) return;

  // Read edited values
  document.querySelectorAll('#cd-content .cd-field').forEach(field => {
    if (field.dataset.editable === 'false') return;
    const fieldKey = field.dataset.key;
    if (field.dataset.isVacancies === 'true') {
      const rows = field.querySelectorAll('.cd-vacancies-edit > div');
      const newVacancies = [];
      rows.forEach(r => {
        const role = r.querySelector('.cd-vac-role')?.value.trim();
        const count = r.querySelector('.cd-vac-count')?.value.trim();
        if (role && count) newVacancies.push({ role, count });
      });
      account.data[fieldKey] = newVacancies;
    } else {
      const input = field.querySelector('.cd-value-input');
      if (input) account.data[fieldKey] = input.value.trim();
    }
  });

  accounts[key] = account;
  localStorage.setItem('hirend_company_accounts', JSON.stringify(accounts));

  // Also update the hirend_companies array
  const companies = JSON.parse(localStorage.getItem('hirend_companies') || '[]');
  const idx = companies.findIndex(c => c.companyName && c.companyName.toLowerCase() === key);
  if (idx !== -1) {
    Object.assign(companies[idx], account.data);
    localStorage.setItem('hirend_companies', JSON.stringify(companies));
  }

  showToast('Company details updated successfully! ✏️');
  openCompanyDashboard(companyName); // refresh display
}

function companyLogout() {
  localStorage.removeItem('hirend_logged_company');
  closeCompanyDashboard();
  showToast('Logged out successfully.', 'info');
}

function escHTML(str) {
  if (!str) return '—';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ── Click outside modal to close ── */
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('active');
  });
});

/* ── Auto-login check on page load ── */
window.addEventListener('DOMContentLoaded', () => {
  const logged = localStorage.getItem('hirend_logged_company');
  if (logged) {
    const accounts = JSON.parse(localStorage.getItem('hirend_company_accounts') || '{}');
    if (accounts[logged.toLowerCase()]) {
      openCompanyDashboard(logged);
    }
  }
});

/* ── Animated counters ── */
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const text = el.textContent;
      const num = parseInt(text.replace(/[^0-9]/g, ''));
      let suffix = '';
      if (text.includes('K')) suffix = 'K+';
      else if (text.includes('%')) suffix = '%';
      else if (text.includes('+')) suffix = '+';
      const duration = 2000;
      let start = null;
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(eased * num) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.hero-stat-num').forEach(el => counterObserver.observe(el));

/* ── Shake animation ── */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-8px)}80%{transform:translateX(8px)}}`;
document.head.appendChild(shakeStyle);
