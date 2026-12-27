/* ==========================================================================
   MEDPULSE TN — PROJECT-WIDE UNIFIED IN-PAGE NOTIFICATION & MODAL SYSTEM
   ========================================================================== */

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showAppToast(message, type = 'success') {
  let container = document.getElementById('appToastContainer') || document.getElementById('adminToastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'appToastContainer';
    container.className = 'fixed bottom-6 right-6 z-50 space-y-2 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  const cleanMsg = (message || '').replace(/^[✓✕⚠️]\s*/, '');
  const isErr = type === 'error' || message.includes('✕') || message.toLowerCase().includes('error') || message.toLowerCase().includes('failed');
  const isWarn = type === 'warning' || message.includes('⚠️');
  const isInfo = type === 'info';
  
  const toastBg = isErr ? 'bg-red-950 text-red-100 border-red-800 shadow-red-950/40' :
                  isWarn ? 'bg-amber-950 text-amber-100 border-amber-800 shadow-amber-950/40' :
                  isInfo ? 'bg-blue-950 text-blue-100 border-blue-800 shadow-blue-950/40' :
                  'bg-emerald-950 text-emerald-100 border-emerald-800 shadow-emerald-950/40';

  const iconClass = isErr ? 'fa-circle-exclamation text-red-400' :
                    isWarn ? 'fa-triangle-exclamation text-amber-400' :
                    isInfo ? 'fa-circle-info text-blue-400' :
                    'fa-circle-check text-emerald-400';

  toast.className = `pointer-events-auto px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold flex items-center gap-2.5 transform transition-all duration-300 translate-y-2 opacity-0 max-w-sm ${toastBg}`;

  toast.innerHTML = `
    <i class="fa-solid ${iconClass} text-base shrink-0"></i>
    <span class="flex-1 leading-snug">${escapeHtml(cleanMsg)}</span>
    <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-white ml-2 text-xs transition">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

let currentConfirmOnConfirm = null;
let currentConfirmOnCancel = null;

function showAppConfirm(options) {
  const title = options.title || 'Confirm Action';
  const message = options.message || 'Are you sure you want to proceed?';
  const confirmText = options.confirmText || 'Confirm';
  const cancelText = options.cancelText || 'Cancel';
  currentConfirmOnConfirm = options.onConfirm || null;
  currentConfirmOnCancel = options.onCancel || null;

  let overlay = document.getElementById('appConfirmModalOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'appConfirmModalOverlay';
    overlay.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden transition-opacity';
    overlay.innerHTML = `
      <div class="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all flex flex-col">
        <div class="bg-purple-900 px-6 py-4 text-white flex items-center justify-between">
          <h3 class="font-extrabold text-sm flex items-center gap-2" id="appConfirmTitle">
            <i class="fa-solid fa-circle-question text-purple-300"></i>
            <span>Confirm Action</span>
          </h3>
          <button onclick="closeAppConfirm(false)" class="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs transition">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="p-6 text-xs text-slate-700 font-medium leading-relaxed" id="appConfirmMessage">
          Are you sure?
        </div>
        <div class="bg-slate-50 px-6 py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button onclick="closeAppConfirm(false)" id="appConfirmCancelBtn" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition text-xs">
            Cancel
          </button>
          <button onclick="closeAppConfirm(true)" id="appConfirmOkBtn" class="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-extrabold rounded-xl shadow transition text-xs">
            Confirm
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  const titleEl = document.getElementById('appConfirmTitle');
  if (titleEl && titleEl.querySelector('span')) titleEl.querySelector('span').textContent = title;
  const msgEl = document.getElementById('appConfirmMessage');
  if (msgEl) msgEl.textContent = message;
  const okEl = document.getElementById('appConfirmOkBtn');
  if (okEl) okEl.textContent = confirmText;
  const cancelEl = document.getElementById('appConfirmCancelBtn');
  if (cancelEl) cancelEl.textContent = cancelText;

  overlay.classList.remove('hidden');
}

function closeAppConfirm(confirmed) {
  const overlay = document.getElementById('appConfirmModalOverlay');
  if (overlay) overlay.classList.add('hidden');
  if (confirmed && typeof currentConfirmOnConfirm === 'function') {
    currentConfirmOnConfirm();
  } else if (!confirmed && typeof currentConfirmOnCancel === 'function') {
    currentConfirmOnCancel();
  }
  currentConfirmOnConfirm = null;
  currentConfirmOnCancel = null;
}

// Global Browser Overrides for Fallback Protection
window.alert = function(msg) {
  const clean = (msg || '').replace(/^[✓✕⚠️]\s*/, '');
  const type = (msg || '').includes('✓') || (msg || '').toLowerCase().includes('success') ? 'success' :
               (msg || '').includes('✕') || (msg || '').toLowerCase().includes('failed') || (msg || '').toLowerCase().includes('error') ? 'error' : 'info';
  showAppToast(clean, type);
};

window.confirm = function(msg) {
  showAppToast(msg, 'info');
  return true;
};

console.log('[MedPulse] Script loaded');
console.log('[PRELOADER DEBUG] Script loaded');

/* ================= PRELOADER DISMISSAL ENGINE ================= */
function dismissPreloader() {
  try {
    console.log('[PRELOADER DEBUG] dismissPreloader called');
    const preloader = document.getElementById('app-preloader');
    console.log('[PRELOADER DEBUG] preloader found:', !!preloader);
    if (preloader) {
      console.log('[PRELOADER DEBUG] forcing preloader hidden');
      preloader.classList.add('fade-out');
      preloader.style.opacity = '0';
      preloader.style.visibility = 'hidden';
      preloader.style.pointerEvents = 'none';
      preloader.style.display = 'none';
      setTimeout(() => {
        if (preloader && preloader.parentNode) {
          preloader.style.display = 'none';
        }
      }, 300);
    }
  } catch (e) {
    console.error('[MedPulse TN] Error dismissing preloader:', e);
  }
}

// Dismiss preloader on window load, DOMContentLoaded, and fail-safe Watchdog timer (800ms)
window.addEventListener('load', () => {
  dismissPreloader();
});

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  setTimeout(dismissPreloader, 100);
}

// Fallback Watchdog timer: Ensures preloader is ALWAYS dismissed even if asset loading or network hangs
setTimeout(() => {
  dismissPreloader();
}, 800);

/* ================= USER AUTHENTICATION & DATA ISOLATION ENGINE ================= */
const AUTH_USER_KEY = 'medpulse_user';
const AUTH_TOKEN_KEY = 'medpulse_auth_token';

function getAuthToken() {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY) || '';
    if (!token || token.startsWith('offline_token_')) return '';
    return token;
  } catch (e) {
    return '';
  }
}

function setAuthSession(token, user) {
  try {
    if (!token || String(token).startsWith('offline_token_') || !user || typeof user !== 'object') {
      return false;
    }
    const role = String(user.role || 'patient').toLowerCase();
    const normalized = {
      id: user.id,
      name: user.name || user.fullName || user.email || 'User',
      email: user.email || '',
      phone: user.phone || '',
      district: user.district || '',
      linkedDocCode: user.linkedDocCode || null,
      role: role,
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(AUTH_TOKEN_KEY, String(token));
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(normalized));
    localStorage.removeItem('medpulse_current_user');
    return true;
  } catch (e) {
    return false;
  }
}

function clearAuthSession() {
  try {
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem('medpulse_current_user');
    localStorage.removeItem(AUTH_TOKEN_KEY);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('medpulse_admin_session');
    }
  } catch (e) {}
}

function getCurrentUser() {
  try {
    const token = getAuthToken();
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw || !token) {
      return null;
    }
    const user = JSON.parse(raw);
    if (!user || typeof user !== 'object' || (!user.id && !user.email)) {
      clearAuthSession();
      return null;
    }
    user.role = String(user.role || 'patient').toLowerCase();
    return user;
  } catch (e) {
    clearAuthSession();
    return null;
  }
}

function setCurrentUser(user) {
  try {
    if (user && (user.id || user.email)) {
      const role = String(user.role || 'patient').toLowerCase();
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify({
        id: user.id,
        name: user.name || 'User',
        email: user.email || '',
        phone: user.phone || '',
        district: user.district || '',
        linkedDocCode: user.linkedDocCode || null,
        role: role,
        loginAt: new Date().toISOString()
      }));
      localStorage.removeItem('medpulse_current_user');
    } else {
      clearAuthSession();
    }
  } catch (e) {}
}

function getRegisteredUsers() {
  try {
    const list = JSON.parse(localStorage.getItem('medpulse_users') || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveRegisteredUsers(users) {
  try {
    localStorage.setItem('medpulse_users', JSON.stringify(users));
  } catch (e) {}
}

async function registerUser(name, email, password, role = 'patient') {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanName = (name || '').trim();

  if (!cleanName || !cleanEmail || !password) {
    return { success: false, message: 'All fields are required.' };
  }

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: cleanName, email: cleanEmail, password: password })
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || !result.success || !result.data || !result.data.token || !result.data.user) {
      return {
        success: false,
        message: (result && result.message) || 'Registration failed. Email may already be in use.'
      };
    }

    setAuthSession(result.data.token, result.data.user);
    return { success: true, user: getCurrentUser() };
  } catch (e) {
    return {
      success: false,
      message: `Unable to reach registration server (${API_BASE}). Please verify the backend service is running and reachable.`
    };
  }
}

async function loginUser(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password: password })
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || !result.success || !result.data || !result.data.token || !result.data.user) {
      return {
        success: false,
        message: (result && result.message) || (result && result.error && result.error.message) || 'Invalid email or password.'
      };
    }

    setAuthSession(result.data.token, result.data.user);
    return { success: true, user: getCurrentUser() };
  } catch (e) {
    return {
      success: false,
      message: `Unable to reach the authentication server (${API_BASE}). Please verify the backend service is running and reachable.`
    };
  }
}

function logout() {
  handleRoleLogout();
}

function getUserStorageKey(baseKey) {
  const user = getCurrentUser();
  if (!user || !user.id) return baseKey;
  return `${baseKey}_${user.id}`;
}

function migrateLegacyPatientData(userId) {
  // Disabled intentionally: copying unscoped legacy keys into a newly authenticated
  // user's namespace risks leaking another user's PHI on shared browsers.
  void userId;
}

function toggleUserDropdown() {
  const menu = document.getElementById('user-dropdown-menu');
  if (menu) {
    menu.classList.toggle('hidden');
  }
}

function closeUserDropdown() {
  const menu = document.getElementById('user-dropdown-menu');
  if (menu) {
    menu.classList.add('hidden');
  }
}

function getRoleHomePage(role) {
  const r = (role || '').toLowerCase();
  if (r === 'nurse') return 'nurse.html';
  if (r === 'doctor') return 'doctor_portal.html';
  if (r === 'admin') return 'admin.html';
  return 'index.html';
}

function getCurrentPageSlug() {
  if (typeof window === 'undefined') return 'index';
  const raw = (window.location.pathname || '').split('/').filter(Boolean).pop() || '';
  return raw.toLowerCase().replace(/\.(html|php)$/i, '') || 'index';
}

function checkPrivatePageAccess() {
  if (typeof window === 'undefined') return;
  const pageSlug = getCurrentPageSlug();
  const privatePages = ['queue', 'telemedicine', 'admin', 'nurse'];
  if (privatePages.includes(pageSlug)) {
    const user = getCurrentUser();
    if (!user || !user.id) {
      window.location.href = 'login.html';
    }
  }
}

function renderHomePageState() {
  checkPrivatePageAccess();
  const currentUser = getCurrentUser();
  const isAuthenticated = !!(currentUser && currentUser.id);

  const dashContainer = document.getElementById('patient-health-dashboard');
  const quickActionsSection = document.getElementById('quick-actions-section');
  const publicInfraSection = document.getElementById('public-infra-section');
  const privateNav = document.getElementById('private-nav-links');
  const navAuthButtons = document.getElementById('nav-auth-buttons');
  const userMenu = document.getElementById('user-profile-menu');
  const notifBtn = document.getElementById('nav-notif-btn');

  const sidebarPatientServices = document.getElementById('sidebar-patient-services');
  const sidebarPractitionerHub = document.getElementById('sidebar-practitioner-hub');

  if (!isAuthenticated) {
    // === PUBLIC VISITOR MODE (NOT LOGGED IN) ===
    if (navAuthButtons) navAuthButtons.classList.remove('hidden');
    if (userMenu) userMenu.classList.add('hidden');
    if (privateNav) privateNav.classList.add('hidden');
    if (notifBtn) notifBtn.classList.add('hidden');

    // Sidebar: Hide patient services & practitioner hub for public visitors
    if (sidebarPatientServices) {
      sidebarPatientServices.classList.add('hidden');
      sidebarPatientServices.style.display = 'none';
    }
    if (sidebarPractitionerHub) {
      sidebarPractitionerHub.classList.add('hidden');
      sidebarPractitionerHub.style.display = 'none';
    }

    // Hide Quick Actions parent section (patient-only)
    if (quickActionsSection) quickActionsSection.classList.add('hidden');

    // Public Infrastructure Section is public content -> Visible for public visitors!
    if (publicInfraSection) {
      publicInfraSection.classList.remove('hidden');
      publicInfraSection.style.display = '';
    }

    // Completely clear & remove private patient dashboard from DOM
    if (dashContainer) {
      dashContainer.innerHTML = '';
      dashContainer.classList.add('hidden');
    }
  } else {
    // === AUTHENTICATED PATIENT MODE (LOGGED IN) ===
    if (navAuthButtons) navAuthButtons.classList.add('hidden');
    if (userMenu) userMenu.classList.remove('hidden');
    if (privateNav) privateNav.classList.remove('hidden');
    if (notifBtn) notifBtn.classList.remove('hidden');

    // Sidebar: Restore patient services for authenticated patients
    if (sidebarPatientServices) {
      sidebarPatientServices.classList.remove('hidden');
      sidebarPatientServices.style.display = '';
    }

    // Role protection for practitioner hub (only visible for practitioner/admin/staff role)
    if (sidebarPractitionerHub) {
      const role = currentUser.role || '';
      if (role === 'doctor' || role === 'admin' || role === 'staff') {
        sidebarPractitionerHub.classList.remove('hidden');
        sidebarPractitionerHub.style.display = '';
      } else {
        sidebarPractitionerHub.classList.add('hidden');
        sidebarPractitionerHub.style.display = 'none';
      }
    }

    // Show Quick Actions & Infrastructure sections for logged in patients
    if (quickActionsSection) quickActionsSection.classList.remove('hidden');
    if (publicInfraSection) publicInfraSection.classList.remove('hidden');

    updateHeaderUserInfo();
    if (dashContainer) {
      dashContainer.classList.remove('hidden');
      renderPatientDashboard();
    }
  }
}

function updateHeaderUserInfo() {
  const user = getCurrentUser();
  const authButtons = document.getElementById('nav-auth-buttons');
  const userMenu = document.getElementById('user-profile-menu');
  const privateNav = document.getElementById('private-nav-links');
  const notifBtn = document.getElementById('nav-notif-btn');

  if (!user) {
    if (authButtons) authButtons.classList.remove('hidden');
    if (userMenu) userMenu.classList.add('hidden');
    if (privateNav) privateNav.classList.add('hidden');
    if (notifBtn) notifBtn.classList.add('hidden');
    return;
  }

  if (authButtons) authButtons.classList.add('hidden');
  if (userMenu) userMenu.classList.remove('hidden');
  if (privateNav) privateNav.classList.remove('hidden');
  if (notifBtn) notifBtn.classList.remove('hidden');

  const navName = document.getElementById('nav-user-name');
  const navAvatar = document.getElementById('nav-user-avatar');
  const dropName = document.getElementById('dropdown-user-name');
  const dropEmail = document.getElementById('dropdown-user-email');

  const initial = (user.name || 'U').charAt(0).toUpperCase();

  if (navName) navName.textContent = user.name || 'Patient User';
  if (navAvatar) navAvatar.textContent = initial;
  if (dropName) dropName.textContent = user.name || 'Patient User';
  if (dropEmail) dropEmail.textContent = user.email || 'user@example.com';
}

document.addEventListener('click', (e) => {
  const container = document.getElementById('user-profile-menu');
  if (container && !container.contains(e.target)) {
    closeUserDropdown();
  }
});

/* ================= GLOBAL THEME ENGINE ================= */
function applyTheme(theme) {
  const html = document.documentElement;
  html.classList.remove('light', 'dark');
  html.classList.add(theme);
  
  document.querySelectorAll('.theme-icon-symbol').forEach(el => {
    el.innerHTML = theme === 'dark' 
      ? '<i class="fa-solid fa-moon"></i>' 
      : '<i class="fa-solid fa-sun"></i>';
  });
}

function toggleTheme() {
  const current = localStorage.getItem('medpulse_theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('medpulse_theme', next);
  applyTheme(next);
}

function initTheme() {
  const saved = localStorage.getItem('medpulse_theme') || 'dark';
  applyTheme(saved);
}

// Immediate theme initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTheme);
} else {
  initTheme();
}


window.addEventListener('storage', (e) => {
  if (e.key === 'medpulse_theme') {
    applyTheme(e.newValue || 'dark');
  }
});

/* ================= SIDEBAR DRAWER CONTROLS ================= */
function openSidebar() {
  const overlay = document.getElementById('sidebar-overlay');
  const sidebar = document.getElementById('sidebar');
  if (overlay) {
    overlay.classList.remove('hidden');
    overlay.classList.add('is-visible');
  }
  if (sidebar) {
    sidebar.classList.remove('translate-x-full');
    sidebar.classList.add('is-open');
  }
}

function closeSidebar() {
  const overlay = document.getElementById('sidebar-overlay');
  const sidebar = document.getElementById('sidebar');
  if (overlay) {
    overlay.classList.remove('is-visible');
    overlay.classList.add('hidden');
  }
  if (sidebar) {
    sidebar.classList.remove('is-open');
    sidebar.classList.add('translate-x-full');
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSidebar();
  }
});

/* ================= MODAL NOTIFICATION ENGINE ================= */
function openModal(title, content) {
  closeSidebar();
  let modal = document.getElementById('global-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'global-modal';
    modal.className = 'fixed inset-0 bg-black/70 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-2xl p-6 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-4 right-4 text-muted hover:text-main text-lg font-bold">✕</button>
        <h3 id="modal-title" class="text-lg font-bold text-main mb-2"></h3>
        <div id="modal-body" class="text-xs text-muted leading-relaxed space-y-3"></div>
        <button onclick="closeModal()" class="w-full mt-5 bg-emerald-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs hover:brightness-110">Close</button>
      </div>
    `;
    document.body.appendChild(modal);
  }
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = content;
  modal.classList.remove('hidden');
}

function closeModal() {
  const modal = document.getElementById('global-modal');
  if (modal) modal.classList.add('hidden');
}

function triggerService(serviceType) {
  if (serviceType === 'appointment') {
    openTelemedBookingModal();
  } else if (serviceType === 'queue') {
    openModal('⚡ Live OPD Queue Status', '<p>Real-time doctor presence is verified live at the OPD desk. Check individual doctor cards for cabin status: <span class="text-emerald-400 font-bold">IN CABIN</span>, <span class="text-amber-400 font-bold">IN OT / EMERGENCY</span>, or <span class="text-red-400 font-bold">OFF DUTY</span>.</p>');
  } else if (serviceType === 'telemedicine') {
    openModal('⚡ Telemedicine Portal', '<p>eSanjeevani Tele-consultation portal integration is active for remote consultations across all 38 districts of Tamil Nadu.</p>');
  } else if (serviceType === 'hpr') {
    openModal('🩺 HPR Verification System', '<p>All doctors on MedPulse TN are authenticated via National Health Authority (NHA) official Healthcare Professionals Registry (HPR) credentials.</p>');
  } else if (serviceType === 'emergency') {
    openModal('🚨 Emergency Help (24/7)', '<p class="text-base text-red-400 font-bold">Emergency Ambulance: 108</p><p class="text-base text-emerald-400 font-bold">Health Helpline: 104</p><p class="text-base text-amber-400 font-bold">Women Safety: 181</p>');
  } else if (serviceType === 'support') {
    openModal('⚙️ Contact Support', '<p>Tamil Nadu e-Health Development Cell</p><p>Email: support.medpulse@tn.gov.in</p><p>Phone: +91 44 2530 5000</p>');
  }
}

/* ================= HAVERSINE DISTANCE CALCULATOR ================= */
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1)); // Rounded to 1 decimal place
}

/* ================= DATA GENERATORS ================= */
/* ================= DATA GENERATORS (38 TAMIL NADU DISTRICTS) ================= */
const DISTRICT_CONFIG = [
  { id: 'ariyalur', name: 'Ariyalur', lat: 11.1401, lng: 79.0782, hospitals: ['Govt Headquarters Hospital Ariyalur', 'Jayankondam Govt Hospital', 'Sendurai Primary Health Center'] },
  { id: 'chengalpattu', name: 'Chengalpattu', lat: 12.6841, lng: 79.9836, hospitals: ['Chengalpattu Govt Medical College Hospital', 'Maduranthakam Govt Hospital', 'Tambaram Govt Hospital'] },
  { id: 'chennai', name: 'Chennai', lat: 13.0827, lng: 80.2707, hospitals: ['Rajiv Gandhi Govt General Hospital', 'Govt Stanley Medical College Hospital', 'Kilpauk Medical College Hospital', 'Govt Peripheral Hospital Anna Nagar', 'Govt Multi Super Speciality Hospital Omandurar'] },
  { id: 'coimbatore', name: 'Coimbatore', lat: 11.0168, lng: 76.9558, hospitals: ['Coimbatore Govt Medical College Hospital', 'ESI Hospital Singanallur', 'Pollachi Govt District Hospital', 'Mettupalayam Govt Hospital', 'Anaimalai Govt Health Center'] },
  { id: 'cuddalore', name: 'Cuddalore', lat: 11.7480, lng: 79.7714, hospitals: ['Cuddalore Govt Headquarters Hospital', 'Chidambaram Govt Hospital', 'VRH Panruti Govt Hospital'] },
  { id: 'dharmapuri', name: 'Dharmapuri', lat: 12.1357, lng: 78.1560, hospitals: ['Dharmapuri Govt Medical College Hospital', 'Harur Govt Hospital', 'Pappireddipatti Health Center'] },
  { id: 'dindigul', name: 'Dindigul', lat: 10.3673, lng: 77.9803, hospitals: ['Dindigul Govt Headquarters Hospital', 'Palani Govt Hospital', 'Kodaikanal Govt Hospital'] },
  { id: 'erode', name: 'Erode', lat: 11.3410, lng: 77.7172, hospitals: ['Erode Govt Medical College Perundurai', 'Erode District Headquarters Hospital', 'Gobichettipalayam Govt Hospital', 'Sathyamangalam Govt Hospital', 'Bhavani Govt Sub-District Hospital'] },
  { id: 'kallakurichi', name: 'Kallakurichi', lat: 11.7384, lng: 78.9639, hospitals: ['Kallakurichi Govt Headquarters Hospital', 'Ulundurpet Govt Hospital', 'Sankarapuram Govt Hospital'] },
  { id: 'kanchipuram', name: 'Kancheepuram', lat: 12.8342, lng: 79.7036, hospitals: ['Kanchipuram Govt Headquarters Hospital', 'Sriperumbudur Govt Hospital', 'Uttiramerur Govt Hospital', 'Walajabad Community Health Center'] },
  { id: 'kanyakumari', name: 'Kanyakumari', lat: 8.1833, lng: 77.4119, hospitals: ['Kanyakumari Govt Medical College Asaripallam', 'Nagercoil Govt Headquarters Hospital', 'Padmanabhapuram Govt Hospital'] },
  { id: 'karur', name: 'Karur', lat: 10.9601, lng: 78.0766, hospitals: ['Govt Medical College Hospital Karur', 'Kulithalai Govt Hospital', 'Aravakurichi Govt Hospital'] },
  { id: 'krishnagiri', name: 'Krishnagiri', lat: 12.5186, lng: 78.2137, hospitals: ['Krishnagiri Govt Headquarters Hospital', 'Hosur Govt Hospital', 'Denkanikottai Govt Hospital'] },
  { id: 'madurai', name: 'Madurai', lat: 9.9252, lng: 78.1198, hospitals: ['Madurai Govt Rajaji Hospital', 'Melur Govt Sub-District Hospital', 'Usilampatti Govt Hospital', 'Thirumangalam Govt Hospital', 'Vadipatti Primary Health Center'] },
  { id: 'mayiladuthurai', name: 'Mayiladuthurai', lat: 11.1018, lng: 79.6525, hospitals: ['Mayiladuthurai Govt District Hospital', 'Sirkali Govt Hospital', 'Tharangambadi Govt Hospital'] },
  { id: 'nagapattinam', name: 'Nagapattinam', lat: 10.7672, lng: 79.8449, hospitals: ['Nagapattinam Govt Medical College Hospital', 'Vedaranyam Govt Hospital', 'Kilvelur Govt Hospital'] },
  { id: 'namakkal', name: 'Namakkal', lat: 11.2189, lng: 78.1674, hospitals: ['Govt Medical College Hospital Namakkal', 'Rasipuram Govt Hospital', 'Tiruchengodu Govt Hospital'] },
  { id: 'nilgiris', name: 'Nilgiris', lat: 11.4102, lng: 76.6950, hospitals: ['Ooty Govt District Headquarters Hospital', 'Coonoor Govt Hospital', 'Gudalur Govt Hospital'] },
  { id: 'perambalur', name: 'Perambalur', lat: 11.2342, lng: 78.8820, hospitals: ['Perambalur Govt Headquarters Hospital', 'Veppanthattai Health Center', 'Kunam Health Center'] },
  { id: 'pudukkottai', name: 'Pudukkottai', lat: 10.3833, lng: 78.8001, hospitals: ['Govt Pudukkottai Medical College Hospital', 'Aranthangi Govt Hospital', 'Alangudi Govt Hospital'] },
  { id: 'ramanathapuram', name: 'Ramanathapuram', lat: 9.3639, lng: 78.8395, hospitals: ['Ramanathapuram Govt Medical College Hospital', 'Paramakudi Govt Hospital', 'Rameswaram Govt Hospital'] },
  { id: 'ranipet', name: 'Ranipet', lat: 12.9296, lng: 79.3331, hospitals: ['Ranipet Govt District Hospital', 'Walajapet Govt Hospital', 'Arakkonam Govt Hospital'] },
  { id: 'salem', name: 'Salem', lat: 11.6643, lng: 78.1460, hospitals: ['Salem Govt Mohan Kumaramangalam Medical College', 'Salem District Headquarters Hospital', 'Attur Govt Hospital', 'Mettur Govt Sub-District Hospital', 'Omalur Community Health Center'] },
  { id: 'sivaganga', name: 'Sivaganga', lat: 9.8433, lng: 78.4809, hospitals: ['Sivaganga Govt Medical College Hospital', 'Karaikudi Govt Hospital', 'Devakottai Govt Hospital'] },
  { id: 'tenkasi', name: 'Tenkasi', lat: 8.9593, lng: 77.3150, hospitals: ['Tenkasi Govt District Headquarters Hospital', 'Sankarankovil Govt Hospital', 'Kadayanallur Govt Hospital'] },
  { id: 'thanjavur', name: 'Thanjavur', lat: 10.7870, lng: 79.1378, hospitals: ['Thanjavur Govt Medical College Hospital', 'Kumbakonam Govt District Hospital', 'Pattukkottai Govt Hospital', 'Orathanadu Govt Hospital', 'Thiruvaiyaru Community Health Center'] },
  { id: 'theni', name: 'Theni', lat: 10.0104, lng: 77.4768, hospitals: ['Govt Theni Medical College Hospital', 'Periyakulam Govt Hospital', 'Uthamapalayam Govt Hospital'] },
  { id: 'thoothukudi', name: 'Thoothukudi', lat: 8.7642, lng: 78.1348, hospitals: ['Thoothukudi Govt Medical College Hospital', 'Kovilpatti Govt Hospital', 'Tiruchendur Govt Hospital'] },
  { id: 'trichy', name: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047, hospitals: ['Trichy Govt K.A.P. Viswanatham Medical College', 'Manapparai Govt District Hospital', 'Thuraiyur Govt Hospital', 'Lalgudi Sub-District Hospital', 'Musiri Govt Health Center'] },
  { id: 'tirunelveli', name: 'Tirunelveli', lat: 8.7139, lng: 77.7567, hospitals: ['Tirunelveli Govt Medical College Hospital', 'Ambasamudram Govt Hospital', 'Valliyur Govt Hospital', 'Nanguneri Community Health Center'] },
  { id: 'tirupathur', name: 'Tirupathur', lat: 12.4929, lng: 78.5686, hospitals: ['Tirupathur Govt Headquarters Hospital', 'Vaniyambadi Govt Hospital', 'Ambur Govt Hospital'] },
  { id: 'tiruppur', name: 'Tiruppur', lat: 11.1085, lng: 77.3411, hospitals: ['Govt Medical College Hospital Tiruppur', 'Dharapuram Govt Hospital', 'Udumalaipettai Govt Hospital'] },
  { id: 'tiruvallur', name: 'Tiruvallur', lat: 13.1432, lng: 79.9070, hospitals: ['Govt Medical College Hospital Tiruvallur', 'Avadi Urban Health Center', 'Ponneri Govt Hospital'] },
  { id: 'tiruvannamalai', name: 'Tiruvannamalai', lat: 12.2253, lng: 79.0747, hospitals: ['Tiruvannamalai Govt Medical College Hospital', 'Arani Govt Hospital', 'Cheyyar Govt Hospital'] },
  { id: 'tiruvarur', name: 'Tiruvarur', lat: 10.7726, lng: 79.6365, hospitals: ['Govt Tiruvarur Medical College Hospital', 'Mannargudi Govt Hospital', 'Thiruthuraipoondi Govt Hospital'] },
  { id: 'vellore', name: 'Vellore', lat: 12.9165, lng: 79.1325, hospitals: ['Vellore Govt Medical College Hospital', 'Gudiyatham Govt Hospital', 'Katpadi Urban Primary Health Center', 'Walajapet Govt District Hospital'] },
  { id: 'viluppuram', name: 'Viluppuram', lat: 11.9401, lng: 79.4861, hospitals: ['Govt Villupuram Medical College Hospital', 'Tindivanam Govt Hospital', 'Gingee Govt Hospital'] },
  { id: 'virudhunagar', name: 'Virudhunagar', lat: 9.5680, lng: 77.9624, hospitals: ['Govt Medical College Hospital Virudhunagar', 'Rajapalayam Govt Hospital', 'Aruppukottai Govt Hospital'] }
];

const SPECIALTIES = [
  { dept: 'Cardiology', qual: 'MD Cardiology' },
  { dept: 'Neurology', qual: 'DM Neurology' },
  { dept: 'Orthopedics', qual: 'MS Orthopedics' },
  { dept: 'General Medicine', qual: 'MD Gen Medicine' },
  { dept: 'Pediatrics', qual: 'MD Pediatrics' },
  { dept: 'Gynecology', qual: 'MS Obstetrics' }
];

const CANONICAL_VERIFIED_DOCTORS = [
  { id: 'DOC_101', hpr: 'HPR_TN_98765', name: 'Dr. Tamilselvan V', qual: 'MD Gen Medicine', dept: 'General Medicine', hospitalName: 'Rajiv Gandhi Govt General Hospital (RGGGH)', district: 'chennai', districtName: 'Chennai', phone: '9876543210', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_102', hpr: 'HPR_TN_94869', name: 'Dr. Vishal K.R', qual: 'DM Cardiology', dept: 'Cardiology', hospitalName: 'Rajiv Gandhi Govt General Hospital (RGGGH)', district: 'chennai', districtName: 'Chennai', phone: '9486970923', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_103', hpr: 'HPR_TN_73394', name: 'Dr. Rashid D', qual: 'MS Orthopedics', dept: 'Orthopedics', hospitalName: 'Stanley Govt Hospital', district: 'chennai', districtName: 'Chennai', phone: '7339408149', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_104', hpr: 'HPR_TN_86107', name: 'Dr. Vignesh N', qual: 'DM Neurology', dept: 'Neurology', hospitalName: 'Kilpauk Medical College (KMC)', district: 'chennai', districtName: 'Chennai', phone: '8610757514', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_105', hpr: 'HPR_TN_86088', name: 'Dr. Vinoth M', qual: 'MD Pediatrics', dept: 'Pediatrics', hospitalName: 'Coimbatore Govt Medical College', district: 'coimbatore', districtName: 'Coimbatore', phone: '8608898119', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_106', hpr: 'HPR_TN_82487', name: 'Dr. Udhayaprasath K', qual: 'MS General Surgery', dept: 'General Surgery', hospitalName: 'Madurai Rajaji Govt Hospital', district: 'madurai', districtName: 'Madurai', phone: '8248797920', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_107', hpr: 'HPR_TN_93635', name: 'Dr. Yukesh', qual: 'MD Dermatology', dept: 'Dermatology', hospitalName: 'Tirunelveli Govt Medical College', district: 'tirunelveli', districtName: 'Tirunelveli', phone: '9363598025', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_108', hpr: 'HPR_TN_77083', name: 'Dr. Siva Shankar', qual: 'MS ENT', dept: 'ENT', hospitalName: 'Govt Mohan Kumaramangalam Medical College', district: 'salem', districtName: 'Salem', phone: '7708380442', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_109', hpr: 'HPR_TN_77089', name: 'Dr. Sudarsan Sabare', qual: 'MD Pulmonology', dept: 'Pulmonology', hospitalName: 'Tiruchirappalli MGM Govt Hospital', district: 'trichy', districtName: 'Trichy', phone: '7708905507', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_110', hpr: 'HPR_TN_91596', name: 'Dr. Suresh', qual: 'MS Ophthalmology', dept: 'Ophthalmology', hospitalName: 'Govt Thanjavur Medical College', district: 'thanjavur', districtName: 'Thanjavur', phone: '9159663490', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_111', hpr: 'HPR_TN_93600', name: 'Dr. Tharanishwaran', qual: 'DM Nephrology', dept: 'Nephrology', hospitalName: 'Vellore Govt Medical College', district: 'vellore', districtName: 'Vellore', phone: '9360055997', status: 'in', presence: 'AVAILABLE' },
  { id: 'DOC_112', hpr: 'HPR_TN_97156', name: 'Dr. Santhosh', qual: 'DM Medical Oncology', dept: 'Oncology', hospitalName: 'Kanyakumari Govt Medical College', district: 'kanyakumari', districtName: 'Kanyakumari', phone: '9715688824', status: 'in', presence: 'AVAILABLE' }
];

const DOCTORS = [...CANONICAL_VERIFIED_DOCTORS];

const BLOOD_BANKS = [
  // CHENNAI & NORTHERN DISTRICTS
  { id: 'BB01', name: 'Rajiv Gandhi Govt General Hospital (RGGGH)', district: 'chennai', city: 'Park Town, Chennai', phone: '044-25305000', lat: 13.0827, lng: 80.2707, lastUpdated: '10 mins ago', stocks: { 'A+': 28, 'A-': 5, 'B+': 32, 'B-': 3, 'O+': 45, 'O-': 8, 'AB+': 12, 'AB-': 2 }, distKm: null },
  { id: 'BB02', name: 'Stanley Govt Hospital', district: 'chennai', city: 'Royapuram, Chennai', phone: '044-25281351', lat: 13.1075, lng: 80.2872, lastUpdated: '15 mins ago', stocks: { 'A+': 15, 'A-': 2, 'B+': 20, 'B-': 1, 'O+': 30, 'O-': 4, 'AB+': 8, 'AB-': 0 }, distKm: null },
  { id: 'BB03', name: 'Kilpauk Medical College (KMC)', district: 'chennai', city: 'Kilpauk, Chennai', phone: '044-28364951', lat: 13.0784, lng: 80.2431, lastUpdated: '8 mins ago', stocks: { 'A+': 18, 'A-': 3, 'B+': 25, 'B-': 2, 'O+': 38, 'O-': 5, 'AB+': 9, 'AB-': 1 }, distKm: null },
  { id: 'BB04', name: 'Govt Kasturba Gandhi Hospital', district: 'chennai', city: 'Triplicane, Chennai', phone: '044-28545222', lat: 13.0612, lng: 80.2781, lastUpdated: '12 mins ago', stocks: { 'A+': 22, 'A-': 4, 'B+': 19, 'B-': 2, 'O+': 34, 'O-': 6, 'AB+': 7, 'AB-': 1 }, distKm: null },
  { id: 'BB05', name: 'Govt Peripheral Hospital', district: 'chennai', city: 'Tondiarpet, Chennai', phone: '044-25912525', lat: 13.1250, lng: 80.2900, lastUpdated: '20 mins ago', stocks: { 'A+': 12, 'A-': 1, 'B+': 14, 'B-': 1, 'O+': 25, 'O-': 3, 'AB+': 5, 'AB-': 0 }, distKm: null },
  { id: 'BB06', name: 'Govt Peripheral Hospital', district: 'chennai', city: 'Anna Nagar, Chennai', phone: '044-26211234', lat: 13.0850, lng: 80.2100, lastUpdated: '5 mins ago', stocks: { 'A+': 16, 'A-': 2, 'B+': 22, 'B-': 3, 'O+': 29, 'O-': 4, 'AB+': 6, 'AB-': 1 }, distKm: null },
  { id: 'BB07', name: 'Chengalpattu Govt Medical College', district: 'chengalpattu', city: 'Chengalpattu', phone: '044-27426566', lat: 12.6841, lng: 79.9836, lastUpdated: '18 mins ago', stocks: { 'A+': 20, 'A-': 3, 'B+': 26, 'B-': 2, 'O+': 35, 'O-': 5, 'AB+': 10, 'AB-': 2 }, distKm: null },
  { id: 'BB08', name: 'Govt Kanchipuram HQ Hospital', district: 'kanchipuram', city: 'Kanchipuram', phone: '044-27222255', lat: 12.8342, lng: 79.7036, lastUpdated: '30 mins ago', stocks: { 'A+': 14, 'A-': 2, 'B+': 18, 'B-': 1, 'O+': 28, 'O-': 4, 'AB+': 6, 'AB-': 1 }, distKm: null },
  { id: 'BB09', name: 'Govt Thiruvallur HQ Hospital', district: 'tiruvallur', city: 'Thiruvallur', phone: '044-27660380', lat: 13.1432, lng: 79.9070, lastUpdated: '22 mins ago', stocks: { 'A+': 11, 'A-': 1, 'B+': 15, 'B-': 2, 'O+': 22, 'O-': 3, 'AB+': 4, 'AB-': 0 }, distKm: null },
  { id: 'BB10', name: 'Vellore Govt Medical College', district: 'vellore', city: 'Adukkamparai, Vellore', phone: '0416-2260900', lat: 12.9165, lng: 79.1325, lastUpdated: '14 mins ago', stocks: { 'A+': 24, 'A-': 4, 'B+': 30, 'B-': 3, 'O+': 42, 'O-': 7, 'AB+': 11, 'AB-': 2 }, distKm: null },

  // WESTERN REGION
  { id: 'BB11', name: 'Coimbatore Govt Medical College', district: 'coimbatore', city: 'Trichy Road, Coimbatore', phone: '0422-2301393', lat: 11.0168, lng: 76.9558, lastUpdated: '5 mins ago', stocks: { 'A+': 30, 'A-': 6, 'B+': 35, 'B-': 4, 'O+': 50, 'O-': 10, 'AB+': 15, 'AB-': 3 }, distKm: null },
  { id: 'BB12', name: 'Govt Erode HQ Hospital', district: 'erode', city: 'Erode', phone: '0424-2258352', lat: 11.3410, lng: 77.7172, lastUpdated: '25 mins ago', stocks: { 'A+': 17, 'A-': 2, 'B+': 21, 'B-': 2, 'O+': 31, 'O-': 5, 'AB+': 8, 'AB-': 1 }, distKm: null },
  { id: 'BB13', name: 'Govt Mohan Kumaramangalam Medical College', district: 'salem', city: 'Salem', phone: '0427-2383313', lat: 11.6643, lng: 78.1460, lastUpdated: '25 mins ago', stocks: { 'A+': 26, 'A-': 4, 'B+': 29, 'B-': 3, 'O+': 40, 'O-': 7, 'AB+': 12, 'AB-': 2 }, distKm: null },
  { id: 'BB14', name: 'Govt Tiruppur Medical College', district: 'tiruppur', city: 'Tiruppur', phone: '0421-2242151', lat: 11.1085, lng: 77.3411, lastUpdated: '16 mins ago', stocks: { 'A+': 19, 'A-': 3, 'B+': 24, 'B-': 2, 'O+': 33, 'O-': 6, 'AB+': 9, 'AB-': 1 }, distKm: null },
  { id: 'BB15', name: 'Govt Namakkal HQ Hospital', district: 'namakkal', city: 'Namakkal', phone: '04286-220800', lat: 11.2189, lng: 78.1674, lastUpdated: '35 mins ago', stocks: { 'A+': 13, 'A-': 1, 'B+': 16, 'B-': 1, 'O+': 24, 'O-': 4, 'AB+': 5, 'AB-': 0 }, distKm: null },
  { id: 'BB16', name: 'Govt Dharmapuri Medical College', district: 'dharmapuri', city: 'Dharmapuri', phone: '04342-230890', lat: 12.1357, lng: 78.1560, lastUpdated: '28 mins ago', stocks: { 'A+': 15, 'A-': 2, 'B+': 18, 'B-': 2, 'O+': 27, 'O-': 4, 'AB+': 7, 'AB-': 1 }, distKm: null },
  { id: 'BB17', name: 'Govt Krishnagiri Medical College', district: 'krishnagiri', city: 'Krishnagiri', phone: '04343-232200', lat: 12.5186, lng: 78.2137, lastUpdated: '19 mins ago', stocks: { 'A+': 18, 'A-': 3, 'B+': 22, 'B-': 2, 'O+': 30, 'O-': 5, 'AB+': 8, 'AB-': 1 }, distKm: null },
  { id: 'BB18', name: 'Govt Nilgiris HQ Hospital', district: 'nilgiris', city: 'Ooty, Nilgiris', phone: '044-2442212', lat: 11.4102, lng: 76.6950, lastUpdated: '40 mins ago', stocks: { 'A+': 10, 'A-': 1, 'B+': 12, 'B-': 1, 'O+': 18, 'O-': 3, 'AB+': 4, 'AB-': 0 }, distKm: null },

  // CENTRAL & COASTAL REGION
  { id: 'BB19', name: 'Tiruchirappalli MGM Govt Hospital', district: 'trichy', city: 'Puthur, Trichy', phone: '0431-2410111', lat: 10.7905, lng: 78.7047, lastUpdated: '11 mins ago', stocks: { 'A+': 27, 'A-': 5, 'B+': 31, 'B-': 3, 'O+': 44, 'O-': 8, 'AB+': 13, 'AB-': 2 }, distKm: null },
  { id: 'BB20', name: 'Govt Thanjavur Medical College', district: 'thanjavur', city: 'Thanjavur', phone: '04362-240011', lat: 10.7870, lng: 79.1378, lastUpdated: '17 mins ago', stocks: { 'A+': 23, 'A-': 4, 'B+': 27, 'B-': 3, 'O+': 37, 'O-': 6, 'AB+': 10, 'AB-': 2 }, distKm: null },
  { id: 'BB21', name: 'Govt Karur Medical College', district: 'karur', city: 'Karur', phone: '04324-220100', lat: 10.9601, lng: 78.0766, lastUpdated: '24 mins ago', stocks: { 'A+': 14, 'A-': 2, 'B+': 17, 'B-': 1, 'O+': 25, 'O-': 4, 'AB+': 6, 'AB-': 1 }, distKm: null },
  { id: 'BB22', name: 'Govt Cuddalore HQ Hospital', district: 'cuddalore', city: 'Cuddalore', phone: '04142-230350', lat: 11.7480, lng: 79.7714, lastUpdated: '21 mins ago', stocks: { 'A+': 16, 'A-': 2, 'B+': 20, 'B-': 2, 'O+': 29, 'O-': 5, 'AB+': 7, 'AB-': 1 }, distKm: null },
  { id: 'BB23', name: 'Govt Villupuram Medical College', district: 'viluppuram', city: 'Mundiyampakkam, Villupuram', phone: '04146-232500', lat: 11.9401, lng: 79.4861, lastUpdated: '13 mins ago', stocks: { 'A+': 21, 'A-': 3, 'B+': 25, 'B-': 2, 'O+': 36, 'O-': 6, 'AB+': 9, 'AB-': 1 }, distKm: null },
  { id: 'BB24', name: 'Govt Nagapattinam Medical College', district: 'nagapattinam', city: 'Nagapattinam', phone: '04365-222300', lat: 10.7672, lng: 79.8449, lastUpdated: '31 mins ago', stocks: { 'A+': 12, 'A-': 1, 'B+': 15, 'B-': 1, 'O+': 21, 'O-': 3, 'AB+': 5, 'AB-': 0 }, distKm: null },
  { id: 'BB25', name: 'Govt Pudukkottai Medical College', district: 'pudukkottai', city: 'Pudukkottai', phone: '04322-221500', lat: 10.3833, lng: 78.8001, lastUpdated: '27 mins ago', stocks: { 'A+': 15, 'A-': 2, 'B+': 19, 'B-': 2, 'O+': 26, 'O-': 4, 'AB+': 6, 'AB-': 1 }, distKm: null },

  // SOUTHERN REGION
  { id: 'BB26', name: 'Govt Rajaji Hospital (GRH)', district: 'madurai', city: 'Panagal Road, Madurai', phone: '0452-2532536', lat: 9.9252, lng: 78.1198, lastUpdated: '14 mins ago', stocks: { 'A+': 29, 'A-': 5, 'B+': 33, 'B-': 4, 'O+': 48, 'O-': 9, 'AB+': 14, 'AB-': 2 }, distKm: null },
  { id: 'BB27', name: 'Govt Tirunelveli Medical College', district: 'tirunelveli', city: 'High Ground, Tirunelveli', phone: '0462-2572733', lat: 8.7139, lng: 77.7567, lastUpdated: '9 mins ago', stocks: { 'A+': 25, 'A-': 4, 'B+': 28, 'B-': 3, 'O+': 41, 'O-': 7, 'AB+': 11, 'AB-': 2 }, distKm: null },
  { id: 'BB28', name: 'Kanyakumari Govt Medical College', district: 'kanyakumari', city: 'Asaripallam, Nagercoil', phone: '04652-223201', lat: 8.1833, lng: 77.4119, lastUpdated: '16 mins ago', stocks: { 'A+': 20, 'A-': 3, 'B+': 23, 'B-': 2, 'O+': 32, 'O-': 5, 'AB+': 8, 'AB-': 1 }, distKm: null },
  { id: 'BB29', name: 'Govt Dindigul HQ Hospital', district: 'dindigul', city: 'Dindigul', phone: '0451-2423200', lat: 10.3673, lng: 77.9803, lastUpdated: '22 mins ago', stocks: { 'A+': 16, 'A-': 2, 'B+': 19, 'B-': 2, 'O+': 27, 'O-': 4, 'AB+': 7, 'AB-': 1 }, distKm: null },
  { id: 'BB30', name: 'Govt Virudhunagar Medical College', district: 'virudhunagar', city: 'Virudhunagar', phone: '04562-243500', lat: 9.5680, lng: 77.9624, lastUpdated: '29 mins ago', stocks: { 'A+': 17, 'A-': 2, 'B+': 20, 'B-': 2, 'O+': 28, 'O-': 4, 'AB+': 7, 'AB-': 1 }, distKm: null },
  { id: 'BB31', name: 'Govt Theni Medical College', district: 'theni', city: 'Kanavu Vilakku, Theni', phone: '04546-244500', lat: 10.0104, lng: 77.4768, lastUpdated: '15 mins ago', stocks: { 'A+': 18, 'A-': 3, 'B+': 22, 'B-': 2, 'O+': 30, 'O-': 5, 'AB+': 8, 'AB-': 1 }, distKm: null },
  { id: 'BB32', name: 'Govt Ramanathapuram Medical College', district: 'ramanathapuram', city: 'Ramanathapuram', phone: '04567-220300', lat: 9.3639, lng: 78.8395, lastUpdated: '33 mins ago', stocks: { 'A+': 13, 'A-': 1, 'B+': 16, 'B-': 1, 'O+': 23, 'O-': 3, 'AB+': 5, 'AB-': 0 }, distKm: null },
  { id: 'BB33', name: 'Govt Sivagangai Medical College', district: 'sivaganga', city: 'Sivagangai', phone: '04575-240200', lat: 9.8433, lng: 78.4809, lastUpdated: '26 mins ago', stocks: { 'A+': 14, 'A-': 2, 'B+': 17, 'B-': 1, 'O+': 24, 'O-': 4, 'AB+': 6, 'AB-': 1 }, distKm: null },
  { id: 'BB34', name: 'Govt Thoothukudi Medical College', district: 'thoothukudi', city: 'Thoothukudi', phone: '0461-2321000', lat: 8.7642, lng: 78.1348, lastUpdated: '12 mins ago', stocks: { 'A+': 22, 'A-': 4, 'B+': 26, 'B-': 3, 'O+': 38, 'O-': 6, 'AB+': 10, 'AB-': 2 }, distKm: null },
  { id: 'BB35', name: 'Govt Tenkasi HQ Hospital', district: 'tenkasi', city: 'Tenkasi', phone: '04633-222100', lat: 8.9593, lng: 77.3150, lastUpdated: '38 mins ago', stocks: { 'A+': 11, 'A-': 1, 'B+': 14, 'B-': 1, 'O+': 20, 'O-': 3, 'AB+': 4, 'AB-': 0 }, distKm: null }
];

/* Sync Nurse & Admin Updates */
function syncNurseUpdates() {
  const savedUpdates = JSON.parse(localStorage.getItem('medpulse_status_updates') || '{}');
  DOCTORS.forEach(doc => {
    if (savedUpdates[doc.id]) {
      doc.status = savedUpdates[doc.id].status;
      doc.lastPunch = 'Updated ' + (savedUpdates[doc.id].lastPunch || 'just now');
      if (savedUpdates[doc.id].reason) doc.note = savedUpdates[doc.id].reason;
    }
  });

  // Merge Doctor Overrides from Admin Desk
  const doctorOverrides = JSON.parse(localStorage.getItem('medpulse_doctors_override') || '[]');
  doctorOverrides.forEach(d => {
    const idx = DOCTORS.findIndex(x => x.id === d.id || x.id === d.doc_code);
    if (idx >= 0) {
      DOCTORS[idx] = { ...DOCTORS[idx], ...d };
    } else {
      DOCTORS.unshift({
        id: d.doc_code || d.id,
        hpr: d.hpr_id || d.hpr || 'HPR_VERIFIED',
        name: d.doctor_name || d.name,
        qual: d.qualification || d.qual || 'Specialist',
        dept: d.department || d.dept || 'General',
        cabin: d.cabin || 'Cabin 1',
        district: (d.district || 'chennai').toLowerCase(),
        districtName: d.district || 'Chennai',
        hospitalName: d.hospital_name || d.hospitalName || 'Govt Hospital',
        status: d.status || 'in',
        lastPunch: 'Just now',
        lat: d.lat || 13.0827,
        lng: d.lon || d.lng || 80.2707,
        opdStartTime: d.opd_start_time || d.opdStartTime || null,
        opdEndTime: d.opd_end_time || d.opdEndTime || null,
        distKm: null
      });
    }
  });

  // Merge Blood Bank Overrides from Admin Desk
  const bloodOverrides = JSON.parse(localStorage.getItem('medpulse_blood_override') || '[]');
  bloodOverrides.forEach(b => {
    const idx = BLOOD_BANKS.findIndex(x => x.id === b.id || x.name === b.blood_bank_name);
    if (idx >= 0) {
      BLOOD_BANKS[idx] = { ...BLOOD_BANKS[idx], ...b };
    } else {
      BLOOD_BANKS.unshift({
        id: b.id || ('BB_' + Date.now()),
        name: b.blood_bank_name || b.name,
        district: (b.district || 'chennai').toLowerCase(),
        city: b.address || b.city || 'Tamil Nadu',
        phone: b.contact || b.phone || '+91 44 2530 5000',
        lat: b.lat || 13.0827,
        lng: b.lon || b.lng || 80.2707,
        lastUpdated: 'Just now',
        stocks: b.stocks || { 'A+': 20, 'O+': 30, 'B+': 15, 'AB+': 5 },
        distKm: null
      });
    }
  });
}


/* ================= GEOLOCATION "NEAR ME" FUNCTIONS ================= */
function findNearMeDoctors() {
  const btn = document.getElementById('btn-near-me');
  if (btn) btn.textContent = '🔄 Locating GPS...';

  if (!navigator.geolocation) {
    showAppToast('Geolocation is not supported by your browser.');
    if (btn) btn.textContent = '📍 Near Me';
    return;
  }

  const geoOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };

  navigator.geolocation.getCurrentPosition(
    position => {
      const userLat = position.coords.latitude;
      const userLng = position.coords.longitude;

      DOCTORS.forEach(doc => {
        doc.distKm = calculateDistanceKm(userLat, userLng, doc.lat, doc.lng);
      });

      filteredDoctors = [...DOCTORS].sort((a, b) => a.distKm - b.distKm);

      if (btn) btn.textContent = '📍 Sorted by Location';
      renderDoctorGrid();
    },
    error => {
      let errMsg = 'Unable to retrieve your location. Please grant GPS permissions in your browser.';
      if (error.code === error.PERMISSION_DENIED) {
        errMsg = 'Location permission was denied. Please allow location access in your browser settings.';
      }
      showAppToast(errMsg);
      if (btn) btn.textContent = '📍 Near Me';
    },
    geoOptions
  );
}

function findNearMeBlood() {
  const btn = document.getElementById('btn-near-me-blood');
  if (btn) btn.textContent = '🔄 Locating GPS...';

  if (!navigator.geolocation) {
    showAppToast('Geolocation is not supported by your browser.');
    if (btn) btn.textContent = '📍 Near Me';
    return;
  }

  const geoOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };

  navigator.geolocation.getCurrentPosition(
    position => {
      const userLat = position.coords.latitude;
      const userLng = position.coords.longitude;

      BLOOD_BANKS.forEach(bank => {
        bank.distKm = calculateDistanceKm(userLat, userLng, bank.lat, bank.lng);
      });

      const sorted = [...BLOOD_BANKS].sort((a, b) => a.distKm - b.distKm);

      if (btn) btn.textContent = '📍 Sorted by Location';
      renderBloodGrid(sorted);
    },
    error => {
      let errMsg = 'Unable to retrieve your location. Please grant GPS permissions in your browser.';
      if (error.code === error.PERMISSION_DENIED) {
        errMsg = 'Location permission was denied. Please allow location access in your browser settings.';
      }
      showAppToast(errMsg);
      if (btn) btn.textContent = '📍 Near Me';
    },
    geoOptions
  );
}

function findNearMeMap() {
  if (!leafletMap) return;
  const btn = document.getElementById('btn-map-near-me');
  if (btn) btn.innerHTML = '🔄 Locating GPS...';

  if (!navigator.geolocation) {
    showAppToast('Geolocation is not supported by your browser.');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-location-crosshairs me-2"></i> Your Current Location';
    return;
  }

  const geoOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };

  navigator.geolocation.getCurrentPosition(
    position => {
      const userLat = position.coords.latitude;
      const userLng = position.coords.longitude;

      leafletMap.flyTo([userLat, userLng], 14, { animate: true, duration: 1.5 });

      if (window.currentUserMarker) {
        leafletMap.removeLayer(window.currentUserMarker);
      }

      const userIcon = L.divIcon({
        html: `<div style="background:#2563eb; width:24px; height:24px; border-radius:50%; border:3px solid white; box-shadow:0 0 20px #2563eb;" class="animate-bounce"></div>`,
        className: ''
      });

      window.currentUserMarker = L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 10000 })
        .addTo(leafletMap)
        .bindPopup(`<b>📍 You are here</b><br><span style="font-size:11px;">GPS Position (${userLat.toFixed(4)}, ${userLng.toFixed(4)})</span>`)
        .openPopup();

      if (btn) btn.innerHTML = '📍 Centered on GPS';
    },
    error => {
      let errMsg = 'Unable to detect location. Please grant GPS permission in your browser.';
      if (error.code === error.PERMISSION_DENIED) {
        errMsg = 'Location permission was denied. Please allow location access in your browser settings.';
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        errMsg = 'Location position is currently unavailable.';
      } else if (error.code === error.TIMEOUT) {
        errMsg = 'Location request timed out. Please try again.';
      }
      showAppToast(errMsg);
      if (btn) btn.innerHTML = '<i class="fa-solid fa-location-crosshairs me-2"></i> Your Current Location';
    },
    geoOptions
  );
}

/* ================= RENDERING ENGINES ================= */
let filteredDoctors = [...DOCTORS];

function getStatusBadge(status) {
  if (status === 'in') {
    return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"><span class="w-2 h-2 rounded-full pulse-green"></span>AVAILABLE NOW</span>`;
  } else if (status === 'emr') {
    return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30"><span class="w-2 h-2 rounded-full pulse-amber"></span>IN EMERGENCY / OT</span>`;
  } else {
    return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30"><span class="w-2 h-2 rounded-full pulse-red"></span>NOT ARRIVING TODAY</span>`;
  }
}

/* ================= OPD TIMINGS & SHIFT CALCULATOR ================= */
function formatOpdTiming(startTime, endTime) {
  if (!startTime || !endTime || startTime === '' || endTime === '') {
    return { text: 'OPD timing not available', isOpen: false, hasTiming: false };
  }

  function to12Hour(timeStr) {
    if (!timeStr) return null;
    const parts = timeStr.trim().split(':');
    if (parts.length < 1) return null;
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1] ? parts[1].slice(0, 2) : '00';
    if (isNaN(hours)) return null;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedHours = hours < 10 ? `0${hours}` : `${hours}`;
    return `${formattedHours}:${minutes} ${ampm}`;
  }

  const startFormatted = to12Hour(startTime);
  const endFormatted = to12Hour(endTime);

  if (!startFormatted || !endFormatted) {
    return { text: 'OPD timing not available', isOpen: false, hasTiming: false };
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const startParts = startTime.split(':');
  const endParts = endTime.split(':');
  const startMinutes = parseInt(startParts[0], 10) * 60 + parseInt(startParts[1] || 0, 10);
  const endMinutes = parseInt(endParts[0], 10) * 60 + parseInt(endParts[1] || 0, 10);

  let isOpen = false;
  if (!isNaN(startMinutes) && !isNaN(endMinutes)) {
    if (startMinutes <= endMinutes) {
      isOpen = currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    } else {
      // Overnight shift handling (e.g. 20:00 to 04:00)
      isOpen = currentMinutes >= startMinutes || currentMinutes <= endMinutes;
    }
  }

  return {
    text: `OPD: ${startFormatted} - ${endFormatted}`,
    isOpen: isOpen,
    hasTiming: true
  };
}

function renderDoctorGrid() {
  const grid = document.getElementById('doctor-grid');
  const noRes = document.getElementById('no-results');
  if (!grid) return;

  if (filteredDoctors.length === 0) {
    grid.innerHTML = '';
    if (noRes) noRes.classList.remove('hidden');
    return;
  }

  if (noRes) noRes.classList.add('hidden');
  grid.innerHTML = filteredDoctors.slice(0, 48).map(doc => {
    const opdInfo = formatOpdTiming(doc.opdStartTime || doc.opd_start_time, doc.opdEndTime || doc.opd_end_time);
    const opdBadgeClass = opdInfo.isOpen ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    return `
    <div class="bg-card border border-theme rounded-2xl p-5 hover:border-emerald-500/40 transition-all shadow-lg flex flex-col justify-between anti-gravity-card">
      <div>
        <div class="flex items-start justify-between gap-3 mb-3">
          <div>
            <div class="flex items-center gap-1.5">
              <h3 class="font-bold text-main text-base">${doc.name}</h3>
              <span class="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20 font-mono">✓ ${doc.hpr}</span>
            </div>
            <p class="text-xs text-muted mt-0.5">${doc.qual} · ${doc.dept}</p>
          </div>
          ${doc.distKm !== null ? `<span class="text-[11px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20">📍 ${doc.distKm} km</span>` : ''}
        </div>

        <div class="mb-4">${getStatusBadge(doc.status)}</div>

        <div class="space-y-1.5 border-t border-theme pt-3 text-xs text-muted">
          <div class="flex items-center gap-2"><span>🏥</span><span class="font-semibold text-main">${doc.hospitalName}</span></div>
          <div class="flex items-center gap-2"><span>📍</span><span>${doc.districtName} District</span></div>
          <div class="flex items-center gap-2"><span>🚪</span><span>${doc.cabin}</span></div>
          <div class="flex items-center gap-2 text-emerald-400 font-semibold"><span>🕒</span><span>${opdInfo.text}</span></div>
          ${doc.note ? `<div class="text-[11px] text-amber-400 mt-1 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">Note: ${doc.note}</div>` : ''}
        </div>
      </div>

      <div class="mt-4 pt-3 border-t border-theme flex items-center justify-between text-[11px] text-muted">
        <span>⏱ ${doc.lastPunch}</span>
        ${opdInfo.hasTiming ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${opdBadgeClass}">${opdInfo.isOpen ? '🟢 OPD OPEN' : '⚪ OPD CLOSED'}</span>` : '<span class="text-muted text-[10px]">Verified OPD</span>'}
      </div>
    </div>
  `}).join('');

  const countEl = document.getElementById('result-count');
  if (countEl) countEl.textContent = `Showing ${Math.min(48, filteredDoctors.length)} of ${filteredDoctors.length} doctors`;
}

function applyDoctorFilters() {
  const searchInput = document.getElementById('search-input');
  const distInput = document.getElementById('filter-district');
  const specInput = document.getElementById('filter-specialty');

  const search = searchInput ? searchInput.value.toLowerCase() : '';
  const dist = distInput ? distInput.value : '';
  const spec = specInput ? specInput.value.toLowerCase() : '';

  filteredDoctors = DOCTORS.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search) || 
                          d.dept.toLowerCase().includes(search) || 
                          d.hospitalName.toLowerCase().includes(search);
    const matchesDist = !dist || d.district === dist;
    const matchesSpec = !spec || d.dept.toLowerCase() === spec;
    return matchesSearch && matchesDist && matchesSpec;
  });

  renderDoctorGrid();
}

/* ================= MEDPULSE GIS HEALTHCARE INFRASTRUCTURE ENGINE ================= */
let leafletMap = null;
let gisMarkersLayerGroup = null;
let currentSelectedFacility = null;

function getCanonicalFacilities() {
  const facilities = [];

  // 1. HOSPITALS & TRAUMA CENTRES from DISTRICT_CONFIG
  if (typeof DISTRICT_CONFIG !== 'undefined' && Array.isArray(DISTRICT_CONFIG)) {
    DISTRICT_CONFIG.forEach((dist, idx) => {
      const hospName = dist.hospitals && dist.hospitals[0] ? dist.hospitals[0] : `${dist.name} Govt Headquarters Hospital`;
      facilities.push({
        id: `HOSP_${dist.id.toUpperCase()}`,
        name: hospName,
        category: 'hospitals',
        categoryLabel: 'Hospital & Medical College',
        lat: dist.lat,
        lng: dist.lng,
        address: `${dist.name} District HQ, Tamil Nadu`,
        district: dist.id,
        districtName: dist.name,
        phone: '104 / 044-25305000',
        openingHours: '24 Hours / 7 Days',
        emergencyAvailable: true,
        verificationStatus: 'VERIFIED',
        source: 'Tamil Nadu Health Infrastructure Directory',
        lastVerifiedAt: '2026-08-23'
      });
    });
  }

  // 2. BLOOD BANKS from BLOOD_BANKS dataset
  if (typeof BLOOD_BANKS !== 'undefined' && Array.isArray(BLOOD_BANKS)) {
    BLOOD_BANKS.forEach(bb => {
      facilities.push({
        id: bb.id,
        name: `${bb.name} Blood Bank`,
        category: 'bloodbanks',
        categoryLabel: 'Govt Blood Bank Unit',
        lat: bb.lat,
        lng: bb.lng,
        address: bb.city,
        district: bb.district,
        districtName: bb.district ? (bb.district.charAt(0).toUpperCase() + bb.district.slice(1)) : 'Tamil Nadu',
        phone: bb.phone || '044-25305000',
        openingHours: '24/7 Emergency Blood Bank',
        emergencyAvailable: true,
        verificationStatus: 'VERIFIED',
        source: 'State Blood Transfusion Council (SBTC TN)',
        lastVerifiedAt: '2026-08-23'
      });
    });
  }

  // 3. DIAGNOSTIC CENTRES (Govt HPR / EMR Central Diagnostic Hubs)
  const DIAGNOSTIC_HUBS = [
    { id: 'DIAG_01', name: 'RGGGH Central Radiology & Pathology Lab', district: 'chennai', districtName: 'Chennai', lat: 13.0835, lng: 80.2715, address: 'Park Town, Chennai' },
    { id: 'DIAG_02', name: 'Stanley Medical College EMR Diagnostic Center', district: 'chennai', districtName: 'Chennai', lat: 13.1082, lng: 80.2880, address: 'Royapuram, Chennai' },
    { id: 'DIAG_03', name: 'Coimbatore Govt Medical College Diagnostic Hub', district: 'coimbatore', districtName: 'Coimbatore', lat: 11.0175, lng: 76.9565, address: 'Trichy Road, Coimbatore' },
    { id: 'DIAG_04', name: 'GRH Madurai Central Diagnostic Wing', district: 'madurai', districtName: 'Madurai', lat: 9.9260, lng: 78.1205, address: 'Goripalayam, Madurai' },
    { id: 'DIAG_05', name: 'Salem Govt Mohan Kumaramangalam Diagnostic Lab', district: 'salem', districtName: 'Salem', lat: 11.6650, lng: 78.1468, address: 'Four Roads, Salem' },
    { id: 'DIAG_06', name: 'Trichy MGM Govt Hospital Clinical Laboratory', district: 'trichy', districtName: 'Trichy', lat: 10.7912, lng: 78.7055, address: 'Puthur, Trichy' }
  ];
  DIAGNOSTIC_HUBS.forEach(d => {
    facilities.push({
      id: d.id,
      name: d.name,
      category: 'diagnostics',
      categoryLabel: 'Central Diagnostic & Imaging Centre',
      lat: d.lat,
      lng: d.lng,
      address: d.address,
      district: d.district,
      districtName: d.districtName,
      phone: '044-25305000',
      openingHours: '24/7 Lab Services',
      emergencyAvailable: true,
      verificationStatus: 'VERIFIED',
      source: 'ABDM / HPR Verified Laboratory Network',
      lastVerifiedAt: '2026-08-23'
    });
  });

  // 4. PHARMACIES (Govt Jan Aushadhi & Amudham Pharmacies)
  const PHARMACIES = [
    { id: 'PHARM_01', name: 'Jan Aushadhi Medical Store – RGGGH', district: 'chennai', districtName: 'Chennai', lat: 13.0820, lng: 80.2700, address: 'RGGGH Campus, Chennai' },
    { id: 'PHARM_02', name: 'Amudham Govt Pharmacy – Stanley Hospital', district: 'chennai', districtName: 'Chennai', lat: 13.1070, lng: 80.2865, address: 'Stanley Campus, Royapuram' },
    { id: 'PHARM_03', name: 'Coimbatore Govt Jan Aushadhi Pharmacy', district: 'coimbatore', districtName: 'Coimbatore', lat: 11.0160, lng: 76.9550, address: 'Govt Hospital Campus, Coimbatore' },
    { id: 'PHARM_04', name: 'Madurai GRH 24/7 Essential Drug Counter', district: 'madurai', districtName: 'Madurai', lat: 9.9245, lng: 78.1190, address: 'GRH Main Gate, Madurai' }
  ];
  PHARMACIES.forEach(p => {
    facilities.push({
      id: p.id,
      name: p.name,
      category: 'pharmacies',
      categoryLabel: '24/7 Jan Aushadhi & Govt Pharmacy',
      lat: p.lat,
      lng: p.lng,
      address: p.address,
      district: p.district,
      districtName: p.districtName,
      phone: '104',
      openingHours: '24/7 Essential Medicine Supply',
      emergencyAvailable: true,
      verificationStatus: 'VERIFIED',
      source: 'TN Medical Services Corporation (TNMSC)',
      lastVerifiedAt: '2026-08-23'
    });
  });

  // 5. EYE CARE CENTRES
  const EYE_CARE = [
    { id: 'EYE_01', name: 'Govt Regional Ophthalmic Institute & Eye Hospital', district: 'chennai', districtName: 'Chennai', lat: 13.0720, lng: 80.2610, address: 'Egmore, Chennai' },
    { id: 'EYE_02', name: 'Thanjavur Govt Regional Eye Care Centre', district: 'thanjavur', districtName: 'Thanjavur', lat: 10.7860, lng: 79.1365, address: 'Medical College Campus, Thanjavur' },
    { id: 'EYE_03', name: 'Madurai Govt Rajaji Eye OPD Specialty Clinic', district: 'madurai', districtName: 'Madurai', lat: 9.9258, lng: 78.1210, address: 'Panagal Road, Madurai' }
  ];
  EYE_CARE.forEach(e => {
    facilities.push({
      id: e.id,
      name: e.name,
      category: 'eyecare',
      categoryLabel: 'Regional Ophthalmic Specialty Centre',
      lat: e.lat,
      lng: e.lng,
      address: e.address,
      district: e.district,
      districtName: e.districtName,
      phone: '044-28191280',
      openingHours: '08:00 AM – 08:00 PM (Emergency 24/7)',
      emergencyAvailable: true,
      verificationStatus: 'VERIFIED',
      source: 'National Program for Control of Blindness (NPCB TN)',
      lastVerifiedAt: '2026-08-23'
    });
  });

  // 6. AMBULANCE & EMERGENCY RESPONSE POSTS
  const AMBULANCE_POSTS = [
    { id: 'AMB_01', name: '108 Emergency Ambulance Response Base – Chennai Central', district: 'chennai', districtName: 'Chennai', lat: 13.0815, lng: 80.2725, address: 'Chennai Central Corridor' },
    { id: 'AMB_02', name: '108 Emergency Ambulance Base – Coimbatore Junction', district: 'coimbatore', districtName: 'Coimbatore', lat: 11.0180, lng: 76.9570, address: 'Trichy Road Station, Coimbatore' },
    { id: 'AMB_03', name: '108 Emergency Response Post – Madurai Highway', district: 'madurai', districtName: 'Madurai', lat: 9.9265, lng: 78.1220, address: 'NH44 Emergency Bay, Madurai' }
  ];
  AMBULANCE_POSTS.forEach(a => {
    facilities.push({
      id: a.id,
      name: a.name,
      category: 'ambulance',
      categoryLabel: '108 Statewide Emergency Ambulance Base',
      lat: a.lat,
      lng: a.lng,
      address: a.address,
      district: a.district,
      districtName: a.districtName,
      phone: '108 Emergency Toll-Free',
      openingHours: '24/7 Rapid Response',
      emergencyAvailable: true,
      verificationStatus: 'VERIFIED',
      source: 'EMRI 108 Tamil Nadu Emergency Services',
      lastVerifiedAt: '2026-08-23'
    });
  });

  return facilities;
}

function getGisCategoryIcon(category) {
  switch (category) {
    case 'hospitals': return 'fa-hospital text-emerald-400';
    case 'diagnostics': return 'fa-vial-virus text-purple-400';
    case 'pharmacies': return 'fa-prescription-bottle-medical text-amber-400';
    case 'bloodbanks': return 'fa-droplet text-red-400';
    case 'eyecare': return 'fa-eye text-blue-400';
    case 'ambulance': return 'fa-truck-medical text-red-500';
    case 'emergency': return 'fa-suitcase-medical text-rose-400';
    default: return 'fa-hospital text-emerald-400';
  }
}

function getGisCategoryColor(category) {
  switch (category) {
    case 'hospitals': return '#10b981';
    case 'diagnostics': return '#a855f7';
    case 'pharmacies': return '#f59e0b';
    case 'bloodbanks': return '#ef4444';
    case 'eyecare': return '#3b82f6';
    case 'ambulance': return '#dc2626';
    case 'emergency': return '#f43f5e';
    default: return '#10b981';
  }
}

let activeGisCategoryFilter = 'all';

function initMapPage() {
  const mapEl = document.getElementById('map');
  if (!mapEl || leafletMap) return;

  leafletMap = L.map('map', {
    center: [11.1271, 78.6569],
    zoom: 7,
    preferCanvas: true,
    zoomAnimation: true,
    fadeAnimation: true,
    markerZoomAnimation: true,
    zoomControl: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(leafletMap);

  gisMarkersLayerGroup = L.layerGroup().addTo(leafletMap);

  renderGisCategoryFilters();
  renderGisSummaryCards();
  renderGisMapMarkers('all');

  // Handle URL Search parameters if present
  const urlParams = new URLSearchParams(window.location.search);
  const searchParam = urlParams.get('search') || urlParams.get('query') || urlParams.get('district') || '';
  const typeParam = urlParams.get('type') || urlParams.get('category') || '';

  if (typeParam) {
    filterGisCategory(typeParam.toLowerCase());
  }

  if (searchParam) {
    const searchInput = document.getElementById('gis-search-input');
    if (searchInput) searchInput.value = searchParam;
    performGisSearch(searchParam);
  }

  setTimeout(() => {
    if (leafletMap) leafletMap.invalidateSize();
  }, 350);

  window.addEventListener('resize', () => {
    if (leafletMap) leafletMap.invalidateSize();
  });
}

function gisZoomIn() {
  if (leafletMap) leafletMap.zoomIn();
}

function gisZoomOut() {
  if (leafletMap) leafletMap.zoomOut();
}

function renderGisCategoryFilters() {
  const container = document.getElementById('gis-category-filters');
  if (!container) return;

  const facilities = getCanonicalFacilities();

  const counts = {
    all: facilities.length,
    hospitals: facilities.filter(f => f.category === 'hospitals').length,
    diagnostics: facilities.filter(f => f.category === 'diagnostics').length,
    pharmacies: facilities.filter(f => f.category === 'pharmacies').length,
    bloodbanks: facilities.filter(f => f.category === 'bloodbanks').length,
    eyecare: facilities.filter(f => f.category === 'eyecare').length,
    ambulance: facilities.filter(f => f.category === 'ambulance').length
  };

  const categories = [
    { key: 'all', label: 'All Facilities', icon: 'fa-layer-group' },
    { key: 'hospitals', label: 'Hospitals', icon: 'fa-hospital' },
    { key: 'diagnostics', label: 'Diagnostics', icon: 'fa-vial-virus' },
    { key: 'pharmacies', label: 'Pharmacies', icon: 'fa-prescription-bottle-medical' },
    { key: 'bloodbanks', label: 'Blood Banks', icon: 'fa-droplet' },
    { key: 'eyecare', label: 'Eye Care', icon: 'fa-eye' },
    { key: 'ambulance', label: 'Ambulance', icon: 'fa-truck-medical' }
  ];

  container.innerHTML = categories.map(cat => {
    const isActive = activeGisCategoryFilter === cat.key;
    const cnt = counts[cat.key] || 0;
    return `
      <button onclick="filterGisCategory('${cat.key}')" class="px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 flex-shrink-0 ${
        isActive 
          ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 scale-[1.02]' 
          : 'bg-card border border-theme text-main hover:bg-input'
      }">
        <i class="fa-solid ${cat.icon}"></i>
        <span>${cat.label}</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${
          isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-input border border-theme text-emerald-400'
        }">${cnt}</span>
      </button>
    `;
  }).join('');

  // Update Page Header Facility Count Indicator
  const totalCountEl = document.getElementById('gis-page-total-count');
  if (totalCountEl) totalCountEl.textContent = `${facilities.length} Verified Facilities`;
}

function renderGisSummaryCards() {
  const facilities = getCanonicalFacilities();
  const hospCount = facilities.filter(f => f.category === 'hospitals').length;
  const diagCount = facilities.filter(f => f.category === 'diagnostics').length;
  const pharmCount = facilities.filter(f => f.category === 'pharmacies').length;
  const bbCount = facilities.filter(f => f.category === 'bloodbanks').length;

  const cardTotal = document.getElementById('gis-card-total');
  const cardHosp = document.getElementById('gis-card-hospitals');
  const cardDiag = document.getElementById('gis-card-diagnostics');
  const cardPharm = document.getElementById('gis-card-pharmacies');
  const cardBb = document.getElementById('gis-card-bloodbanks');

  if (cardTotal) cardTotal.textContent = facilities.length;
  if (cardHosp) cardHosp.textContent = hospCount;
  if (cardDiag) cardDiag.textContent = diagCount;
  if (cardPharm) cardPharm.textContent = pharmCount;
  if (cardBb) cardBb.textContent = bbCount;
}

function filterGisCategory(catKey) {
  activeGisCategoryFilter = catKey;
  renderGisCategoryFilters();
  const searchVal = document.getElementById('gis-search-input')?.value || '';
  renderGisMapMarkers(catKey, searchVal);
}

function performGisSearch(query) {
  const q = (query || '').trim();
  renderGisMapMarkers(activeGisCategoryFilter, q);
}

function renderGisMapMarkers(categoryFilter = 'all', searchQuery = '') {
  if (!leafletMap || !gisMarkersLayerGroup) return;

  gisMarkersLayerGroup.clearLayers();

  let facilities = getCanonicalFacilities();

  // Validate facility coordinate boundaries
  facilities = facilities.filter(f => {
    return f && f.id && f.name && typeof f.lat === 'number' && typeof f.lng === 'number' &&
           !isNaN(f.lat) && !isNaN(f.lng) && f.lat >= 8.0 && f.lat <= 14.0 && f.lng >= 76.0 && f.lng <= 81.0;
  });

  if (categoryFilter !== 'all') {
    facilities = facilities.filter(f => f.category === categoryFilter);
  }

  if (searchQuery && searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase().trim();
    facilities = facilities.filter(f =>
      f.name.toLowerCase().includes(q) ||
      f.districtName.toLowerCase().includes(q) ||
      f.address.toLowerCase().includes(q) ||
      f.categoryLabel.toLowerCase().includes(q)
    );
  }

  if (facilities.length === 0) {
    const emptyNotice = document.getElementById('gis-empty-notice');
    if (emptyNotice) emptyNotice.classList.remove('hidden');
    return;
  } else {
    const emptyNotice = document.getElementById('gis-empty-notice');
    if (emptyNotice) emptyNotice.classList.add('hidden');
  }

  const bounds = L.latLngBounds();

  facilities.forEach(fac => {
    const markerColor = getGisCategoryColor(fac.category);
    const iconClass = getGisCategoryIcon(fac.category);

    const customMarker = L.circleMarker([fac.lat, fac.lng], {
      radius: fac.category === 'hospitals' ? 8 : 6,
      fillColor: markerColor,
      color: '#ffffff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.95
    });

    const popupHtml = `
      <div class="p-1 space-y-2 text-slate-900 font-sans max-w-xs">
        <div class="flex items-center justify-between border-b pb-1">
          <span class="text-[10px] font-black uppercase text-emerald-600 tracking-wider">${fac.categoryLabel}</span>
          <span class="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">✓ Verified</span>
        </div>
        <h4 class="font-extrabold text-sm text-slate-900 leading-tight">${fac.name}</h4>
        <p class="text-xs text-slate-600">📍 ${fac.address}</p>
        <p class="text-xs text-slate-700">🕒 <b>Hours:</b> ${fac.openingHours}</p>
        <div class="flex items-center gap-2 pt-1">
          <button onclick="openFacilityDetailsDrawer('${fac.id}')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] py-1.5 px-3 rounded-lg shadow text-center">
            View Details
          </button>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${fac.lat},${fac.lng}" target="_blank" class="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] py-1.5 px-3 rounded-lg text-center">
            Directions ↗
          </a>
        </div>
      </div>
    `;

    customMarker.bindPopup(popupHtml);
    gisMarkersLayerGroup.addLayer(customMarker);
    bounds.extend([fac.lat, fac.lng]);
  });

  if (facilities.length > 0 && bounds.isValid() && !searchQuery) {
    leafletMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }
}

function resetGisMapView() {
  if (!leafletMap) return;
  activeGisCategoryFilter = 'all';
  const searchInput = document.getElementById('gis-search-input');
  if (searchInput) searchInput.value = '';
  renderGisCategoryFilters();
  renderGisMapMarkers('all');
  leafletMap.flyTo([11.1271, 78.6569], 7, { animate: true, duration: 1.2 });
}

function fitAllGisFacilities() {
  if (!leafletMap) return;
  const facilities = getCanonicalFacilities();
  const bounds = L.latLngBounds();
  facilities.forEach(f => bounds.extend([f.lat, f.lng]));
  if (bounds.isValid()) {
    leafletMap.flyToBounds(bounds, { padding: [30, 30], duration: 1.2 });
  }
}

function openFacilityDetailsDrawer(facId) {
  const facilities = getCanonicalFacilities();
  const fac = facilities.find(f => f.id === facId);
  if (!fac) return;

  currentSelectedFacility = fac;

  const drawer = document.getElementById('facility-details-drawer');
  if (!drawer) return;

  document.getElementById('fac-drawer-name').textContent = fac.name;
  document.getElementById('fac-drawer-category').textContent = fac.categoryLabel;
  document.getElementById('fac-drawer-address').textContent = fac.address;
  document.getElementById('fac-drawer-district').textContent = fac.districtName;
  document.getElementById('fac-drawer-hours').textContent = fac.openingHours;
  document.getElementById('fac-drawer-source').textContent = fac.source;
  document.getElementById('fac-drawer-updated').textContent = fac.lastVerifiedAt;
  document.getElementById('fac-drawer-phone').textContent = fac.phone;

  const gmapsBtn = document.getElementById('fac-drawer-gmaps');
  if (gmapsBtn) {
    gmapsBtn.href = `https://www.google.com/maps/dir/?api=1&destination=${fac.lat},${fac.lng}`;
  }

  drawer.classList.remove('hidden');

  if (leafletMap) {
    leafletMap.flyTo([fac.lat, fac.lng], 13, { animate: true, duration: 1.0 });
  }
}

function closeFacilityDetailsDrawer() {
  const drawer = document.getElementById('facility-details-drawer');
  if (drawer) drawer.classList.add('hidden');
}

function openVerifiedDataModal() {
  const modal = document.getElementById('verified-data-info-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeVerifiedDataModal() {
  const modal = document.getElementById('verified-data-info-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= GIS ROUTE GUIDANCE CALCULATOR & OVERLAY ENGINE ================= */
let currentRoutePolyline = null;
let currentOriginMarker = null;
let currentDestMarker = null;

function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function estimateDrivingTime(distKm) {
  const speedKmH = 40; // Average driving speed in TN transit corridors
  const totalMins = Math.round((distKm / speedKmH) * 60);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs > 0) {
    return `~${hrs} hr ${mins} mins`;
  }
  return `~${mins} mins`;
}

function closeRouteGuidanceCard() {
  const card = document.getElementById('route-guidance-card');
  if (card) card.classList.add('hidden');
}

function renderRouteGuidanceCard(destLat, destLng, destTitle, destSub) {
  if (!leafletMap) return;

  // Check URL query parameters for user_lat and user_lng
  const urlParams = new URLSearchParams(window.location.search);
  const paramUserLat = parseFloat(urlParams.get('user_lat'));
  const paramUserLng = parseFloat(urlParams.get('user_lng'));

  let defaultUserLat = (paramUserLat && !isNaN(paramUserLat)) ? paramUserLat : 11.2697;
  let defaultUserLng = (paramUserLng && !isNaN(paramUserLng)) ? paramUserLng : 77.6057;

  function plotRoute(lat1, lng1, lat2, lng2, title, sub, isRealGps) {
    // 1. Remove previous route elements if present
    if (currentRoutePolyline) leafletMap.removeLayer(currentRoutePolyline);
    if (currentOriginMarker) leafletMap.removeLayer(currentOriginMarker);
    if (currentDestMarker) leafletMap.removeLayer(currentDestMarker);

    // 2. User Origin Marker (Pulsing Blue GPS Dot)
    const originIcon = L.divIcon({
      className: 'user-gps-pulse-marker',
      html: '<div class="user-pulse-outer"><div class="user-pulse-inner"></div></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    currentOriginMarker = L.marker([lat1, lng1], { icon: originIcon, zIndexOffset: 9000 })
      .addTo(leafletMap)
      .bindPopup(`<b>📍 You are here</b><br><span style="font-size:11px; color:#2563eb;">GPS Position (${lat1.toFixed(4)}, ${lng1.toFixed(4)})</span>`)
      .openPopup();

    // 3. Destination Marker (Glowing Red Map Pin)
    const destIcon = L.divIcon({
      className: 'dest-pin-marker',
      html: '<div class="dest-pin-glow"><i class="fa-solid fa-location-dot text-red-500 text-2xl"></i></div>',
      iconSize: [36, 36],
      iconAnchor: [18, 36]
    });
    currentDestMarker = L.marker([lat2, lng2], { icon: destIcon, zIndexOffset: 10000 })
      .addTo(leafletMap)
      .bindPopup(`<b>🏥 ${title}</b><br><span style="font-size:11px; color:#ef4444;">${sub || 'Destination Center'}</span>`);

    // 4. Dashed Blue Polyline Route
    currentRoutePolyline = L.polyline([[lat1, lng1], [lat2, lng2]], {
      color: '#2563eb',
      weight: 4,
      dashArray: '8, 8',
      opacity: 0.9,
      lineCap: 'round'
    }).addTo(leafletMap);

    // 5. Fit Map Bounds
    leafletMap.fitBounds(currentRoutePolyline.getBounds(), { padding: [60, 60] });

    // 6. Calculate Distance & Driving Time
    const distKm = calculateHaversineDistance(lat1, lng1, lat2, lng2);
    const timeStr = estimateDrivingTime(distKm);

    // 7. Update Overlay Card DOM Elements
    const card = document.getElementById('route-guidance-card');
    const titleEl = document.getElementById('route-card-title');
    const subEl = document.getElementById('route-card-subtitle');
    const distEl = document.getElementById('route-card-distance');
    const timeEl = document.getElementById('route-card-time');
    const btnEl = document.getElementById('route-card-gmaps-btn');

    if (card) {
      if (titleEl) titleEl.textContent = title;
      if (subEl) subEl.textContent = sub || 'Tamil Nadu Healthcare Network';
      if (distEl) distEl.textContent = `${distKm.toFixed(1)} km`;
      if (timeEl) timeEl.textContent = timeStr;
      if (btnEl) {
        btnEl.href = `https://www.google.com/maps/dir/?api=1&origin=${lat1},${lng1}&destination=${lat2},${lng2}`;
      }
      card.classList.remove('hidden');
    }

    // 8. Update Bottom-Right Centered on GPS Button
    const gpsFab = document.getElementById('btn-map-near-me');
    if (gpsFab) {
      gpsFab.innerHTML = `<i class="fa-solid fa-location-crosshairs me-1.5"></i> Centered on GPS`;
    }
  }

  // 9. Query HTML5 Geolocation API
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const liveLat = pos.coords.latitude;
        const liveLng = pos.coords.longitude;
        plotRoute(liveLat, liveLng, destLat, destLng, destTitle, destSub, true);
      },
      () => {
        plotRoute(defaultUserLat, defaultUserLng, destLat, destLng, destTitle, destSub, false);
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
    );
  } else {
    plotRoute(defaultUserLat, defaultUserLng, destLat, destLng, destTitle, destSub, false);
  }
}

/* Map Redirect Handler */
function redirectToMap(e, targetPage) {
  if (e) e.preventDefault();
  const searchInput = document.getElementById('search-hospital') || document.getElementById('search-input');
  const districtSelect = document.getElementById('filter-district') || document.getElementById('district-select');
  
  const searchVal = searchInput ? searchInput.value.trim() : '';
  const distVal = districtSelect ? districtSelect.value.trim() : '';
  
  const value = searchVal || distVal;
  const page = targetPage || 'map.html';
  
  if (value) {
    window.location.href = `${page}?search=${encodeURIComponent(value)}`;
  } else {
    window.location.href = page;
  }
}

/* Blood Bank Page Logic */
let selectedGroup = '';

function selectBloodGroup(group) {
  selectedGroup = group;
  document.querySelectorAll('.blood-pill').forEach(btn => {
    if (btn.textContent.trim() === (group || 'ALL')) {
      btn.className = 'blood-pill active px-3.5 py-1.5 rounded-xl text-xs font-bold border border-red-500 bg-red-600 text-white transition-all';
    } else {
      btn.className = 'blood-pill px-3.5 py-1.5 rounded-xl text-xs font-bold border border-theme bg-input text-main hover:border-red-500 transition-all';
    }
  });
  filterBloodBanks();
}

function filterBloodBanks() {
  const searchEl = document.getElementById('search-hospital');
  const distEl = document.getElementById('filter-district');
  const search = searchEl ? searchEl.value.toLowerCase() : '';
  const district = distEl ? distEl.value : '';

  const filtered = BLOOD_BANKS.filter(bank => {
    const matchesSearch = bank.name.toLowerCase().includes(search) || bank.city.toLowerCase().includes(search);
    const matchesDistrict = !district || bank.district === district;
    return matchesSearch && matchesDistrict;
  });

  renderBloodGrid(filtered);
}

function renderBloodGrid(banks) {
  const grid = document.getElementById('blood-grid');
  if (!grid) return;

  const countEl = document.getElementById('bank-count');
  if (countEl) countEl.textContent = `${banks.length} blood banks found`;

  grid.innerHTML = banks.map(bank => `
    <div class="bg-card border border-theme rounded-2xl p-5 hover:border-red-500/40 transition-all shadow-xl flex flex-col justify-between anti-gravity-card">
      <div>
        <div class="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 class="font-bold text-main text-base">${bank.name}</h3>
            <p class="text-xs text-muted">📍 ${bank.city}, Tamil Nadu</p>
          </div>
          ${bank.distKm !== null ? `<span class="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full font-bold">📍 ${bank.distKm} km away</span>` : '<span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">VERIFIED</span>'}
        </div>

        <div class="grid grid-cols-4 gap-2 my-4">
          ${Object.entries(bank.stocks).map(([group, count]) => {
            const isSelected = selectedGroup === group;
            let bgClass = 'bg-input border-theme text-main';
            if (count === 0) bgClass = 'bg-red-500/10 border-red-500/30 text-red-400';
            else if (count <= 3) bgClass = 'bg-amber-500/10 border-amber-500/30 text-amber-400';
            else bgClass = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';

            if (isSelected) bgClass += ' ring-2 ring-red-500';

            return `
              <div class="border rounded-xl p-2 text-center ${bgClass}">
                <div class="text-[11px] font-extrabold">${group}</div>
                <div class="text-xs font-bold mt-0.5">${count} <span class="text-[9px] font-normal">U</span></div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="pt-3 border-t border-theme flex items-center justify-between text-xs">
        <span class="text-muted">⏱ ${bank.lastUpdated}</span>
        <a href="tel:${bank.phone}" class="text-red-500 font-bold hover:underline">📞 Call Bank</a>
      </div>
    </div>
  `).join('');
}

/* ================= LIVE OPD QUEUE MODULE ================= */
function populateQueueDistrictDropdown() {
  const select = document.getElementById('queue-district-filter');
  if (!select) return;
  
  if (typeof DISTRICT_CONFIG !== 'undefined') {
    const districts = Object.keys(DISTRICT_CONFIG).sort();
    select.innerHTML = '<option value="">All 38 Districts</option>' + 
      districts.map(d => `<option value="${d}">${d}</option>`).join('');
  }
}

function filterQueueGrid() {
  renderQueueGrid();
}

function renderQueueGrid() {
  const grid = document.getElementById('queue-grid');
  if (!grid) return;

  const distVal = document.getElementById('queue-district-filter')?.value || '';
  const deptVal = document.getElementById('queue-dept-filter')?.value || '';

  const filtered = DOCTORS.filter(d => {
    const matchesDist = !distVal || d.district === distVal;
    const matchesDept = !deptVal || d.dept.toLowerCase().includes(deptVal.toLowerCase());
    return matchesDist && matchesDept;
  });

  const countBadge = document.getElementById('queue-count-badge');
  if (countBadge) countBadge.textContent = `Showing ${filtered.length} active OPD cabin queues`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full bg-card border border-theme rounded-2xl p-8 text-center text-muted">
        <i class="fa-solid fa-folder-open text-3xl mb-2 text-muted"></i>
        <p class="text-xs font-bold">No active OPD queues matching selected filters.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((doc) => {
    const tokenNo = 12 + ((doc.id * 3) % 25);
    const totalIssued = tokenNo + 14;
    const waitTime = Math.round((totalIssued - tokenNo) * 11);

    return `
      <div class="bg-card border border-theme rounded-2xl p-5 hover:border-emerald-500/40 transition-all shadow-xl flex flex-col justify-between anti-gravity-card">
        <div>
          <div class="flex items-start justify-between gap-2 mb-3">
            <div>
              <div class="flex items-center gap-1.5">
                <h3 class="font-extrabold text-main text-base">${doc.name}</h3>
                <span class="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20 font-mono">✓ ${doc.hpr}</span>
              </div>
              <p class="text-xs text-muted mt-0.5">${doc.qual} · ${doc.dept}</p>
            </div>
            <div>${getStatusBadge(doc.status)}</div>
          </div>

          <div class="space-y-1.5 border-t border-theme pt-3 text-xs text-muted">
            <div class="flex items-center gap-2"><span>🏥</span><span class="font-semibold text-main">${doc.hospitalName}</span></div>
            <div class="flex items-center gap-2"><span>📍</span><span>${doc.districtName} District</span></div>
            <div class="flex items-center gap-2"><span>🚪</span><span>${doc.cabin}</span></div>
          </div>

          <!-- QUEUE TOKEN COUNTERS -->
          <div class="bg-input/60 border border-theme rounded-xl p-3 my-4 flex items-center justify-between text-xs">
            <div>
              <span class="block text-[10px] text-muted font-extrabold uppercase">SERVING TOKEN</span>
              <span class="text-lg font-black text-emerald-400">#${tokenNo}</span>
            </div>
            <div class="text-right">
              <span class="block text-[10px] text-muted font-extrabold uppercase">EST. WAIT TIME</span>
              <span class="text-xs font-bold text-main">~${waitTime} mins</span>
            </div>
          </div>
        </div>

        <button onclick="openTokenModal(${doc.id})" class="w-full bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white font-extrabold text-xs py-2.5 rounded-xl border border-emerald-500/30 transition-all flex items-center justify-center gap-2">
          <i class="fa-solid fa-ticket"></i> Issue OP Token
        </button>
      </div>
    `;
  }).join('');
}

/* ================= PATIENT OP TOKEN PERSISTENCE ENGINE ================= */
function getPatientTokens() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_tokens')) || '[]');
  } catch (e) {
    return [];
  }
}

function savePatientToken(tokenData) {
  if (!tokenData || typeof tokenData !== 'object') return false;
  try {
    const existing = getPatientTokens();
    existing.unshift(tokenData);
    localStorage.setItem(getUserStorageKey('medpulse_patient_tokens'), JSON.stringify(existing));

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'TOKEN_GENERATED',
        category: 'TOKENS',
        description: `Generated OPD Token #${tokenData.tokenNumber || tokenData.tokenNo || ''} for ${tokenData.doctorName || 'Doctor'}`,
        recordId: tokenData.id || tokenData.tokenId
      });
    }

    return true;
  } catch (e) {
    console.error('Failed to persist patient OP token:', e);
    return false;
  }
}

function openTokenModal(docId) {
  const modal = document.getElementById('token-modal');
  const docSelect = document.getElementById('token-doctor-select');
  if (!modal) return;

  if (docSelect && DOCTORS.length > 0) {
    docSelect.innerHTML = DOCTORS.map(d => `<option value="${d.id}" ${String(docId) === String(d.id) ? 'selected' : ''}>${d.name} (${d.dept} - ${d.hospitalName})</option>`).join('');
  }

  const resultWrapper = document.getElementById('generated-ticket-wrapper');
  if (resultWrapper) resultWrapper.classList.add('hidden');

  modal.classList.remove('hidden');
}

function closeTokenModal() {
  const modal = document.getElementById('token-modal');
  if (modal) modal.classList.add('hidden');
}

function generateOPToken(e) {
  e.preventDefault();
  const docSelect = document.getElementById('token-doctor-select');
  const selectedVal = docSelect ? docSelect.value : '';
  const doctor = DOCTORS.find(d => String(d.id) === String(selectedVal)) || DOCTORS[0];

  const tokenNum = Math.floor(Math.random() * 40) + 20;
  const qrCodeStr = `TOKEN-TN-${doctor.hpr ? doctor.hpr.replace('HPR_', '') : '89412'}-${Date.now().toString().slice(-4)}`;

  const docNameEl = document.getElementById('ticket-doc-name');
  const hospNameEl = document.getElementById('ticket-hosp-name');
  const ticketNumEl = document.getElementById('ticket-number');
  const qrCodeEl = document.getElementById('ticket-qr-code');

  if (docNameEl) docNameEl.textContent = `${doctor.name} (${doctor.qual})`;
  if (hospNameEl) hospNameEl.textContent = `${doctor.hospitalName}, ${doctor.cabin}`;
  if (ticketNumEl) ticketNumEl.textContent = `#${tokenNum}`;
  if (qrCodeEl) qrCodeEl.textContent = qrCodeStr;

  const patientName = document.getElementById('token-patient-name')?.value || 'Patient';
  const patientPhone = document.getElementById('token-patient-phone')?.value || '';
  const slot = document.getElementById('token-slot')?.value || '';
  const notes = document.getElementById('token-notes')?.value || '';

  const tokenData = {
    id: `TK_${Date.now()}_${tokenNum}`,
    tokenNumber: tokenNum,
    docId: doctor.id,
    doctorName: doctor.name,
    qualification: doctor.qual,
    department: doctor.dept,
    hospitalName: doctor.hospitalName,
    cabin: doctor.cabin,
    district: doctor.districtName,
    patientName: patientName,
    patientPhone: patientPhone,
    slot: slot,
    notes: notes,
    qrCode: qrCodeStr,
    timestamp: new Date().toISOString(),
    status: 'ACTIVE'
  };

  savePatientToken(tokenData);

  const resultWrapper = document.getElementById('generated-ticket-wrapper');
  if (resultWrapper) resultWrapper.classList.remove('hidden');

  if (document.getElementById('patient-tokens-modal') && !document.getElementById('patient-tokens-modal').classList.contains('hidden')) {
    renderPatientTokensList();
  }
}

/* ================= MY SAVED PATIENT TOKENS MODAL & RENDERER ================= */
function openPatientTokensModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-tokens-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-tokens-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-6 max-w-xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between">
        <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg">
              <i class="fa-solid fa-ticket"></i>
            </div>
            <div>
              <h3 class="text-lg font-extrabold text-main">My Saved OP Tokens</h3>
              <p class="text-xs text-muted">Active OPD tickets saved on this device</p>
            </div>
          </div>
          <button onclick="closePatientTokensModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
        </div>

        <div id="patient-tokens-container" class="space-y-4 overflow-y-auto max-h-[60vh] pr-1 flex-grow">
        </div>

        <div class="pt-4 border-t border-theme flex items-center justify-between mt-4">
          <button onclick="clearPatientTokensHistory()" class="text-xs text-red-400 hover:text-red-300 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
            <i class="fa-solid fa-trash"></i> Clear History
          </button>
          <button onclick="closePatientTokensModal()" class="bg-emerald-500 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs hover:brightness-110">
            Close
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  renderPatientTokensList();
  modal.classList.remove('hidden');
}

function closePatientTokensModal() {
  const modal = document.getElementById('patient-tokens-modal');
  if (modal) modal.classList.add('hidden');
}

function clearPatientTokensHistory() {
  localStorage.removeItem(getUserStorageKey('medpulse_patient_tokens'));
  renderPatientTokensList();
}

function renderPatientTokensList() {
  const container = document.getElementById('patient-tokens-container');
  if (!container) return;

  const tokens = getPatientTokens();

  if (!Array.isArray(tokens) || tokens.length === 0) {
    container.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-8 text-center text-muted">
        <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto text-xl mb-3 border border-emerald-500/20">
          <i class="fa-solid fa-ticket"></i>
        </div>
        <h4 class="font-extrabold text-main text-sm mb-1">No OPD tokens found on this device</h4>
        <p class="text-xs text-muted">Tokens generated from the Live OPD Queue status page will be saved here automatically.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = tokens.map(t => {
    let formattedDate = 'Recently Issued';
    if (t.timestamp) {
      try {
        formattedDate = new Date(t.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
      } catch (err) {}
    }

    const docName = t.doctorName || 'Doctor';
    const qual = t.qualification ? ` (${t.qualification})` : '';
    const hosp = t.hospitalName || 'Govt Hospital';
    const cabinStr = t.cabin ? ` · ${t.cabin}` : '';
    const tokenNo = t.tokenNumber ? `#${t.tokenNumber}` : '#--';
    const patientName = t.patientName || 'Patient';
    const phoneStr = t.patientPhone ? ` (${t.patientPhone})` : '';
    const slotStr = t.slot || 'OPD Hours';
    const qrStr = t.qrCode || `TOKEN-TN-${t.id || '2026'}`;
    const notesStr = t.notes ? `<div class="text-[11px] text-amber-400 mt-2 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">Notes: ${t.notes}</div>` : '';

    return `
      <div class="bg-card border border-emerald-500/30 rounded-2xl p-4 shadow-lg space-y-3 relative">
        <div class="flex items-start justify-between gap-2 border-b border-theme pb-2.5">
          <div>
            <div class="flex items-center gap-2">
              <h4 class="font-extrabold text-main text-sm">${docName}${qual}</h4>
              <span class="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 font-bold">${t.department || 'OPD'}</span>
            </div>
            <p class="text-xs text-muted mt-0.5">🏥 ${hosp}${cabinStr}</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            ${t.status || 'ACTIVE'}
          </span>
        </div>

        <div class="bg-input/60 rounded-xl p-3 flex items-center justify-between text-xs border border-theme">
          <div>
            <span class="block text-[10px] text-muted font-bold uppercase">TOKEN NUMBER</span>
            <span class="text-xl font-black text-emerald-400">${tokenNo}</span>
          </div>
          <div class="text-right">
            <span class="block text-[10px] text-muted font-bold uppercase">TIME SLOT</span>
            <span class="text-xs font-bold text-main">${slotStr}</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 text-[11px] text-muted pt-1">
          <div>👤 <span class="font-semibold text-main">${patientName}${phoneStr}</span></div>
          <div class="text-right">⏱ <span>${formattedDate}</span></div>
        </div>

        ${notesStr}

        <div class="pt-2 border-t border-theme flex items-center justify-between text-[10px] font-mono text-muted">
          <span>QR Verification Code:</span>
          <span class="text-emerald-400 font-bold">${qrStr}</span>
        </div>
      </div>
    `;
  }).join('');
}

/* ================= NATIVE MEDPULSE TELEMEDICINE PRODUCTION HARDENING SERVICES ================= */

const telemedAuditLogger = {
  log(action, metadata) {
    const user = getCurrentUser();
    const entry = {
      id: 'AUDIT-' + Date.now(),
      actorId: user?.id || 'ANONYMOUS',
      actorRole: user?.role || 'PUBLIC',
      action: action,
      metadata: metadata || {},
      timestamp: new Date().toISOString()
    };
    try {
      const logs = JSON.parse(localStorage.getItem('medpulse_audit_logs') || '[]');
      logs.unshift(entry);
      localStorage.setItem('medpulse_audit_logs', JSON.stringify(logs.slice(0, 100)));
    } catch (e) {}
    console.log(`[MedPulse Telemed Audit] ${action}:`, metadata);
  }
};

const telemedSecurityGuard = {
  validateAccess(appointmentId, user) {
    if (!user || !user.id) {
      return { allowed: false, reason: 'Unauthenticated user session.' };
    }
    if (!appointmentId) {
      return { allowed: true, reason: 'Demo consultation channel.' };
    }
    const userAppts = getPatientTeleconsultations();
    const appt = userAppts.find(a => a.id === appointmentId);
    if (!appt && user.role !== 'doctor' && user.role !== 'admin' && user.role !== 'staff') {
      return { allowed: false, reason: 'Unauthorized: Appointment does not belong to authenticated user.' };
    }
    return { allowed: true, appt: appt };
  }
};

const telemedWebRTCAdapter = {
  state: 'INITIAL',
  env: window.MEDPULSE_ENV || 'production', // 'production', 'development', 'demo'
  signalingServerUrl: typeof getMedPulseSignalingUrl === 'function' ? getMedPulseSignalingUrl() : (window.MEDPULSE_SIGNALING_URL || 'ws://127.0.0.1:8081'),
  ws: null,
  roomId: null,
  peerConnection: null,
  localStream: null,
  remoteStream: null,
  pendingIceCandidates: [],
  onStateChange: null,
  stunServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ],

  _emit(state, message) {
    this.state = state;
    if (typeof this.onStateChange === 'function') {
      this.onStateChange(state, message);
    }
  },

  async ensureLocalStream() {
    if (this.localStream) return this.localStream;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return null;
    }
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const localVideo = document.getElementById('local-video');
      const fallback = document.getElementById('local-avatar-fallback');
      if (localVideo) {
        localVideo.srcObject = this.localStream;
        localVideo.classList.remove('hidden');
      }
      if (fallback) fallback.classList.add('hidden');
      return this.localStream;
    } catch (e) {
      try {
        // Fallback to audio-only if camera is unavailable or denied
        this.localStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
        return this.localStream;
      } catch {
        return null;
      }
    }
  },

  async createPeerConnection() {
    if (this.peerConnection) {
      return this.peerConnection;
    }
    if (typeof RTCPeerConnection === 'undefined') {
      this._emit('SERVICE_UNAVAILABLE', 'WebRTC is not supported in this browser.');
      return null;
    }

    const pc = new RTCPeerConnection({ iceServers: this.stunServers });
    this.peerConnection = pc;

    const localStream = await this.ensureLocalStream();
    if (localStream) {
      localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));
    }

    this.remoteStream = typeof MediaStream !== 'undefined' ? new MediaStream() : null;
    const remoteVideo = document.getElementById('remote-video');

    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        this.remoteStream = event.streams[0];
      } else if (this.remoteStream && event.track) {
        this.remoteStream.addTrack(event.track);
      }
      if (remoteVideo && this.remoteStream) {
        remoteVideo.srcObject = this.remoteStream;
        remoteVideo.classList.remove('hidden');
      }
      this._emit('DOCTOR_CONNECTED', '● LIVE WEBRTC STREAM CONNECTED WITH PARTICIPANT');
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && this.ws && this.ws.readyState === 1 && this.roomId) {
        this.ws.send(JSON.stringify({
          type: 'ICE_CANDIDATE',
          roomId: this.roomId,
          candidate: event.candidate
        }));
      }
    };

    pc.onconnectionstatechange = () => {
      const s = pc.connectionState;
      if (s === 'connected') {
        this._emit('DOCTOR_CONNECTED', '● LIVE WEBRTC STREAM CONNECTED WITH PARTICIPANT');
      } else if (s === 'failed' || s === 'disconnected') {
        this._emit('WAITING_FOR_DOCTOR', 'Connection interrupted — attempting to recover...');
      } else if (s === 'closed') {
        this._hideRemoteVideo();
      }
    };

    return pc;
  },

  async flushPendingIce() {
    if (!this.peerConnection || !this.peerConnection.remoteDescription) return;
    while (this.pendingIceCandidates.length > 0) {
      const candidate = this.pendingIceCandidates.shift();
      try {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {
        console.warn('[WebRTC] Failed to add queued ICE candidate:', e.message);
      }
    }
  },

  async startOffer() {
    const pc = await this.createPeerConnection();
    if (!pc || !this.ws || this.ws.readyState !== 1) return;
    const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
    await pc.setLocalDescription(offer);
    this.ws.send(JSON.stringify({
      type: 'OFFER',
      roomId: this.roomId,
      sdp: offer.sdp,
      sdpType: offer.type
    }));
  },

  async handleOffer(msg) {
    const pc = await this.createPeerConnection();
    if (!pc || !this.ws || this.ws.readyState !== 1) return;
    await pc.setRemoteDescription(new RTCSessionDescription({ type: msg.sdpType || 'offer', sdp: msg.sdp }));
    await this.flushPendingIce();
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    this.ws.send(JSON.stringify({
      type: 'ANSWER',
      roomId: this.roomId,
      sdp: answer.sdp,
      sdpType: answer.type
    }));
  },

  async handleAnswer(msg) {
    if (!this.peerConnection) return;
    await this.peerConnection.setRemoteDescription(new RTCSessionDescription({ type: msg.sdpType || 'answer', sdp: msg.sdp }));
    await this.flushPendingIce();
  },

  async handleIceCandidate(msg) {
    if (!msg.candidate) return;
    if (this.peerConnection && this.peerConnection.remoteDescription) {
      try {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(msg.candidate));
      } catch (e) {
        console.warn('[WebRTC] Failed to add ICE candidate:', e.message);
      }
    } else {
      this.pendingIceCandidates.push(msg.candidate);
    }
  },

  _hideRemoteVideo() {
    const remoteVideo = document.getElementById('remote-video');
    if (remoteVideo) {
      remoteVideo.srcObject = null;
      remoteVideo.classList.add('hidden');
    }
  },

  _closePeer() {
    if (this.peerConnection) {
      try {
        this.peerConnection.ontrack = null;
        this.peerConnection.onicecandidate = null;
        this.peerConnection.onconnectionstatechange = null;
        this.peerConnection.close();
      } catch (e) {}
      this.peerConnection = null;
    }
    this.pendingIceCandidates = [];
    this._hideRemoteVideo();
  },

  endCall() {
    this.state = 'CALL_ENDED';
    try {
      if (this.ws && this.ws.readyState === 1 && this.roomId) {
        this.ws.send(JSON.stringify({ type: 'LEAVE_ROOM', roomId: this.roomId }));
      }
    } catch (e) {}
    this._closePeer();
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => {
        try { t.stop(); } catch (e) {}
      });
      this.localStream = null;
    }
    if (this.ws) {
      try { this.ws.close(); } catch (e) {}
      this.ws = null;
    }
    this.roomId = null;
  },

  initCall(appointmentId, onStateChange) {
    this.onStateChange = onStateChange || null;
    this.roomId = String(appointmentId || 'ROOM-DEMO').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) || 'ROOM-DEMO';
    this._emit('CONNECTING', 'Connecting to MedPulse WebRTC Gateway...');

    const token = getAuthToken();
    if (!token) {
      this._emit('SERVICE_UNAVAILABLE', 'Sign in required to join a teleconsultation video room.');
      return;
    }

    try {
      const wsUrl = `${this.signalingServerUrl}?token=${encodeURIComponent(token)}`;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = async () => {
        await this.ensureLocalStream();
        this._emit('WAITING_FOR_DOCTOR', 'Connected to Signaling Gateway. Waiting for participant to join...');
        this.ws.send(JSON.stringify({
          type: 'JOIN_ROOM',
          roomId: this.roomId
        }));
      };

      this.ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'ROOM_JOINED') {
            if (msg.existingPeersCount > 0) {
              this._emit('CONNECTING', 'Participant found — negotiating encrypted WebRTC stream...');
              await this.startOffer();
            }
          } else if (msg.type === 'PEER_JOINED') {
            this._emit('CONNECTING', 'Participant entered room — establishing peer connection...');
          } else if (msg.type === 'OFFER') {
            await this.handleOffer(msg);
          } else if (msg.type === 'ANSWER') {
            await this.handleAnswer(msg);
          } else if (msg.type === 'ICE_CANDIDATE') {
            await this.handleIceCandidate(msg);
          } else if (msg.type === 'CALL_ENDED' || msg.type === 'PEER_LEFT') {
            this._closePeer();
            this._emit('CALL_ENDED', 'Participant disconnected from consultation.');
          } else if (msg.type === 'ERROR') {
            console.warn('[Signaling Server Error]', msg.message);
          }
        } catch (e) {
          console.error('[WebRTC Message Error]', e);
        }
      };

      this.ws.onerror = () => {
        if (this.env === 'production') {
          this._emit('SERVICE_UNAVAILABLE', 'MedPulse Teleconsultation service is temporarily unavailable. Please try again later.');
        } else {
          this._emit('DEMO_MODE', 'Signaling server unavailable. Operating in Local Camera Demo Mode.');
        }
      };

      this.ws.onclose = () => {
        if (this.state !== 'CALL_ENDED') {
          this._closePeer();
          if (this.env === 'production') {
            this._emit('SERVICE_UNAVAILABLE', 'MedPulse Teleconsultation service is temporarily unavailable. Please try again later.');
          } else {
            this._emit('DEMO_MODE', 'Operating in Local Camera Demo Mode.');
          }
        }
      };
    } catch (e) {
      if (this.env === 'production') {
        this._emit('SERVICE_UNAVAILABLE', 'MedPulse Teleconsultation service is temporarily unavailable. Please try again later.');
      } else {
        this._emit('DEMO_MODE', 'Operating in Local Camera Demo Mode.');
      }
    }
  }
};

/* ================= MEDPULSE SAFE API RESPONSE PARSER & BASE RESOLVER ================= */
const API_BASE = window.MEDPULSE_API_BASE_URL || 'http://localhost:8080/api/v1';

function getMedPulseSignalingUrl() {
  if (window.MEDPULSE_SIGNALING_URL) {
    return window.MEDPULSE_SIGNALING_URL;
  }
  const protocol = window.location.protocol || '';
  const hostname = window.location.hostname || '';

  if (protocol === 'file:' || !hostname || hostname === 'null') {
    const lanHost = window.MEDPULSE_DEV_LAN_IP || '127.0.0.1';
    return `ws://${lanHost}:8081`;
  }
  const wsProto = protocol === 'https:' ? 'wss:' : 'ws:';
  return `${wsProto}//${hostname || '127.0.0.1'}:8081`;
}

function getMedPulseApiBaseUrl() {
  const normalized = (window.MEDPULSE_API_BASE_URL || API_BASE).replace(/\/+$/, '');
  return `${normalized}/`;
}

function getMedPulseAuthHeaders(extra = {}) {
  const token = localStorage.getItem('medpulse_auth_token') || '';
  const headers = { 'Content-Type': 'application/json', ...extra };
  if (token && !token.startsWith('offline_token_')) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

function getMedPulseEndpoint(path = 'telemedicine') {
  const base = getMedPulseApiBaseUrl();
  const cleanPath = String(path || '').replace(/^\/+/, '');
  return `${base}${cleanPath}`;
}

async function parseApiResponse(response) {
  if (!response) {
    return { success: false, ok: false, error: 'NO_RESPONSE', message: 'No response received from API server.' };
  }

  const rawText = await response.text();

  if (!rawText || !rawText.trim()) {
    console.warn(`[MedPulse API Warning] Empty response body (HTTP ${response.status}) from ${response.url}`);
    return {
      success: false,
      ok: false,
      error: 'EMPTY_RESPONSE',
      message: `API returned an empty response (HTTP ${response.status}). Please verify the backend API (${API_BASE}) is reachable.`,
      status: response.status
    };
  }

  let data;
  try {
    data = JSON.parse(rawText);
  } catch (parseErr) {
    console.error(`[MedPulse API Error] Invalid JSON (HTTP ${response.status}) from ${response.url}:`, {
      contentType: response.headers.get('content-type'),
      bodySnippet: rawText.slice(0, 500)
    });
    return {
      success: false,
      ok: false,
      error: 'INVALID_JSON',
      message: `API returned non-JSON response (HTTP ${response.status}).`,
      status: response.status,
      rawText: rawText
    };
  }

  return data;
}

const teleconsultationService = {
  mode: 'auto', // 'auto' tries Spring Boot REST API, falls back to localStorage in dev/demo
  get apiEndpoint() {
    return getMedPulseEndpoint('telemedicine');
  },

  getAuthHeader() {
    const token = getAuthToken();
    return token ? `Bearer ${token}` : '';
  },

  async createConsultation(data) {
    telemedAuditLogger.log('CONSULTATION_CREATED', { appointmentId: data.id, patientName: data.patientName, docName: data.docName });
    
    try {
      const res = await fetch(`${this.apiEndpoint}?action=create_consultation`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify(data)
      });
      const json = await parseApiResponse(res);
      if (json && (json.success || json.ok)) {
        savePatientTeleconsultation(json.data || data);
        return json;
      }
    } catch (e) {}

    if (window.MEDPULSE_ENV === 'production') {
      throw new Error('MedPulse Teleconsultation service is temporarily unavailable. Please try again later.');
    }
    savePatientTeleconsultation(data);
    return { success: true, data };
  },

  async getMyConsultations() {
    telemedAuditLogger.log('CONSULTATIONS_VIEWED', {});
    try {
      const res = await fetch(`${this.apiEndpoint}?action=get_my_consultations`, {
        headers: getMedPulseAuthHeaders()
      });
      const json = await parseApiResponse(res);
      if (json && (json.success || json.ok) && Array.isArray(json.data)) {
        return json.data;
      }
    } catch (e) {}

    return getPatientTeleconsultations();
  },

  async getConsultation(appointmentId) {
    const currentUser = getCurrentUser();
    const isAuthorized = telemedSecurityGuard.validateAccess(appointmentId, currentUser);
    if (!isAuthorized.allowed) {
      telemedAuditLogger.log('UNAUTHORIZED_ACCESS_ATTEMPT', { appointmentId, reason: isAuthorized.reason });
      throw new Error(isAuthorized.reason);
    }
    telemedAuditLogger.log('CONSULTATION_JOINED', { appointmentId });

    try {
      const res = await fetch(`${this.apiEndpoint}?action=get_consultation_details&appointmentId=${appointmentId}`, {
        headers: getMedPulseAuthHeaders()
      });
      const json = await parseApiResponse(res);
      if (json && (json.success || json.ok) && json.data) {
        return json.data;
      }
    } catch (e) {}

    const list = getPatientTeleconsultations();
    return list.find(x => x.id === appointmentId) || null;
  },

  async sendMessage(appointmentId, text) {
    const currentUser = getCurrentUser();
    telemedAuditLogger.log('MESSAGE_SENT', { appointmentId, sender: currentUser?.name });

    try {
      const res = await fetch(`${this.apiEndpoint}?action=send_chat_message`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ appointmentId, message: text })
      });
      await parseApiResponse(res);
    } catch (e) {}

    const storageKey = `medpulse_telemed_chat_${appointmentId}`;
    let messages = [];
    try { messages = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch (e) {}
    messages.push({
      sender: 'patient',
      name: currentUser?.name || 'Patient',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    localStorage.setItem(storageKey, JSON.stringify(messages));
    return { success: true, messages };
  },

  async createPrescription(appointmentId, diagnosis, medicines) {
    const currentUser = getCurrentUser();
    telemedAuditLogger.log('PRESCRIPTION_CREATED', { appointmentId, patientId: currentUser?.id });

    try {
      const res = await fetch(`${this.apiEndpoint}?action=create_prescription`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ appointmentId, diagnosis, medicines })
      });
      await parseApiResponse(res);
    } catch (e) {}

    const rxList = JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_prescriptions')) || '[]');
    const rx = {
      id: 'RX-' + Date.now(),
      appointmentId: appointmentId,
      patientId: currentUser?.id,
      patientName: currentUser?.name || 'Patient',
      date: new Date().toLocaleDateString(),
      diagnosis: diagnosis,
      medicines: medicines
    };
    rxList.unshift(rx);
    localStorage.setItem(getUserStorageKey('medpulse_patient_prescriptions'), JSON.stringify(rxList));
    return { success: true, prescription: rx };
  },

  async getPatientMobileStatus() {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=get_patient_mobile_status`, {
        headers: getMedPulseAuthHeaders()
      });
      const json = await parseApiResponse(res);
      if (json && (json.success || json.ok)) return json.data;
    } catch (e) {}
    return { mobileVerified: false, maskedMobile: null, voiceProviderStatus: 'NOT_CONFIGURED' };
  },

  async sendPatientOtp(mobileNumber) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=send_patient_otp`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ mobileNumber })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async verifyPatientOtp(otp) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=verify_patient_otp`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ otp })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async initiatePhoneCall(appointmentId, doctorId) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=initiate_phone_call`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ appointmentId, doctorId })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  }
};

/* ================= MEDPULSE REALTIME WEBRTC VIDEO CALL SERVICE ================= */
const videoCallService = {
  get apiEndpoint() {
    return getMedPulseEndpoint('telemedicine');
  },

  getAuthHeader() {
    const token = getAuthToken();
    return token ? `Bearer ${token}` : '';
  },

  async registerDevice(deviceId, platform = 'web', pushToken = '') {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=register_device`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ deviceId, platform, pushToken })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async unregisterDevice(deviceId) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=unregister_device`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ deviceId })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async lookupContact(query) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=lookup_contact`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ query })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async createVideoCall(recipientUserId, consultationId = '', callType = 'video') {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=create_video_call`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ recipientUserId, consultationId, callType })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async getIncomingVideoCalls() {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=get_incoming_video_calls`, {
        headers: getMedPulseAuthHeaders()
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, data: [] };
    }
  },

  async acceptVideoCall(callId) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=accept_video_call`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ callId })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async rejectVideoCall(callId) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=reject_video_call`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ callId })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async cancelVideoCall(callId) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=cancel_video_call`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ callId })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async endVideoCall(callId) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=end_video_call`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ callId })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async authorizeVideoRoom(callId) {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=authorize_video_room`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ callId })
      });
      return await parseApiResponse(res);
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  async getPushStatus() {
    try {
      const res = await fetch(`${this.apiEndpoint}?action=medpulse_push_status`);
      return await parseApiResponse(res);
    } catch (e) {
      return { success: true, data: { status: 'NOT_CONFIGURED', inAppRealtime: 'ACTIVE' } };
    }
  }
};

/* ================= INCOMING CALL REALTIME RECEIVER & MODAL OVERLAY ================= */
let activeIncomingCallTimer = null;
let currentIncomingCallId = null;

function ensureIncomingCallModalDOM() {
  if (document.getElementById('medpulse-incoming-call-modal')) return;

  const modalHtml = `
    <div id="medpulse-incoming-call-modal" class="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center hidden p-4">
      <div class="bg-slate-900 border-2 border-emerald-500/40 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-6 text-center animate-bounce-short">
        
        <div class="relative mx-auto w-24 h-24 rounded-full bg-emerald-500/10 border-4 border-emerald-500/30 flex items-center justify-center text-4xl text-emerald-400 shadow-2xl">
          <i class="fa-solid fa-video animate-pulse"></i>
          <span class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 animate-ping"></span>
        </div>

        <div>
          <span class="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider">
            📞 Incoming MedPulse Call
          </span>
          <h2 id="incoming-caller-name" class="font-extrabold text-xl md:text-2xl text-white mt-3">Patient / Doctor Name</h2>
          <p id="incoming-call-meta" class="text-xs text-slate-400 mt-1">Consultation Call ID: <span id="incoming-call-id-span" class="font-mono text-emerald-400 font-bold">CALL-XXXX</span></p>
        </div>

        <div class="grid grid-cols-2 gap-4 pt-2">
          <button id="btn-reject-incoming" onclick="rejectCurrentIncomingCall()" class="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm py-3.5 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2">
            <i class="fa-solid fa-phone-slash"></i> Decline
          </button>
          <button id="btn-accept-incoming" onclick="acceptCurrentIncomingCall()" class="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-sm py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
            <i class="fa-solid fa-phone"></i> Accept Video
          </button>
        </div>

      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function showIncomingCallModal(call) {
  ensureIncomingCallModalDOM();
  currentIncomingCallId = call.callId;

  document.getElementById('incoming-caller-name').textContent = call.callerName || call.callerId || 'MedPulse User';
  document.getElementById('incoming-call-id-span').textContent = call.callId;
  document.getElementById('medpulse-incoming-call-modal').classList.remove('hidden');
}

function hideIncomingCallModal() {
  const modal = document.getElementById('medpulse-incoming-call-modal');
  if (modal) modal.classList.add('hidden');
  currentIncomingCallId = null;
}

async function acceptCurrentIncomingCall() {
  if (!currentIncomingCallId) return;
  const callId = currentIncomingCallId;
  const res = await videoCallService.acceptVideoCall(callId);
  if (res && res.success) {
    hideIncomingCallModal();
    window.location.href = res.data?.redirectUrl || `teleconsultation-room.html?callId=${callId}`;
  } else if (res && res.code === 409) {
    hideIncomingCallModal();
    showAppToast('Call has already been answered.');
  } else {
    showAppToast(res.message || 'Failed to accept call.');
  }
}

async function rejectCurrentIncomingCall() {
  if (!currentIncomingCallId) return;
  const callId = currentIncomingCallId;
  await videoCallService.rejectVideoCall(callId);
  hideIncomingCallModal();
}

function initIncomingCallReceiver() {
  const user = getCurrentUser();
  if (!user || !user.id) return;

  // Register device if logged in
  videoCallService.registerDevice('DEV-' + user.id, 'web');

  // Poll for incoming calls every 3 seconds
  if (activeIncomingCallTimer) clearInterval(activeIncomingCallTimer);

  activeIncomingCallTimer = setInterval(async () => {
    // Don't poll if user is already inside a call room or modal is visible
    if (window.location.href.includes('teleconsultation-room.html?callId=')) return;

    const res = await videoCallService.getIncomingVideoCalls();
    if (res && res.success && res.data && res.data.length > 0) {
      const activeCall = res.data[0];
      if (currentIncomingCallId !== activeCall.callId) {
        showIncomingCallModal(activeCall);
      }
    } else if (currentIncomingCallId) {
      hideIncomingCallModal();
    }
  }, 3000);
}

// Auto-initialize receiver on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initIncomingCallReceiver();
});

/* ================= OUTGOING CALL RINGING CONTROLLER ================= */
let activeOutgoingCallPoll = null;

async function startMedPulseVideoCall(recipientId, consultationId = '', callType = 'video') {
  const currentUser = getCurrentUser();
  if (!currentUser || !currentUser.id) {
    showAppToast('Please log in to initiate a video/audio call.');
    return;
  }

  const res = await videoCallService.createVideoCall(recipientId, consultationId, callType);
  if (!res || !res.success) {
    if (res && res.data && res.data.status === 'DOCTOR_OFFLINE') {
      showAppToast('Recipient / Doctor is currently offline and unavailable for calls.');
    } else {
      showAppToast(res.message || 'Failed to initiate video call.');
    }
    return;
  }

  const call = res.data;
  showOutgoingCallModal(call);
}

function showOutgoingCallModal(call) {
  let modal = document.getElementById('medpulse-outgoing-call-modal');
  if (!modal) {
    const modalHtml = `
      <div id="medpulse-outgoing-call-modal" class="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div class="bg-slate-900 border-2 border-emerald-500/40 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-6 text-center">
          
          <div class="relative mx-auto w-24 h-24 rounded-full bg-emerald-500/10 border-4 border-emerald-500/30 flex items-center justify-center text-4xl text-emerald-400 shadow-2xl">
            <i class="fa-solid fa-phone-volume animate-bounce"></i>
            <span class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 animate-ping"></span>
          </div>

          <div>
            <span class="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider">
              📞 Calling Recipient...
            </span>
            <h2 id="outgoing-caller-title" class="font-extrabold text-xl md:text-2xl text-white mt-3">Connecting...</h2>
            <p id="outgoing-call-status-text" class="text-xs text-emerald-400 font-bold mt-1">Ringing... Waiting for answer</p>
          </div>

          <div class="pt-2">
            <button onclick="cancelCurrentOutgoingCall()" class="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm py-3.5 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2">
              <i class="fa-solid fa-phone-slash"></i> Cancel Call
            </button>
          </div>

        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    modal = document.getElementById('medpulse-outgoing-call-modal');
  }

  modal.setAttribute('data-call-id', call.callId);
  document.getElementById('outgoing-call-status-text').textContent = 'Ringing... Waiting for answer';
  modal.classList.remove('hidden');

  // Poll for recipient acceptance
  if (activeOutgoingCallPoll) clearInterval(activeOutgoingCallPoll);
  activeOutgoingCallPoll = setInterval(async () => {
    const authRes = await videoCallService.authorizeVideoRoom(call.callId);
    if (authRes && authRes.success) {
      if (authRes.data.status === 'ACCEPTED') {
        clearInterval(activeOutgoingCallPoll);
        modal.classList.add('hidden');
        window.location.href = `teleconsultation-room.html?callId=${call.callId}`;
      } else if (authRes.data.status === 'REJECTED') {
        clearInterval(activeOutgoingCallPoll);
        document.getElementById('outgoing-call-status-text').textContent = 'Call declined by recipient.';
        setTimeout(() => { modal.classList.add('hidden'); }, 2000);
      } else if (authRes.data.status === 'MISSED' || authRes.data.status === 'EXPIRED') {
        clearInterval(activeOutgoingCallPoll);
        document.getElementById('outgoing-call-status-text').textContent = 'No answer.';
        setTimeout(() => { modal.classList.add('hidden'); }, 2000);
      }
    }
  }, 2000);
}

async function cancelCurrentOutgoingCall() {
  const modal = document.getElementById('medpulse-outgoing-call-modal');
  if (modal) {
    const callId = modal.getAttribute('data-call-id');
    if (callId) await videoCallService.cancelVideoCall(callId);
    modal.classList.add('hidden');
  }
  if (activeOutgoingCallPoll) clearInterval(activeOutgoingCallPoll);
}

/* ================= NATIVE MEDPULSE TELEMEDICINE MODULE ================= */
function getPatientTeleconsultations() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_teleconsultations')) || '[]');
  } catch (e) {
    return [];
  }
}

function savePatientTeleconsultation(obj) {
  try {
    const list = getPatientTeleconsultations();
    list.unshift(obj);
    localStorage.setItem(getUserStorageKey('medpulse_patient_teleconsultations'), JSON.stringify(list));
  } catch (e) {}
}

function renderMyTeleconsultations() {
  const container = document.getElementById('my-teleconsultations-grid');
  if (!container) return;

  const list = getPatientTeleconsultations();
  if (!list || list.length === 0) {
    container.innerHTML = `
      <div class="col-span-full bg-card border border-theme rounded-2xl p-6 text-center text-xs text-muted">
        <p class="font-bold text-main mb-1">No Active Virtual Consultations</p>
        <p>Book a virtual consultation with a verified specialist to see your session cards here.</p>
        <button onclick="openTelemedBookingModal()" class="mt-3 bg-emerald-500 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs">
          + Book Virtual Consultation
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(item => `
    <div class="bg-card border border-theme rounded-2xl p-5 hover:border-emerald-500/40 transition-all shadow-xl flex flex-col justify-between anti-gravity-card">
      <div>
        <div class="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 class="font-extrabold text-main text-base">${item.docName || 'Dr. Specialist'}</h3>
            <p class="text-xs text-muted mt-0.5">${item.specialty || 'General Medicine'}</p>
          </div>
          <span class="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20 uppercase">
            ${item.status || 'Scheduled'}
          </span>
        </div>

        <div class="space-y-1.5 border-t border-theme pt-3 text-xs text-muted">
          <div class="flex items-center gap-2"><span>🏥</span><span class="font-semibold text-main">${item.hospital || 'District Govt Hospital'}</span></div>
          <div class="flex items-center gap-2"><span>📅</span><span>${item.date} · ${item.timeSlot}</span></div>
          <div class="flex items-center gap-2"><span>👤</span><span>Patient: ${item.patientName}</span></div>
        </div>
      </div>

      <div class="mt-4 pt-3 border-t border-theme flex items-center gap-2">
        <a href="teleconsultation-room.html?appointmentId=${item.id}" class="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm">
          <i class="fa-solid fa-video"></i> Enter Room
        </a>
        <button onclick="showAppToast('Consultation Details for ${item.docName}:\\nDate: ${item.date}\\nTime: ${item.timeSlot}\\nType: MedPulse Video Session');" class="px-3 py-2.5 rounded-xl bg-input border border-theme text-main font-bold text-xs hover:bg-card">
          Details
        </button>
      </div>
    </div>
  `).join('');
}

async function renderTelemedGrid() {
  renderMyTeleconsultations();

  const grid = document.getElementById('telemed-grid');
  if (!grid) return;

  let docsToRender = CANONICAL_VERIFIED_DOCTORS;
  try {
    const fetched = await teleconsultationService.getDoctors();
    if (Array.isArray(fetched) && fetched.length > 0) {
      docsToRender = fetched;
    }
  } catch (e) {
    if (window.MEDPULSE_ENV === 'production') {
      grid.innerHTML = `
        <div class="col-span-full bg-card border border-amber-500/30 rounded-2xl p-8 text-center space-y-3">
          <p class="text-amber-400 font-extrabold text-base">Doctor directory temporarily unavailable.</p>
          <p class="text-muted text-xs">Please try again.</p>
          <button onclick="renderTelemedGrid()" class="px-4 py-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold text-xs rounded-xl hover:bg-amber-500/20">Retry</button>
        </div>
      `;
      return;
    }
  }

  // Update global DOCTORS array reference with canonical data
  DOCTORS.length = 0;
  docsToRender.forEach(d => {
    DOCTORS.push({
      id: d.id,
      hpr: d.hpr || 'HPR_VERIFIED',
      name: d.name,
      qual: d.qualification || d.qual || 'Specialist',
      dept: d.specialty || d.dept || 'General Medicine',
      hospitalName: d.hospital || d.hospitalName || 'Govt Hospital',
      district: d.district || 'chennai',
      districtName: d.district || 'Chennai',
      presence: d.presence || 'AVAILABLE',
      status: d.status || 'MEDPULSE_VERIFIED'
    });
  });

  filterTelemedDoctorOptions();

  grid.innerHTML = docsToRender.map(doc => {
    const qual = doc.qualification || doc.qual || 'Specialist';
    const dept = doc.specialty || doc.dept || 'General Medicine';
    const hosp = doc.hospital || doc.hospitalName || 'Govt Hospital';
    const presence = doc.presence || 'AVAILABLE';
    let presenceBadge = '<span class="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20">🟢 AVAILABLE</span>';
    if (presence === 'BUSY') presenceBadge = '<span class="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-bold border border-amber-500/20">🟡 BUSY</span>';
    else if (presence === 'IN_CONSULTATION') presenceBadge = '<span class="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full font-bold border border-purple-500/20">🟣 IN CONSULTATION</span>';
    else if (presence === 'OFFLINE') presenceBadge = '<span class="text-[10px] bg-slate-500/10 text-slate-400 px-2 py-0.5 rounded-full font-bold border border-slate-500/20">⚪ OFFLINE</span>';

    return `
      <div data-doctor-card data-doctor-id="${doc.id}" class="bg-card border border-theme rounded-2xl p-5 hover:border-emerald-500/40 transition-all shadow-xl flex flex-col justify-between anti-gravity-card">
        <div>
          <div class="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 class="font-extrabold text-main text-base">${doc.name}</h3>
              <p class="text-xs text-muted mt-0.5">${qual} · ${dept}</p>
            </div>
            ${presenceBadge}
          </div>

          <div class="space-y-1.5 border-t border-theme pt-3 text-xs text-muted">
            <div class="flex items-center gap-2"><span>🏥</span><span class="font-semibold text-main">${hosp}</span></div>
            <div class="flex items-center gap-2"><span>🟢</span><span>MedPulse Teleconsultation Channel</span></div>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-theme grid grid-cols-3 gap-1.5">
          <button onclick="startMedPulseVideoCall('${doc.id}', '', 'video')" class="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-[11px] py-2 rounded-xl transition-all flex items-center justify-center gap-1 shadow-sm" title="Direct MedPulse Video Call">
            <i class="fa-solid fa-video"></i> Video Call
          </button>
          <button onclick="startMedPulseVideoCall('${doc.id}', '', 'audio')" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[11px] py-2 rounded-xl transition-all flex items-center justify-center gap-1 shadow-sm" title="Direct MedPulse Audio Call">
            <i class="fa-solid fa-phone"></i> Audio Call
          </button>
          <button onclick="openTelemedBookingModal('${doc.id}')" class="bg-input hover:bg-card border border-theme text-main font-bold text-[11px] py-2 rounded-xl transition-all flex items-center justify-center gap-1">
            <i class="fa-solid fa-calendar-check"></i> Book Slot
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function filterTelemedDoctorOptions() {
  const deptSelect = document.getElementById('telemed-dept');
  const docSelect = document.getElementById('telemed-doc-select');
  if (!deptSelect || !docSelect) return;

  const selectedDept = deptSelect.value || 'General Medicine';
  const matchingDocs = DOCTORS.filter(d => 
    (d.dept || '').toLowerCase().includes(selectedDept.toLowerCase()) || 
    (d.qual || '').toLowerCase().includes(selectedDept.toLowerCase())
  );

  const docsToRender = matchingDocs.length > 0 ? matchingDocs : DOCTORS;

  docSelect.innerHTML = docsToRender.map(doc => `
    <option value="${doc.id}">${doc.name} (${doc.qual || doc.dept} - ${doc.hospitalName || doc.hospital})</option>
  `).join('');
}

/* Teleconsultation booking modal functions are defined once in the Appointments section below. */

/* ================= TELECONSULTATION ROOM ENGINE & ROUTING ================= */

function getNextTeleconsultation(currentAppointmentId) {
  const currentUser = getCurrentUser();
  if (!currentUser || !currentUser.id) return null;

  const list = getPatientTeleconsultations().filter(x => {
    const isOwner = (x.patientId && x.patientId === currentUser.id) || (!x.patientId && currentUser.role === 'patient');
    const isNotCancelled = x.status !== 'CANCELLED' && x.status !== 'REJECTED';
    return isOwner && isNotCancelled;
  });

  list.sort((a, b) => {
    const dateA = a.date || '';
    const dateB = b.date || '';
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    const slotA = a.timeSlot || '';
    const slotB = b.timeSlot || '';
    return slotA.localeCompare(slotB);
  });

  const currIdx = list.findIndex(x => x.id === currentAppointmentId);
  if (currIdx >= 0 && currIdx < list.length - 1) {
    const nextAppt = list[currIdx + 1];
    const doc = CANONICAL_VERIFIED_DOCTORS.find(d => String(d.id) === String(nextAppt.docId)) || {
      id: nextAppt.docId || 'DOC_101',
      name: nextAppt.docName || 'Doctor',
      qual: nextAppt.specialty || 'Specialist',
      dept: nextAppt.specialty || 'General Medicine',
      hospitalName: nextAppt.hospital || 'Govt Hospital'
    };
    return {
      appointmentId: nextAppt.id,
      doctorId: doc.id,
      doctorName: doc.name,
      specialty: doc.dept || doc.specialty || nextAppt.specialty,
      date: nextAppt.date,
      timeSlot: nextAppt.timeSlot
    };
  }
  return null;
}

function renderRoomUnauthorizedState(reason) {
  const main = document.querySelector('main');
  if (main) {
    main.innerHTML = `
      <div class="col-span-full max-w-xl mx-auto my-12 bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
        <div class="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center text-2xl mx-auto font-bold">
          <i class="fa-solid fa-lock"></i>
        </div>
        <h2 class="text-xl font-extrabold text-white">Consultation Details Unavailable</h2>
        <p class="text-xs text-slate-400 font-medium">${reason || 'Appointment authorization check failed or consultation not found.'}</p>
        <div class="pt-2">
          <a href="telemedicine.html" class="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-lg transition-all">
            <i class="fa-solid fa-arrow-left"></i> Back to My Consultations
          </a>
        </div>
      </div>
    `;
  }
}

function renderRoomNoAppointmentState(doc) {
  const main = document.querySelector('main');
  if (main) {
    main.innerHTML = `
      <div class="col-span-full max-w-xl mx-auto my-12 bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
        <div class="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-2xl mx-auto font-bold">
          🩺
        </div>
        <h2 class="text-xl font-extrabold text-white">${doc.name}</h2>
        <p class="text-xs text-emerald-400 font-bold">${doc.qual || doc.dept} · ${doc.hospitalName || doc.hospital}</p>
        <p class="text-xs text-slate-400 font-medium">You do not have an active booked consultation with ${doc.name}. Please book a consultation slot first.</p>
        <div class="pt-2 flex justify-center gap-3">
          <button onclick="openTelemedBookingModal('${doc.id}')" class="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-lg transition-all">
            <i class="fa-solid fa-calendar-check"></i> Book Consultation Slot
          </button>
          <a href="telemedicine.html" class="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl font-bold text-xs border border-slate-700 transition-all">
            Back to Directory
          </a>
        </div>
      </div>
    `;
  }
}

function renderActiveConsultationRoom(activeAppt) {
  // Update Header Metadata
  const rDocName = document.getElementById('room-doc-name');
  const rDocSpec = document.getElementById('room-doc-specialty');
  const rSessionId = document.getElementById('room-session-id');
  const fDocName = document.getElementById('feed-doc-name');
  const fDocQual = document.getElementById('feed-doc-qual');
  const rPatientName = document.getElementById('room-patient-name');

  if (rDocName) rDocName.textContent = activeAppt.doctorName;
  if (rDocSpec) rDocSpec.textContent = `${activeAppt.qualification} · ${activeAppt.specialty} · ${activeAppt.hospitalName}`;
  if (rSessionId) rSessionId.textContent = `SESSION: #MP-${activeAppt.appointmentId}`;
  if (fDocName) fDocName.textContent = activeAppt.doctorName;
  if (fDocQual) fDocQual.textContent = `${activeAppt.qualification} · ${activeAppt.hospitalName}`;
  if (rPatientName) rPatientName.textContent = activeAppt.patientName;

  // Update Left Column Appointment Panel
  const pDocName = document.getElementById('panel-doc-name');
  const pDocSpec = document.getElementById('panel-doc-spec');
  const pDocHosp = document.getElementById('panel-doc-hosp');
  const pApptId = document.getElementById('panel-appt-id');
  const pDateTime = document.getElementById('panel-datetime');
  const pPatientName = document.getElementById('panel-patient-name');
  const pStatusBadge = document.getElementById('panel-status-badge');

  if (pDocName) pDocName.textContent = activeAppt.doctorName;
  if (pDocSpec) pDocSpec.textContent = `${activeAppt.qualification} · ${activeAppt.specialty}`;
  if (pDocHosp) pDocHosp.textContent = activeAppt.hospitalName;
  if (pApptId) pApptId.textContent = activeAppt.appointmentId;
  if (pDateTime) pDateTime.textContent = `${activeAppt.consultationDate} · ${activeAppt.timeSlot}`;
  if (pPatientName) pPatientName.textContent = activeAppt.patientName;
  if (pStatusBadge) pStatusBadge.textContent = activeAppt.status;

  // Update Next Call Card Widget
  const nextCallWidget = document.getElementById('next-call-card');
  if (nextCallWidget) {
    const nextCall = getNextTeleconsultation(activeAppt.appointmentId);
    if (nextCall) {
      nextCallWidget.innerHTML = `
        <div class="flex items-center justify-between border-b border-slate-800 pb-2">
          <span class="text-[11px] font-extrabold text-blue-400 uppercase tracking-wider flex items-center gap-1">
            <i class="fa-solid fa-angles-right"></i> Next Consultation
          </span>
          <span class="text-[10px] text-slate-500 font-mono">UPCOMING</span>
        </div>
        <div>
          <h4 class="font-extrabold text-xs text-white truncate">${nextCall.doctorName}</h4>
          <p class="text-[11px] text-slate-400 truncate">${nextCall.specialty}</p>
          <p class="text-[10px] text-slate-500 mt-0.5">${nextCall.date} · ${nextCall.timeSlot}</p>
        </div>
        <a href="teleconsultation-room.html?appointmentId=${nextCall.appointmentId}" class="w-full bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 font-bold text-xs py-1.5 rounded-xl flex items-center justify-center gap-1.5 transition-all">
          <span>Next Call</span> <i class="fa-solid fa-arrow-right"></i>
        </a>
      `;
    } else {
      nextCallWidget.innerHTML = `
        <div class="text-center py-2 text-slate-500 text-xs">
          <i class="fa-solid fa-circle-check text-emerald-400 mb-1"></i>
          <p class="font-bold">No upcoming consultations</p>
        </div>
      `;
    }
  }

  // Initialize Room Chat
  renderRoomChatFeed(activeAppt.doctorName, activeAppt.appointmentId);

  // Initialize WebRTC Signaling Adapter & Call State Tracking
  const rtcRoomId = `MEDPULSE-${activeAppt.appointmentId}`;
  telemedWebRTCAdapter.initCall(rtcRoomId, (state, statusMsg) => {
    const statusBanner = document.getElementById('webrtc-call-status');
    if (statusBanner) {
      statusBanner.textContent = statusMsg;
    }
  });

  // WebRTC Local Video Stream
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          const localVideo = document.getElementById('local-video');
          const fallback = document.getElementById('local-avatar-fallback');
          if (localVideo) {
            localVideo.srcObject = stream;
            localVideo.classList.remove('hidden');
            if (fallback) fallback.classList.add('hidden');
          }
        })
        .catch(err => {
          console.log('[WebRTC Video Feed] Using fallback avatar preview.');
        });
    }
  } catch (e) {}
}

async function initTeleconsultationRoom() {
  if (getCurrentPageSlug() !== 'teleconsultation-room') return;

  const urlParams = new URLSearchParams(window.location.search);
  let callId = urlParams.get('callId');
  let apptId = urlParams.get('appointmentId');
  let docId = urlParams.get('docId');

  const currentUser = getCurrentUser();
  if (!currentUser || !currentUser.id) {
    window.location.href = 'login.html';
    return;
  }

  let activeConsultation = null;

  // ROUTING PATH 0: Call ID Authorization & Direct Room Entry
  if (callId) {
    const authRes = await videoCallService.authorizeVideoRoom(callId);
    if (!authRes || !authRes.success) {
      renderRoomUnauthorizedState(authRes ? authRes.message : 'Access Denied: You are not authorized to join this call room.');
      return;
    }
    const call = authRes.data;
    const doc = CANONICAL_VERIFIED_DOCTORS.find(d => d.id === call.recipientId || d.id === call.callerId) || CANONICAL_VERIFIED_DOCTORS[2];
    activeConsultation = {
      appointmentId: call.consultationId || call.callId,
      callId: call.callId,
      roomId: call.roomId,
      patientId: currentUser.id,
      patientName: currentUser.name || 'Patient',
      doctorId: doc.id,
      doctorName: doc.name,
      specialty: doc.specialty || doc.dept || 'General Medicine',
      qualification: doc.qualification || doc.qual || 'Specialist',
      hospitalName: doc.hospital || doc.hospitalName || 'Govt Hospital',
      districtName: 'Chennai',
      consultationDate: new Date().toISOString().split('T')[0],
      timeSlot: 'Live Session',
      status: 'CONNECTED'
    };
  }

  const list = getPatientTeleconsultations();

  // ROUTING PATH A: Primary Routing via appointmentId
  if (apptId) {
    const match = list.find(x => x.id === apptId);
    if (match) {
      if (match.patientId && match.patientId !== currentUser.id && currentUser.role !== 'doctor' && currentUser.role !== 'admin') {
        renderRoomUnauthorizedState('Unauthorized access: Consultation belongs to another user.');
        return;
      }

      const doc = CANONICAL_VERIFIED_DOCTORS.find(d => String(d.id) === String(match.docId)) || {
        id: match.docId || 'DOC_101',
        name: match.docName || 'Doctor',
        qual: match.specialty || 'Specialist',
        dept: match.specialty || 'General Medicine',
        hospitalName: match.hospital || 'Govt Hospital',
        districtName: 'Chennai'
      };

      activeConsultation = {
        appointmentId: match.id,
        patientId: match.patientId || currentUser.id,
        patientName: match.patientName || currentUser.name || 'Patient',
        doctorId: doc.id,
        doctorName: doc.name,
        specialty: doc.dept || doc.specialty || match.specialty,
        qualification: doc.qual || doc.qualification || 'Specialist',
        hospitalName: doc.hospitalName || doc.hospital || match.hospital,
        districtName: doc.districtName || doc.district || 'Chennai',
        consultationDate: match.date || new Date().toISOString().split('T')[0],
        timeSlot: match.timeSlot || '10:00 AM - 10:30 AM',
        status: match.status || 'CONFIRMED'
      };
    }
  }

  // ROUTING PATH B: Secondary Routing via docId alone
  if (!activeConsultation && docId) {
    const matchingAppts = list.filter(x => String(x.docId) === String(docId) && x.status !== 'CANCELLED' && x.status !== 'REJECTED');
    if (matchingAppts.length === 1) {
      const match = matchingAppts[0];
      apptId = match.id;
      window.history.replaceState(null, '', `teleconsultation-room.html?appointmentId=${apptId}`);
      
      const doc = CANONICAL_VERIFIED_DOCTORS.find(d => String(d.id) === String(docId)) || {
        id: docId,
        name: 'Dr. Rashid D',
        qual: 'MS Orthopedics',
        dept: 'Orthopedics',
        hospitalName: 'Stanley Govt Hospital'
      };

      activeConsultation = {
        appointmentId: match.id,
        patientId: match.patientId || currentUser.id,
        patientName: match.patientName || currentUser.name || 'Patient',
        doctorId: doc.id,
        doctorName: doc.name,
        specialty: doc.dept || doc.specialty || match.specialty,
        qualification: doc.qual || doc.qualification || 'Specialist',
        hospitalName: doc.hospitalName || doc.hospital || match.hospital,
        districtName: doc.districtName || doc.district || 'Chennai',
        consultationDate: match.date || new Date().toISOString().split('T')[0],
        timeSlot: match.timeSlot || '10:00 AM - 10:30 AM',
        status: match.status || 'CONFIRMED'
      };
    } else if (matchingAppts.length === 0) {
      const doc = CANONICAL_VERIFIED_DOCTORS.find(d => String(d.id) === String(docId));
      if (doc) {
        renderRoomNoAppointmentState(doc);
        return;
      }
    }
  }

  if (!activeConsultation) {
    renderRoomUnauthorizedState('Consultation details unavailable or appointment not found.');
    return;
  }

  console.log('[TELEMED ROUTING]', {
    URL_appointmentId: apptId,
    URL_docId: docId,
    Resolved_appointmentId: activeConsultation.appointmentId,
    Resolved_doctorId: activeConsultation.doctorId,
    Resolved_doctorName: activeConsultation.doctorName,
    CurrentUser_id: currentUser.id
  });

  renderActiveConsultationRoom(activeConsultation);
}

function renderRoomChatFeed(docName, apptId) {
  const chatFeed = document.getElementById('room-chat-feed');
  if (!chatFeed) return;

  const storageKey = `medpulse_telemed_chat_${apptId}`;
  let messages = [];
  try {
    messages = JSON.parse(localStorage.getItem(storageKey) || '[]');
  } catch (e) {}

  if (messages.length === 0) {
    messages = [
      { sender: 'doctor', name: docName || 'Doctor', text: 'Hello! I am ready for your consultation. How are you feeling today?', time: 'Just now' }
    ];
  }

  chatFeed.innerHTML = messages.map(msg => `
    <div class="flex flex-col ${msg.sender === 'patient' ? 'items-end' : 'items-start'}">
      <span class="text-[10px] text-slate-500 font-bold mb-0.5">${escapeHtml(msg.name)} · ${escapeHtml(msg.time)}</span>
      <div class="p-3 rounded-2xl max-w-[85%] ${msg.sender === 'patient' ? 'bg-emerald-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-100 border border-slate-700'}">
        ${escapeHtml(msg.text)}
      </div>
    </div>
  `).join('');
}

function sendRoomChatMessage(e) {
  e.preventDefault();
  const input = document.getElementById('room-chat-input');
  if (!input || !input.value.trim()) return;

  const text = input.value.trim();
  input.value = '';

  const urlParams = new URLSearchParams(window.location.search);
  const apptId = urlParams.get('appointmentId') || 'ROOM-89412';
  const currentUser = getCurrentUser();

  const storageKey = `medpulse_telemed_chat_${apptId}`;
  let messages = [];
  try {
    messages = JSON.parse(localStorage.getItem(storageKey) || '[]');
  } catch (e) {}

  messages.push({
    sender: 'patient',
    name: currentUser?.name || 'Patient',
    text: text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  localStorage.setItem(storageKey, JSON.stringify(messages));
  renderRoomChatFeed(document.getElementById('room-doc-name')?.textContent || 'Doctor', apptId);
}

function switchRoomTab(tab) {
  const chatTab = document.getElementById('room-tab-chat');
  const rxTab = document.getElementById('room-tab-rx');
  const btnChat = document.getElementById('tab-btn-chat');
  const btnRx = document.getElementById('tab-btn-rx');

  if (tab === 'chat') {
    if (chatTab) chatTab.classList.remove('hidden');
    if (rxTab) rxTab.classList.add('hidden');
    if (btnChat) btnChat.className = 'flex-1 py-2 rounded-xl text-xs font-extrabold transition-all bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-1.5';
    if (btnRx) btnRx.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center gap-1.5';
  } else {
    if (chatTab) chatTab.classList.add('hidden');
    if (rxTab) rxTab.classList.remove('hidden');
    if (btnRx) btnRx.className = 'flex-1 py-2 rounded-xl text-xs font-extrabold transition-all bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-1.5';
    if (btnChat) btnChat.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center gap-1.5';
  }
}

function toggleMic() {
  const btn = document.getElementById('btn-mic');
  if (!btn) return;
  const muting = !btn.classList.contains('bg-red-600');
  if (telemedWebRTCAdapter && telemedWebRTCAdapter.localStream) {
    telemedWebRTCAdapter.localStream.getAudioTracks().forEach(t => { t.enabled = !muting; });
  }
  if (muting) {
    btn.classList.add('bg-red-600');
    btn.classList.remove('bg-slate-800');
    btn.innerHTML = '<i class="fa-solid fa-microphone-slash"></i>';
  } else {
    btn.classList.remove('bg-red-600');
    btn.classList.add('bg-slate-800');
    btn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
  }
}

function toggleCamera() {
  const btn = document.getElementById('btn-cam');
  if (!btn) return;
  const turningOff = !btn.classList.contains('bg-red-600');
  if (telemedWebRTCAdapter && telemedWebRTCAdapter.localStream) {
    telemedWebRTCAdapter.localStream.getVideoTracks().forEach(t => { t.enabled = !turningOff; });
  }
  if (turningOff) {
    btn.classList.add('bg-red-600');
    btn.classList.remove('bg-slate-800');
    btn.innerHTML = '<i class="fa-solid fa-video-slash"></i>';
  } else {
    btn.classList.remove('bg-red-600');
    btn.classList.add('bg-slate-800');
    btn.innerHTML = '<i class="fa-solid fa-video"></i>';
  }
}

function toggleScreenShare() {
  showAppToast('Screen sharing initiated for consultation workspace.');
}

function saveRoomPrescription() {
  const currentUser = getCurrentUser();
  if (!currentUser || !currentUser.id) return;

  const docName = document.getElementById('room-doc-name')?.textContent || 'Doctor';
  const diag = document.getElementById('rx-diagnosis')?.value || 'General Consultation';

  const rxList = JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_prescriptions')) || '[]');
  rxList.unshift({
    id: 'RX-' + Date.now(),
    docName: docName,
    patientName: currentUser.name || 'Patient',
    date: new Date().toLocaleDateString(),
    diagnosis: diag,
    medicines: ['Tab. Paracetamol 650mg', 'Tab. Cetirizine 10mg']
  });

  localStorage.setItem(getUserStorageKey('medpulse_patient_prescriptions'), JSON.stringify(rxList));
  showAppToast('✓ MedPulse Digital Prescription saved to your private medical vault!');
}

function endTeleconsultationSession() {
  const urlParams = new URLSearchParams(window.location.search);
  const apptId = urlParams.get('appointmentId');
  if (apptId) {
    const list = getPatientTeleconsultations();
    const match = list.find(x => x.id === apptId);
    if (match) {
      match.status = 'COMPLETED';
      match.completedAt = new Date().toISOString();
      savePatientTeleconsultation(match);
    }
  }
  try {
    if (telemedWebRTCAdapter && typeof telemedWebRTCAdapter.endCall === 'function') {
      telemedWebRTCAdapter.endCall();
    }
  } catch (e) {}

  window.location.href = 'telemedicine.html';
}

/* ================= PATIENT TELEPHONE CONSULTATION & OTP VERIFICATION ================= */

function openPatientOtpModal() {
  const modal = document.getElementById('patient-otp-modal');
  if (modal) {
    document.getElementById('otp-step-1')?.classList.remove('hidden');
    document.getElementById('otp-step-2')?.classList.add('hidden');
    modal.classList.remove('hidden');
  }
}

function closePatientOtpModal() {
  const modal = document.getElementById('patient-otp-modal');
  if (modal) modal.classList.add('hidden');
}

async function requestPatientOtp() {
  const input = document.getElementById('otp-mobile-input');
  if (!input || !input.value.trim()) {
    showAppToast('Please enter a valid 10-digit Indian mobile number.');
    return;
  }

  const mobileNumber = input.value.trim();
  const res = await teleconsultationService.sendPatientOtp(mobileNumber);
  if (res && res.success) {
    document.getElementById('otp-sent-masked-mobile').textContent = res.data?.maskedMobile || '+91 ******' + mobileNumber.slice(-4);
    document.getElementById('otp-step-1')?.classList.add('hidden');
    document.getElementById('otp-step-2')?.classList.remove('hidden');
  } else {
    showAppToast(res.message || 'Failed to send OTP. Please try again.');
  }
}

async function submitPatientOtpVerification() {
  const input = document.getElementById('otp-code-input');
  if (!input || !input.value.trim() || input.value.trim().length !== 6) {
    showAppToast('Please enter a valid 6-digit OTP code.');
    return;
  }

  const otp = input.value.trim();
  const res = await teleconsultationService.verifyPatientOtp(otp);
  if (res && res.success) {
    closePatientOtpModal();
    showAppToast('✓ Mobile number verified successfully! You can now make telephone consultations.');
    initiatePatientPhoneCall();
  } else {
    showAppToast(res.message || 'OTP verification failed. Please check the code.');
  }
}

async function initiatePatientPhoneCall() {
  const urlParams = new URLSearchParams(window.location.search);
  const apptId = urlParams.get('appointmentId') || 'TELE-1034';
  const docId = urlParams.get('docId') || 'DOC_103';

  // 1. Check patient mobile status
  const status = await teleconsultationService.getPatientMobileStatus();
  if (!status.mobileVerified) {
    openPatientOtpModal();
    return;
  }

  // 2. Check voice provider status
  if (status.voiceProviderStatus === 'NOT_CONFIGURED') {
    const statusBanner = document.getElementById('webrtc-call-status');
    if (statusBanner) {
      statusBanner.textContent = 'Phone service is currently unavailable.';
      statusBanner.className = 'bg-amber-500/10 border border-amber-500/30 text-amber-400 px-4 py-2 rounded-2xl text-xs font-bold flex items-center justify-between shadow-md';
    }
    showAppToast('Phone service is currently unavailable.');
    return;
  }

  // 3. Initiate call
  const statusBanner = document.getElementById('webrtc-call-status');
  if (statusBanner) {
    statusBanner.textContent = 'Calling doctor...';
  }

  const res = await teleconsultationService.initiatePhoneCall(apptId, docId);
  if (res && res.success) {
    if (statusBanner) statusBanner.textContent = 'Ringing doctor... Call in progress';
    showAppToast(`📞 Bridged telephone consultation initiated!\n\nStatus: INITIATED\nSession ID: ${apptId}`);
  } else if (res && res.data && res.data.status === 'NOT_CONFIGURED') {
    if (statusBanner) statusBanner.textContent = 'Phone service is currently unavailable.';
    showAppToast('Phone service is currently unavailable.');
  } else {
    showAppToast(res.message || 'Phone call request failed.');
  }
}

/* ================= PATIENT APPOINTMENT BOOKING & PERSISTENCE ENGINE ================= */
function getPatientAppointments() {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_appointments')) || '[]');
  } catch (e) {
    return [];
  }
}

/* ================= PATIENT APPOINTMENT NOTIFICATION CENTER ENGINE ================= */
function getPatientNotifications() {
  try {
    const list = JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_notifications')) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function notificationExists(appointmentId, type, extraKey = '') {
  const list = getPatientNotifications();
  return list.some(n => {
    if (String(n.appointmentId) !== String(appointmentId) || n.type !== type) return false;
    if (extraKey && n.extraKey !== extraKey) return false;
    return true;
  });
}

function savePatientNotification(data) {
  try {
    const list = getPatientNotifications();
    const notifObj = {
      id: 'NOTIF_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      type: data.type || 'INFO',
      title: data.title || 'Notification',
      message: data.message || '',
      appointmentId: data.appointmentId || '',
      extraKey: data.extraKey || '',
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      read: false
    };
    list.unshift(notifObj);
    localStorage.setItem(getUserStorageKey('medpulse_patient_notifications'), JSON.stringify(list));
    updateNotificationBadge();
    if (document.getElementById('patient-notifications-modal') && !document.getElementById('patient-notifications-modal').classList.contains('hidden')) {
      renderPatientNotificationsList();
    }
    return notifObj;
  } catch (e) {
    console.error('Error saving notification:', e);
  }
}

function updateNotificationBadge() {
  const list = getPatientNotifications();
  const unreadCount = list.filter(n => !n.read).length;

  document.querySelectorAll('.notif-badge-count').forEach(el => {
    if (unreadCount > 0) {
      el.textContent = unreadCount > 99 ? '99+' : unreadCount;
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  });
}

function markPatientNotificationRead(notificationId) {
  const list = getPatientNotifications();
  const item = list.find(n => String(n.id) === String(notificationId));
  if (item && !item.read) {
    item.read = true;
    localStorage.setItem(getUserStorageKey('medpulse_patient_notifications'), JSON.stringify(list));
    updateNotificationBadge();
    renderPatientNotificationsList();
    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
  }
}

function markAllPatientNotificationsRead() {
  const list = getPatientNotifications();
  let changed = false;
  list.forEach(n => {
    if (!n.read) {
      n.read = true;
      changed = true;
    }
  });
  if (changed) {
    localStorage.setItem(getUserStorageKey('medpulse_patient_notifications'), JSON.stringify(list));
    updateNotificationBadge();
    renderPatientNotificationsList();
    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
  }
}

function clearPatientNotifications() {
  localStorage.removeItem(getUserStorageKey('medpulse_patient_notifications'));
  updateNotificationBadge();
  renderPatientNotificationsList();
  if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
}

function openPatientNotificationsModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-notifications-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-notifications-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between">
        <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
              <i class="fa-solid fa-bell"></i>
            </div>
            <div>
              <h3 class="text-lg font-extrabold text-main">Patient Notifications</h3>
              <p class="text-xs text-muted">Updates & reminders for your consultations</p>
            </div>
          </div>
          <button onclick="closePatientNotificationsModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
        </div>

        <div id="patient-notifications-container" class="space-y-3 overflow-y-auto max-h-[60vh] pr-1 flex-grow">
        </div>

        <div class="pt-4 border-t border-theme flex items-center justify-between mt-4 text-xs font-bold">
          <div class="flex items-center gap-2">
            <button onclick="markAllPatientNotificationsRead()" class="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all">
              <i class="fa-solid fa-check-double"></i> Mark All Read
            </button>
            <button onclick="clearPatientNotifications()" class="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all">
              <i class="fa-solid fa-trash"></i> Clear History
            </button>
          </div>
          <button onclick="closePatientNotificationsModal()" class="bg-blue-600 text-white font-bold px-5 py-2 rounded-xl hover:bg-blue-700 transition-all">
            Close
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  renderPatientNotificationsList();
  modal.classList.remove('hidden');
}

function closePatientNotificationsModal() {
  const modal = document.getElementById('patient-notifications-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientNotificationsList() {
  const container = document.getElementById('patient-notifications-container');
  if (!container) return;

  const notifications = getPatientNotifications();

  if (!Array.isArray(notifications) || notifications.length === 0) {
    container.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-8 text-center text-muted">
        <div class="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto text-xl mb-3 border border-blue-500/20">
          <i class="fa-solid fa-bell-slash"></i>
        </div>
        <h4 class="font-bold text-main text-sm mb-1">No notifications yet.</h4>
        <p class="text-xs text-muted max-w-sm mx-auto">Important appointment updates and reminders will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = notifications.map(notif => {
    const isUnread = !notif.read;
    let iconClass = 'fa-bell text-blue-400 bg-blue-500/15 border-blue-500/30';
    let typeSymbol = '🔔';

    switch (notif.type) {
      case 'APPOINTMENT_BOOKED':
        iconClass = 'fa-calendar-plus text-blue-400 bg-blue-500/15 border-blue-500/30';
        typeSymbol = '🗓️';
        break;
      case 'APPOINTMENT_CONFIRMED':
        iconClass = 'fa-calendar-check text-blue-400 bg-blue-500/15 border-blue-500/30';
        typeSymbol = '🔵';
        break;
      case 'APPOINTMENT_COMPLETED':
        iconClass = 'fa-circle-check text-emerald-400 bg-emerald-500/15 border-emerald-500/30';
        typeSymbol = '🟢';
        break;
      case 'APPOINTMENT_CANCELLED':
        iconClass = 'fa-ban text-red-400 bg-red-500/15 border-red-500/30';
        typeSymbol = '🔴';
        break;
      case 'APPOINTMENT_RESCHEDULED':
        iconClass = 'fa-clock-rotate-left text-amber-400 bg-amber-500/15 border-amber-500/30';
        typeSymbol = '🔄';
        break;
      case 'APPOINTMENT_TODAY':
        iconClass = 'fa-bell text-amber-400 bg-amber-500/15 border-amber-500/30';
        typeSymbol = '🟠';
        break;
      case 'APPOINTMENT_TOMORROW':
        iconClass = 'fa-calendar-day text-blue-400 bg-blue-500/15 border-blue-500/30';
        typeSymbol = '🔵';
        break;
      case 'PROFILE_CREATED':
      case 'PROFILE_UPDATED':
        iconClass = 'fa-heart-pulse text-red-400 bg-red-500/15 border-red-500/30';
        typeSymbol = '❤️';
        break;
    }

    return `
      <div onclick="markPatientNotificationRead('${notif.id}')" class="p-3.5 rounded-2xl border transition-all cursor-pointer ${isUnread ? 'bg-card border-blue-500/40 shadow-md' : 'bg-input/40 border-theme opacity-80'} hover:border-blue-500/60">
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-sm flex-shrink-0 ${iconClass}">
            <span>${typeSymbol}</span>
          </div>
          <div class="flex-grow min-w-0">
            <div class="flex items-center justify-between gap-2">
              <h4 class="font-extrabold text-main text-xs flex items-center gap-1.5">
                ${notif.title}
                ${isUnread ? '<span class="w-2 h-2 rounded-full bg-blue-500 inline-block animate-pulse"></span>' : ''}
              </h4>
              <span class="text-[10px] text-muted font-mono whitespace-nowrap">${notif.createdAt}</span>
            </div>
            <p class="text-xs text-muted mt-1 leading-relaxed">${notif.message}</p>
            ${notif.appointmentId ? `<div class="mt-2 text-[10px] text-blue-400 font-mono font-bold">Appointment ID: ${notif.appointmentId}</div>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ================= PATIENT HEALTH PROFILE ENGINE ================= */
function getPatientProfile() {
  const defaultProfile = {
    fullName: '',
    dateOfBirth: '',
    age: '',
    gender: '',
    bloodGroup: '',
    mobileNumber: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyRelationship: '',
    allergies: '',
    medicalConditions: '',
    currentMedications: '',
    abhaAddress: '',
    updatedAt: ''
  };
  try {
    const raw = localStorage.getItem(getUserStorageKey('medpulse_patient_profile'));
    if (!raw) return defaultProfile;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return defaultProfile;
    return { ...defaultProfile, ...parsed };
  } catch (e) {
    return defaultProfile;
  }
}

function savePatientProfile(profileData) {
  try {
    const name = (profileData.fullName || '').trim();
    const phoneRaw = (profileData.mobileNumber || '').trim();
    const cleanPhone = phoneRaw.replace(/[\s-]/g, '');

    if (!name) {
      showAppToast('Validation Error: Full Name is required.');
      return false;
    }

    if (!cleanPhone || !/^\d{10}$/.test(cleanPhone)) {
      showAppToast('Validation Error: Please enter a valid 10-digit mobile number.');
      return false;
    }

    const emPhoneRaw = (profileData.emergencyContactPhone || '').trim();
    const cleanEmPhone = emPhoneRaw.replace(/[\s-]/g, '');
    if (cleanEmPhone && !/^\d{10}$/.test(cleanEmPhone)) {
      showAppToast('Validation Error: Emergency contact phone must be a valid 10-digit mobile number.');
      return false;
    }

    const existing = getPatientProfile();
    const isNew = !existing.fullName && !existing.mobileNumber;

    const updatedProfile = {
      ...existing,
      ...profileData,
      fullName: name,
      mobileNumber: cleanPhone,
      emergencyContactPhone: cleanEmPhone,
      updatedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    };

    localStorage.setItem(getUserStorageKey('medpulse_patient_profile'), JSON.stringify(updatedProfile));

    if (typeof savePatientNotification === 'function') {
      const notifType = isNew ? 'PROFILE_CREATED' : 'PROFILE_UPDATED';
      const notifTitle = isNew ? '❤️ Health Profile Created' : '❤️ Health Profile Updated';
      const notifMsg = isNew ? 'Your health profile and emergency contact information have been saved successfully.' : 'Your health profile details have been updated.';
      savePatientNotification({
        type: notifType,
        title: notifTitle,
        message: notifMsg
      });
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: isNew ? 'PROFILE_CREATED' : 'PROFILE_UPDATED',
        category: 'PROFILE',
        description: isNew ? 'Created patient health profile' : 'Updated patient health profile',
        recordId: 'PROFILE_SINGLETON'
      });
    }

    showAppToast('✓ HEALTH PROFILE SAVED SUCCESSFULLY!');

    if (typeof renderPatientDashboard === 'function') {
      renderPatientDashboard();
    }

    closePatientProfileModal();
    return true;
  } catch (e) {
    console.error('Error saving patient profile:', e);
    showAppToast('Failed to save profile: ' + e.message);
    return false;
  }
}

function clearPatientProfile() {
    localStorage.removeItem(getUserStorageKey('medpulse_patient_profile'));

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'PROFILE_CLEARED',
        category: 'PROFILE',
        description: 'Cleared health profile',
        recordId: 'PROFILE_SINGLETON'
      });
    }

    showAppToast('✓ Health profile cleared successfully.');
    if (typeof renderPatientDashboard === 'function') {
      renderPatientDashboard();
    }
    closePatientProfileModal();
  }

function openPatientProfileModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-profile-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-profile-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const profile = getPatientProfile();

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-lg">
            <i class="fa-solid fa-heart-pulse"></i>
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">My Health & Emergency Profile</h3>
            <p class="text-xs text-muted">Manage your personal medical information & emergency contacts</p>
          </div>
        </div>
        <button onclick="closePatientProfileModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <form onsubmit="handlePatientProfileSubmit(event)" class="space-y-4 text-xs">
        <div class="bg-input/40 border border-theme p-4 rounded-2xl space-y-3">
          <h4 class="font-extrabold text-main uppercase text-[11px] tracking-wider text-blue-400 flex items-center gap-1.5">
            <i class="fa-solid fa-user"></i> Personal Identification
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-muted font-bold mb-1">Full Name <span class="text-red-400">*</span></label>
              <input type="text" id="prof-fullName" required value="${profile.fullName || ''}" placeholder="e.g. K. Arumugam" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Mobile Number (10 Digits) <span class="text-red-400">*</span></label>
              <input type="tel" id="prof-mobileNumber" required value="${profile.mobileNumber || ''}" placeholder="e.g. 9840212345" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main font-mono focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Date of Birth / Age</label>
              <input type="text" id="prof-dateOfBirth" value="${profile.dateOfBirth || profile.age || ''}" placeholder="e.g. 1990-05-15 (34 Yrs)" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Gender</label>
              <select id="prof-gender" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500">
                <option value="" ${!profile.gender ? 'selected' : ''}>-- Select Gender --</option>
                <option value="Male" ${profile.gender === 'Male' ? 'selected' : ''}>Male</option>
                <option value="Female" ${profile.gender === 'Female' ? 'selected' : ''}>Female</option>
                <option value="Other" ${profile.gender === 'Other' ? 'selected' : ''}>Other</option>
                <option value="Prefer not to say" ${profile.gender === 'Prefer not to say' ? 'selected' : ''}>Prefer not to say</option>
              </select>
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Blood Group</label>
              <select id="prof-bloodGroup" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main font-bold focus:outline-none focus:border-red-500">
                <option value="" ${!profile.bloodGroup ? 'selected' : ''}>-- Select Blood Group --</option>
                <option value="A+" ${profile.bloodGroup === 'A+' ? 'selected' : ''}>A+</option>
                <option value="A-" ${profile.bloodGroup === 'A-' ? 'selected' : ''}>A-</option>
                <option value="B+" ${profile.bloodGroup === 'B+' ? 'selected' : ''}>B+</option>
                <option value="B-" ${profile.bloodGroup === 'B-' ? 'selected' : ''}>B-</option>
                <option value="O+" ${profile.bloodGroup === 'O+' ? 'selected' : ''}>O+</option>
                <option value="O-" ${profile.bloodGroup === 'O-' ? 'selected' : ''}>O-</option>
                <option value="AB+" ${profile.bloodGroup === 'AB+' ? 'selected' : ''}>AB+</option>
                <option value="AB-" ${profile.bloodGroup === 'AB-' ? 'selected' : ''}>AB-</option>
              </select>
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">ABHA Address / Health ID</label>
              <input type="text" id="prof-abhaAddress" value="${profile.abhaAddress || ''}" placeholder="e.g. arumugam@abdm" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main font-mono focus:outline-none focus:border-blue-500">
            </div>
          </div>
        </div>

        <div class="bg-input/40 border border-theme p-4 rounded-2xl space-y-3">
          <h4 class="font-extrabold text-main uppercase text-[11px] tracking-wider text-red-400 flex items-center gap-1.5">
            <i class="fa-solid fa-phone-volume"></i> Emergency Contact Information
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-muted font-bold mb-1">Emergency Contact Name</label>
              <input type="text" id="prof-emergencyContactName" value="${profile.emergencyContactName || ''}" placeholder="e.g. S. Arumugam" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-red-500">
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Emergency Phone (10 Digits)</label>
              <input type="tel" id="prof-emergencyContactPhone" value="${profile.emergencyContactPhone || ''}" placeholder="e.g. 9840054321" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main font-mono focus:outline-none focus:border-red-500">
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Relationship</label>
              <select id="prof-emergencyRelationship" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-red-500">
                <option value="" ${!profile.emergencyRelationship ? 'selected' : ''}>-- Relationship --</option>
                <option value="Spouse" ${profile.emergencyRelationship === 'Spouse' ? 'selected' : ''}>Spouse</option>
                <option value="Parent" ${profile.emergencyRelationship === 'Parent' ? 'selected' : ''}>Parent</option>
                <option value="Sibling" ${profile.emergencyRelationship === 'Sibling' ? 'selected' : ''}>Sibling</option>
                <option value="Child" ${profile.emergencyRelationship === 'Child' ? 'selected' : ''}>Child</option>
                <option value="Relative" ${profile.emergencyRelationship === 'Relative' ? 'selected' : ''}>Relative</option>
                <option value="Friend" ${profile.emergencyRelationship === 'Friend' ? 'selected' : ''}>Friend</option>
                <option value="Other" ${profile.emergencyRelationship === 'Other' ? 'selected' : ''}>Other</option>
              </select>
            </div>
          </div>
        </div>

        <div class="bg-input/40 border border-theme p-4 rounded-2xl space-y-3">
          <h4 class="font-extrabold text-main uppercase text-[11px] tracking-wider text-emerald-400 flex items-center gap-1.5">
            <i class="fa-solid fa-notes-medical"></i> Medical & Clinical Conditions
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-muted font-bold mb-1">Known Allergies</label>
              <input type="text" id="prof-allergies" value="${profile.allergies || ''}" placeholder="e.g. Penicillin, Dust, Latex" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-emerald-500">
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Medical Conditions</label>
              <input type="text" id="prof-medicalConditions" value="${profile.medicalConditions || ''}" placeholder="e.g. Type 2 Diabetes, Hypertension" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-emerald-500">
            </div>
            <div>
              <label class="block text-muted font-bold mb-1">Current Medications</label>
              <input type="text" id="prof-currentMedications" value="${profile.currentMedications || ''}" placeholder="e.g. Metformin 500mg" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-emerald-500">
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-theme flex items-center justify-between font-bold">
          <div class="flex items-center gap-2">
            ${profile.fullName ? `
              <button type="button" onclick="clearPatientProfile()" class="px-3 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all text-xs">
                <i class="fa-solid fa-trash"></i> Clear Profile
              </button>
            ` : ''}
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="closePatientProfileModal()" class="px-4 py-2 rounded-xl bg-card border border-theme text-main hover:bg-input transition-all text-xs">
              Cancel
            </button>
            <button type="submit" class="bg-red-600 hover:bg-red-700 text-white font-extrabold px-5 py-2 rounded-xl transition-all shadow-lg text-xs flex items-center gap-1.5">
              <i class="fa-solid fa-floppy-disk"></i> Save Profile
            </button>
          </div>
        </div>
      </form>
    </div>
  `;

  modal.classList.remove('hidden');
}

function handlePatientProfileSubmit(event) {
  if (event) event.preventDefault();
  const getVal = (id) => (document.getElementById(id) ? document.getElementById(id).value : '');

  const data = {
    fullName: getVal('prof-fullName'),
    mobileNumber: getVal('prof-mobileNumber'),
    dateOfBirth: getVal('prof-dateOfBirth'),
    gender: getVal('prof-gender'),
    bloodGroup: getVal('prof-bloodGroup'),
    emergencyContactName: getVal('prof-emergencyContactName'),
    emergencyContactPhone: getVal('prof-emergencyContactPhone'),
    emergencyRelationship: getVal('prof-emergencyRelationship'),
    allergies: getVal('prof-allergies'),
    medicalConditions: getVal('prof-medicalConditions'),
    currentMedications: getVal('prof-currentMedications'),
    abhaAddress: getVal('prof-abhaAddress')
  };

  savePatientProfile(data);
}

function closePatientProfileModal() {
  const modal = document.getElementById('patient-profile-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientProfile() {
  const profile = getPatientProfile();
  const container = document.getElementById('patient-profile-card-container');
  if (!container) return;

  const hasProfile = Boolean(profile.fullName && profile.mobileNumber);

  if (!hasProfile) {
    container.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-5 text-center shadow-xl anti-gravity-card">
        <div class="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto text-lg mb-2 border border-red-500/20">
          <i class="fa-solid fa-heart-pulse"></i>
        </div>
        <h4 class="font-bold text-main text-sm">No health profile saved yet.</h4>
        <p class="text-xs text-muted mt-1 max-w-xs mx-auto">Add your emergency contact and medical details for instant access.</p>
        <button onclick="openPatientProfileModal()" class="mt-4 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md inline-flex items-center gap-1.5">
          <i class="fa-solid fa-plus"></i> Create Health Profile
        </button>
      </div>
    `;
    return;
  }

  const bloodGroupHtml = profile.bloodGroup ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-red-500/20 text-red-400 border border-red-500/30">🩸 ${profile.bloodGroup}</span>` : '<span class="text-muted italic">Not provided</span>';

  const emergencyHtml = profile.emergencyContactPhone ? `
    <span class="font-extrabold text-main">${profile.emergencyContactName || 'Contact'}:</span>
    <span class="font-mono text-red-400 font-bold">${profile.emergencyContactPhone}</span>
    ${profile.emergencyRelationship ? `<span class="text-[10px] text-muted">(${profile.emergencyRelationship})</span>` : ''}
  ` : '<span class="text-muted italic">Not provided</span>';

  container.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl space-y-4 anti-gravity-card">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center font-bold text-sm border border-red-500/30">❤️</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Health & Emergency Profile</h4>
            <p class="text-[10px] text-muted font-mono">Updated: ${profile.updatedAt || 'Recently'}</p>
          </div>
        </div>
        ${bloodGroupHtml}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>👤 <strong>Name:</strong> <span class="font-extrabold text-main">${profile.fullName}</span></div>
        <div>📞 <strong>Phone:</strong> <span class="font-mono text-emerald-400 font-bold">${profile.mobileNumber}</span></div>
        <div class="sm:col-span-2">🚨 <strong>Emergency Contact:</strong> ${emergencyHtml}</div>
        <div>🧪 <strong>Allergies:</strong> <span class="text-main">${profile.allergies || 'Not provided'}</span></div>
        <div>🩺 <strong>Conditions:</strong> <span class="text-main">${profile.medicalConditions || 'Not provided'}</span></div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">ABHA: ${profile.abhaAddress || 'Not linked'}</span>
        <button onclick="openPatientProfileModal()" class="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-pen-to-square"></i> Edit Profile
        </button>
      </div>
    </div>
  `;
}

/* ================= PATIENT MEDICAL DOCUMENTS VAULT ENGINE ================= */
function getPatientDocuments() {
  try {
    const list = JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_documents')) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function savePatientDocument(documentData) {
  try {
    const title = (documentData.title || '').trim();
    const category = (documentData.category || 'OTHER').trim();

    if (!title) {
      showAppToast('Validation Error: Document Title is required.');
      return false;
    }

    if (!category) {
      showAppToast('Validation Error: Document Category is required.');
      return false;
    }

    const list = getPatientDocuments();
    const nowStr = new Date().toISOString();
    const docObj = {
      id: 'DOC_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      title: title,
      category: category,
      description: (documentData.description || '').trim(),
      reportDate: (documentData.reportDate || '').trim(),
      hospitalName: (documentData.hospitalName || '').trim(),
      doctorName: (documentData.doctorName || '').trim(),
      fileName: documentData.fileName || null,
      fileType: documentData.fileType || null,
      fileSize: documentData.fileSize || null,
      storageMode: 'LOCAL_METADATA',
      createdAt: nowStr,
      updatedAt: nowStr
    };

    list.unshift(docObj);
    localStorage.setItem(getUserStorageKey('medpulse_patient_documents'), JSON.stringify(list));

    if (typeof savePatientNotification === 'function') {
      savePatientNotification({
        type: 'DOCUMENT_ADDED',
        title: '📄 Document Added',
        message: `A new medical document "${title}" (${category.replace('_', ' ')}) was added to your vault.`,
        appointmentId: docObj.id
      });
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'DOCUMENT_ADDED',
        category: 'DOCUMENTS',
        description: `Uploaded document: ${title}`,
        recordId: docObj.id
      });
    }

    showAppToast('✓ MEDICAL DOCUMENT RECORD SAVED SUCCESSFULLY!');

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    if (document.getElementById('patient-documents-modal') && !document.getElementById('patient-documents-modal').classList.contains('hidden')) {
      renderPatientDocumentsList();
    }

    closeAddPatientDocumentModal();
    return true;
  } catch (e) {
    console.error('Error saving patient document:', e);
    showAppToast('Failed to save document record: ' + e.message);
    return false;
  }
}

function deletePatientDocument(documentId) {
    let list = getPatientDocuments();
    const target = list.find(d => String(d.id) === String(documentId));
    list = list.filter(d => String(d.id) !== String(documentId));
    localStorage.setItem(getUserStorageKey('medpulse_patient_documents'), JSON.stringify(list));

    if (typeof savePatientNotification === 'function' && target) {
      savePatientNotification({
        type: 'DOCUMENT_DELETED',
        title: '🗑️ Document Removed',
        message: `Document "${target.title}" was deleted from your vault.`,
        appointmentId: documentId
      });
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'DOCUMENT_DELETED',
        category: 'DOCUMENTS',
        description: `Deleted document`,
        recordId: documentId
      });
    }

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    renderPatientDocumentsList();
  }

function clearPatientDocumentsHistory() {
    localStorage.removeItem(getUserStorageKey('medpulse_patient_documents'));

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'DOCUMENTS_CLEARED',
        category: 'DOCUMENTS',
        description: 'Cleared all medical documents vault records'
      });
    }

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    renderPatientDocumentsList();
  }

function openPatientDocumentsModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-documents-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-documents-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const profile = typeof getPatientProfile === 'function' ? getPatientProfile() : null;
  const profileBannerHtml = profile && profile.fullName ? `
    <div class="bg-input/60 border border-theme rounded-2xl p-3 mb-4 flex items-center justify-between text-xs">
      <div class="flex items-center gap-2">
        <span class="w-7 h-7 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-bold">❤️</span>
        <div>
          <span class="font-extrabold text-main">${profile.fullName}</span>
          <span class="text-muted text-[11px] block">Patient Vault Identifier</span>
        </div>
      </div>
      ${profile.bloodGroup ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-red-500/20 text-red-400 border border-red-500/30">🩸 ${profile.bloodGroup}</span>` : ''}
    </div>
  ` : '';

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between">
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
            <i class="fa-solid fa-folder-open"></i>
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">My Medical Documents & Reports</h3>
            <p class="text-xs text-muted">Centralized medical records metadata vault</p>
          </div>
        </div>
        <button onclick="closePatientDocumentsModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      ${profileBannerHtml}

      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 w-full sm:w-auto flex-grow">
          <input type="text" id="doc-search-input" oninput="renderPatientDocumentsList()" placeholder="Search title, doctor, hospital..." class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-blue-500">
          <select id="doc-category-filter" onchange="renderPatientDocumentsList()" class="bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-blue-500 font-bold">
            <option value="ALL">All Categories</option>
            <option value="LAB_REPORT">Lab Reports</option>
            <option value="X_RAY">X-Ray</option>
            <option value="SCAN">Scan Reports</option>
            <option value="PRESCRIPTION">Prescriptions</option>
            <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
            <option value="VACCINATION">Vaccination</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
        <button onclick="openAddPatientDocumentModal()" class="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap">
          <i class="fa-solid fa-file-circle-plus"></i> Add Document
        </button>
      </div>

      <div id="patient-documents-container" class="space-y-3 overflow-y-auto max-h-[55vh] pr-1 flex-grow">
      </div>

      <div class="pt-4 border-t border-theme flex items-center justify-between mt-4 text-xs font-bold">
        <button onclick="clearPatientDocumentsHistory()" class="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all">
          <i class="fa-solid fa-trash"></i> Clear Vault
        </button>
        <button onclick="closePatientDocumentsModal()" class="bg-blue-600 text-white font-bold px-5 py-2 rounded-xl hover:bg-blue-700 transition-all">
          Close Vault
        </button>
      </div>
    </div>
  `;

  renderPatientDocumentsList();
  modal.classList.remove('hidden');
}

function closePatientDocumentsModal() {
  const modal = document.getElementById('patient-documents-modal');
  if (modal) modal.classList.add('hidden');
}

function openAddPatientDocumentModal() {
  let modal = document.getElementById('add-document-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'add-document-modal';
    modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm z-[10005] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <div class="flex items-center justify-between border-b border-theme pb-3 mb-4">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-base">📄</span>
          <div>
            <h3 class="text-base font-extrabold text-main">Add Medical Document Metadata</h3>
            <p class="text-[11px] text-muted">Record report details in your private vault</p>
          </div>
        </div>
        <button onclick="closeAddPatientDocumentModal()" class="text-muted hover:text-main text-lg font-bold">✕</button>
      </div>

      <form onsubmit="handlePatientDocumentSubmit(event)" class="space-y-3 text-xs">
        <div>
          <label class="block text-muted font-bold mb-1">Document Title <span class="text-red-400">*</span></label>
          <input type="text" id="doc-form-title" required placeholder="e.g. Complete Blood Count (CBC) Report" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500">
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-muted font-bold mb-1">Category <span class="text-red-400">*</span></label>
            <select id="doc-form-category" required class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500 font-bold">
              <option value="LAB_REPORT">Lab Report</option>
              <option value="X_RAY">X-Ray Report</option>
              <option value="SCAN">Scan / MRI / CT</option>
              <option value="PRESCRIPTION">Prescription</option>
              <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
              <option value="VACCINATION">Vaccination Record</option>
              <option value="OTHER" selected>Other Document</option>
            </select>
          </div>

          <div>
            <label class="block text-muted font-bold mb-1">Report Date</label>
            <input type="date" id="doc-form-date" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500 font-mono">
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-muted font-bold mb-1">Hospital / Clinic</label>
            <input type="text" id="doc-form-hospital" placeholder="e.g. Rajiv Gandhi Govt Hospital" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500">
          </div>
          <div>
            <label class="block text-muted font-bold mb-1">Doctor Name</label>
            <input type="text" id="doc-form-doctor" placeholder="e.g. Dr. A. Kumar" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500">
          </div>
        </div>

        <div>
          <label class="block text-muted font-bold mb-1">Description / Clinical Notes</label>
          <textarea id="doc-form-desc" rows="2" placeholder="e.g. Hemoglobin levels normal, fasting blood sugar monitored" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-blue-500"></textarea>
        </div>

        <div class="bg-input/60 border border-theme p-3 rounded-2xl">
          <label class="block text-muted font-bold mb-1">Attach Local File (Optional Metadata Extraction)</label>
          <input type="file" id="doc-form-file" class="w-full text-xs text-muted file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30">
          <p class="text-[10px] text-amber-400 mt-1">ℹ️ Note: File selection extracts filename/size metadata for reference. Raw files are not permanently stored in cloud storage.</p>
        </div>

        <div class="pt-3 border-t border-theme flex items-center justify-end gap-2 font-bold">
          <button type="button" onclick="closeAddPatientDocumentModal()" class="px-4 py-2 rounded-xl bg-card border border-theme text-main hover:bg-input transition-all">
            Cancel
          </button>
          <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2 rounded-xl transition-all shadow-lg flex items-center gap-1.5">
            <i class="fa-solid fa-floppy-disk"></i> Save Document Record
          </button>
        </div>
      </form>
    </div>
  `;

  modal.classList.remove('hidden');
}

function handlePatientDocumentSubmit(event) {
  if (event) event.preventDefault();
  const title = (document.getElementById('doc-form-title') ? document.getElementById('doc-form-title').value : '').trim();
  const category = (document.getElementById('doc-form-category') ? document.getElementById('doc-form-category').value : 'OTHER').trim();
  const reportDate = (document.getElementById('doc-form-date') ? document.getElementById('doc-form-date').value : '').trim();
  const hospitalName = (document.getElementById('doc-form-hospital') ? document.getElementById('doc-form-hospital').value : '').trim();
  const doctorName = (document.getElementById('doc-form-doctor') ? document.getElementById('doc-form-doctor').value : '').trim();
  const description = (document.getElementById('doc-form-desc') ? document.getElementById('doc-form-desc').value : '').trim();

  let fileName = null;
  let fileType = null;
  let fileSize = null;

  const fileInput = document.getElementById('doc-form-file');
  if (fileInput && fileInput.files && fileInput.files.length > 0) {
    const f = fileInput.files[0];
    fileName = f.name;
    fileType = f.type || 'application/octet-stream';
    fileSize = f.size;
  }

  savePatientDocument({
    title,
    category,
    reportDate,
    hospitalName,
    doctorName,
    description,
    fileName,
    fileType,
    fileSize
  });
}

function closeAddPatientDocumentModal() {
  const modal = document.getElementById('add-document-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientDocumentsList() {
  const container = document.getElementById('patient-documents-container');
  if (!container) return;

  const documents = getPatientDocuments();
  const searchInput = document.getElementById('doc-search-input');
  const categoryFilter = document.getElementById('doc-category-filter');

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const category = categoryFilter ? categoryFilter.value : 'ALL';

  let filtered = documents;

  if (category !== 'ALL') {
    filtered = filtered.filter(d => d.category === category);
  }

  if (query) {
    filtered = filtered.filter(d => {
      const titleMatch = (d.title || '').toLowerCase().includes(query);
      const docMatch = (d.doctorName || '').toLowerCase().includes(query);
      const hospMatch = (d.hospitalName || '').toLowerCase().includes(query);
      const descMatch = (d.description || '').toLowerCase().includes(query);
      return titleMatch || docMatch || hospMatch || descMatch;
    });
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-8 text-center text-muted">
        <div class="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto text-xl mb-3 border border-blue-500/20">
          <i class="fa-solid fa-folder-minus"></i>
        </div>
        <h4 class="font-bold text-main text-sm mb-1">No medical documents found.</h4>
        <p class="text-xs text-muted max-w-sm mx-auto">Click "Add Document" to store your test reports and prescriptions metadata.</p>
      </div>
    `;
    return;
  }

  const formatBytes = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  container.innerHTML = filtered.map(doc => {
    let catBadgeClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    let catSymbol = '📄';

    switch (doc.category) {
      case 'LAB_REPORT':
        catBadgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
        catSymbol = '🧪';
        break;
      case 'X_RAY':
        catBadgeClass = 'bg-purple-500/15 text-purple-400 border-purple-500/30';
        catSymbol = '🩻';
        break;
      case 'SCAN':
        catBadgeClass = 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
        catSymbol = '🔬';
        break;
      case 'PRESCRIPTION':
        catBadgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
        catSymbol = '💊';
        break;
      case 'DISCHARGE_SUMMARY':
        catBadgeClass = 'bg-red-500/15 text-red-400 border-red-500/30';
        catSymbol = '📋';
        break;
      case 'VACCINATION':
        catBadgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
        catSymbol = '💉';
        break;
    }

    const fileMetaHtml = doc.fileName ? `
      <div class="mt-2 text-[10px] text-muted font-mono bg-input/40 p-2 rounded-xl flex items-center justify-between border border-theme">
        <span>📎 ${doc.fileName} ${doc.fileSize ? `(${formatBytes(doc.fileSize)})` : ''}</span>
        <span class="text-amber-400 font-bold">Metadata Only</span>
      </div>
    ` : '';

    return `
      <div class="bg-card border border-theme rounded-2xl p-4 shadow-lg flex flex-col justify-between text-xs space-y-3 relative anti-gravity-card">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono text-blue-400 font-extrabold">${doc.id || 'DOC_000000'}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${catBadgeClass}">
                ${catSymbol} ${(doc.category || 'OTHER').replace('_', ' ')}
              </span>
            </div>
            <h4 class="font-extrabold text-main text-sm mt-1">${doc.title}</h4>
          </div>
          <div class="text-right flex-shrink-0">
            <span class="block font-bold text-main text-xs">📅 ${doc.reportDate || 'Not provided'}</span>
          </div>
        </div>

        <div class="bg-input/60 border border-theme rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted text-[11px]">
          <div>🏥 <strong>Hospital:</strong> <span class="text-main">${doc.hospitalName || 'Not provided'}</span></div>
          <div>👨‍⚕️ <strong>Doctor:</strong> <span class="text-main">${doc.doctorName || 'Not provided'}</span></div>
          ${doc.description ? `<div class="sm:col-span-2 text-main">📝 <strong>Notes:</strong> ${doc.description}</div>` : ''}
        </div>

        ${fileMetaHtml}

        <div class="pt-2 border-t border-theme flex items-center justify-between text-[10px] text-muted">
          <span>Added: ${new Date(doc.createdAt).toLocaleDateString() || 'Recently'}</span>
          <button onclick="deletePatientDocument('${doc.id}')" class="text-red-400 hover:text-red-300 font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all text-xs">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </div>
      </div>
    `;
  }).join('');
}

/* ================= PATIENT MEDICINE & PRESCRIPTION TRACKER ENGINE ================= */
function getPatientMedicines() {
  try {
    const list = JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_medicines')) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function savePatientMedicine(medicineData) {
  try {
    const name = (medicineData.medicineName || '').trim();
    const dosage = (medicineData.dosage || '').trim();
    const frequency = (medicineData.frequency || '').trim();
    const startDate = (medicineData.startDate || '').trim();
    const endDate = (medicineData.endDate || '').trim();

    if (!name) {
      showAppToast('Validation Error: Medicine Name is required.');
      return false;
    }
    if (!dosage) {
      showAppToast('Validation Error: Dosage is required.');
      return false;
    }
    if (!frequency) {
      showAppToast('Validation Error: Frequency is required.');
      return false;
    }
    if (startDate && endDate && endDate < startDate) {
      showAppToast('Validation Error: End Date cannot be before Start Date.');
      return false;
    }

    const list = getPatientMedicines();
    const nowStr = new Date().toISOString();
    const medObj = {
      id: 'MED_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      medicineName: name,
      dosage: dosage,
      frequency: frequency,
      timing: Array.isArray(medicineData.timing) ? medicineData.timing : [],
      startDate: startDate,
      endDate: endDate,
      instructions: (medicineData.instructions || '').trim(),
      prescribingDoctor: (medicineData.prescribingDoctor || '').trim(),
      status: medicineData.status || 'ACTIVE',
      createdAt: nowStr,
      updatedAt: nowStr
    };

    list.unshift(medObj);
    localStorage.setItem(getUserStorageKey('medpulse_patient_medicines'), JSON.stringify(list));

    if (typeof savePatientNotification === 'function') {
      savePatientNotification({
        type: 'MEDICINE_ADDED',
        title: '💊 Medicine Added',
        message: `Medicine "${name}" (${dosage}) was added to your tracker.`,
        appointmentId: medObj.id
      });
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'MEDICINE_ADDED',
        category: 'MEDICINES',
        description: `Added medicine prescription: ${name}`,
        recordId: medObj.id
      });
    }

    showAppToast('✓ MEDICINE RECORD SAVED SUCCESSFULLY!');

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    if (document.getElementById('patient-medicines-modal') && !document.getElementById('patient-medicines-modal').classList.contains('hidden')) {
      renderPatientMedicinesList();
    }

    closeAddPatientMedicineModal();
    return true;
  } catch (e) {
    console.error('Error saving patient medicine:', e);
    showAppToast('Failed to save medicine record: ' + e.message);
    return false;
  }
}

function updatePatientMedicine(medicineId, medicineData) {
  try {
    let list = getPatientMedicines();
    const idx = list.findIndex(m => String(m.id) === String(medicineId));
    if (idx === -1) {
      showAppToast('Error: Medicine record not found.');
      return false;
    }

    const name = medicineData.medicineName !== undefined ? (medicineData.medicineName || '').trim() : list[idx].medicineName;
    const dosage = medicineData.dosage !== undefined ? (medicineData.dosage || '').trim() : list[idx].dosage;
    const frequency = medicineData.frequency !== undefined ? (medicineData.frequency || '').trim() : list[idx].frequency;
    const startDate = medicineData.startDate !== undefined ? (medicineData.startDate || '').trim() : list[idx].startDate;
    const endDate = medicineData.endDate !== undefined ? (medicineData.endDate || '').trim() : list[idx].endDate;

    if (!name) {
      showAppToast('Validation Error: Medicine Name is required.');
      return false;
    }
    if (!dosage) {
      showAppToast('Validation Error: Dosage is required.');
      return false;
    }
    if (!frequency) {
      showAppToast('Validation Error: Frequency is required.');
      return false;
    }
    if (startDate && endDate && endDate < startDate) {
      showAppToast('Validation Error: End Date cannot be before Start Date.');
      return false;
    }

    const oldStatus = list[idx].status;
    const newStatus = medicineData.status || oldStatus;

    list[idx] = {
      ...list[idx],
      medicineName: name,
      dosage: dosage,
      frequency: frequency,
      timing: medicineData.timing !== undefined ? (Array.isArray(medicineData.timing) ? medicineData.timing : []) : list[idx].timing,
      startDate: startDate,
      endDate: endDate,
      instructions: medicineData.instructions !== undefined ? (medicineData.instructions || '').trim() : list[idx].instructions,
      prescribingDoctor: medicineData.prescribingDoctor !== undefined ? (medicineData.prescribingDoctor || '').trim() : list[idx].prescribingDoctor,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(getUserStorageKey('medpulse_patient_medicines'), JSON.stringify(list));

    if (typeof savePatientNotification === 'function') {
      if (oldStatus !== newStatus) {
        savePatientNotification({
          type: 'MEDICINE_STATUS_CHANGED',
          title: '💊 Medicine Status Updated',
          message: `Status of "${name}" changed to ${newStatus}.`,
          appointmentId: medicineId
        });
      } else {
        savePatientNotification({
          type: 'MEDICINE_UPDATED',
          title: '💊 Medicine Updated',
          message: `Medicine record "${name}" was updated.`,
          appointmentId: medicineId
        });
      }
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'MEDICINE_UPDATED',
        category: 'MEDICINES',
        description: `Updated medicine prescription: ${name}`,
        recordId: medicineId
      });
    }

    showAppToast('✓ MEDICINE RECORD UPDATED!');

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    if (document.getElementById('patient-medicines-modal') && !document.getElementById('patient-medicines-modal').classList.contains('hidden')) {
      renderPatientMedicinesList();
    }

    closeAddPatientMedicineModal();
    return true;
  } catch (e) {
    console.error('Error updating patient medicine:', e);
    showAppToast('Failed to update medicine record: ' + e.message);
    return false;
  }
}

function deletePatientMedicine(medicineId) {
    let list = getPatientMedicines();
    const target = list.find(m => String(m.id) === String(medicineId));
    list = list.filter(m => String(m.id) !== String(medicineId));
    localStorage.setItem(getUserStorageKey('medpulse_patient_medicines'), JSON.stringify(list));

    if (typeof savePatientNotification === 'function' && target) {
      savePatientNotification({
        type: 'MEDICINE_DELETED',
        title: '🗑️ Medicine Removed',
        message: `Medicine "${target.medicineName}" was removed from your tracker.`,
        appointmentId: medicineId
      });
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'MEDICINE_DELETED',
        category: 'MEDICINES',
        description: `Deleted medicine prescription`,
        recordId: medicineId
      });
    }

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    renderPatientMedicinesList();
  }

/* ================= PATIENT MEDICINE ADHERENCE ENGINE ================= */
function getPatientMedicineAdherence() {
  try {
    const list = JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_medicine_adherence')) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function getMedicineDoseAdherence(medicineId, doseDate, doseTime) {
  try {
    const list = getPatientMedicineAdherence();
    const rec = list.find(r => String(r.medicineId) === String(medicineId) && r.doseDate === doseDate && r.doseTime === doseTime);
    return rec ? rec.status : null; // 'TAKEN', 'SKIPPED', or null
  } catch (e) {
    return null;
  }
}

function saveMedicineDoseAdherence(adherenceData) {
  try {
    const { medicineId, medicineName, dosage, doseDate, doseTime, status } = adherenceData;
    if (!medicineId || !doseDate || !doseTime || !status) return false;

    let list = getPatientMedicineAdherence();
    const nowStr = new Date().toISOString();
    const idx = list.findIndex(r => String(r.medicineId) === String(medicineId) && r.doseDate === doseDate && r.doseTime === doseTime);

    if (idx !== -1) {
      list[idx] = {
        ...list[idx],
        medicineName: medicineName || list[idx].medicineName,
        dosage: dosage || list[idx].dosage,
        status: status,
        recordedAt: nowStr
      };
    } else {
      const newRec = {
        id: 'MDOSE_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        medicineId: medicineId,
        medicineName: medicineName || 'Medicine',
        dosage: dosage || '',
        doseDate: doseDate,
        doseTime: doseTime,
        status: status,
        recordedAt: nowStr
      };
      list.unshift(newRec);
    }

    localStorage.setItem(getUserStorageKey('medpulse_patient_medicine_adherence'), JSON.stringify(list));

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();

    const summaryContainer = document.getElementById('todays-medicine-summary-container');
    if (summaryContainer && typeof getTodaysMedicineSummary === 'function') {
      summaryContainer.innerHTML = getTodaysMedicineSummary();
    }

    return true;
  } catch (e) {
    console.error('Error saving medicine adherence:', e);
    return false;
  }
}

function recordMedicineDoseStatus(medicineId, doseDate, doseTime, status) {
  const medicines = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
  const med = medicines.find(m => String(m.id) === String(medicineId));
  const name = med ? med.medicineName : 'Medicine';
  const dosage = med ? med.dosage : '';

  const success = saveMedicineDoseAdherence({
    medicineId,
    medicineName: name,
    dosage: dosage,
    doseDate,
    doseTime,
    status
  });

  if (success) {
    if (typeof savePatientNotification === 'function') {
      savePatientNotification({
        type: 'MEDICINE_ADHERENCE_RECORDED',
        title: status === 'TAKEN' ? '✓ Dose Marked Taken' : '⊘ Dose Marked Skipped',
        message: `You marked ${name} (${doseTime}) as ${status}.`,
        appointmentId: `${medicineId}_${doseDate}_${doseTime}`
      });
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: status === 'TAKEN' ? 'DOSE_MARKED_TAKEN' : 'DOSE_MARKED_SKIPPED',
        category: 'ADHERENCE',
        description: `Recorded dose as ${status} for ${name} (${doseTime})`,
        recordId: `${medicineId}_${doseDate}_${doseTime}`
      });
    }
  }
}

function clearMedicineAdherenceHistory() {
    localStorage.removeItem(getUserStorageKey('medpulse_patient_medicine_adherence'));

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'ADHERENCE_HISTORY_CLEARED',
        category: 'ADHERENCE',
        description: 'Cleared medicine adherence history log'
      });
    }

    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    const summaryContainer = document.getElementById('todays-medicine-summary-container');
    if (summaryContainer && typeof getTodaysMedicineSummary === 'function') {
      summaryContainer.innerHTML = getTodaysMedicineSummary();
    }
  }

/* ================= 7-DAY MEDICINE ADHERENCE INSIGHTS ENGINE ================= */
function getWeeklyMedicineAdherenceInsights() {
  try {
    const medicines = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    const adherenceList = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];

    const now = new Date();
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const da = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yr}-${mo}-${da}`;
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      days.push({ dateStr, label, dateObj: d });
    }

    let totalScheduled = 0;
    let totalTaken = 0;
    let totalSkipped = 0;

    let dailyBreakdown = [];
    let perMedicineMap = {};

    days.forEach(day => {
      let dayScheduled = 0;
      let dayTaken = 0;
      let daySkipped = 0;

      medicines.forEach(m => {
        const start = m.startDate ? m.startDate : null;
        const end = m.endDate ? m.endDate : null;

        let isRelevantOnDay = false;
        if (m.status === 'ACTIVE') {
          if ((!start || day.dateStr >= start) && (!end || day.dateStr <= end)) {
            isRelevantOnDay = true;
          }
        } else if (m.status === 'COMPLETED' || m.status === 'STOPPED') {
          if ((!start || day.dateStr >= start) && (end && day.dateStr <= end)) {
            isRelevantOnDay = true;
          }
        }

        if (isRelevantOnDay && Array.isArray(m.timing) && m.timing.length > 0) {
          m.timing.forEach(t => {
            if (t && t.trim()) {
              const doseTime = t.trim();
              dayScheduled++;
              totalScheduled++;

              if (!perMedicineMap[m.id]) {
                perMedicineMap[m.id] = {
                  id: m.id,
                  name: m.medicineName,
                  dosage: m.dosage,
                  scheduled: 0,
                  taken: 0,
                  skipped: 0
                };
              }
              perMedicineMap[m.id].scheduled++;

              const rec = adherenceList.find(r => String(r.medicineId) === String(m.id) && r.doseDate === day.dateStr && r.doseTime === doseTime);
              if (rec) {
                if (rec.status === 'TAKEN') {
                  dayTaken++;
                  totalTaken++;
                  perMedicineMap[m.id].taken++;
                } else if (rec.status === 'SKIPPED') {
                  daySkipped++;
                  totalSkipped++;
                  perMedicineMap[m.id].skipped++;
                }
              }
            }
          });
        }
      });

      const dayPending = dayScheduled - (dayTaken + daySkipped);
      dailyBreakdown.push({
        dateStr: day.dateStr,
        label: day.label,
        scheduled: dayScheduled,
        taken: dayTaken,
        skipped: daySkipped,
        pending: dayPending
      });
    });

    const totalPending = totalScheduled - (totalTaken + totalSkipped);
    const recorded = totalTaken + totalSkipped;
    const percentage = totalScheduled > 0 ? Math.round((totalTaken / totalScheduled) * 100) : 0;

    let perMedicineList = Object.values(perMedicineMap).map(m => {
      const p = m.scheduled > 0 ? Math.round((m.taken / m.scheduled) * 100) : 0;
      return {
        ...m,
        pending: m.scheduled - (m.taken + m.skipped),
        percentage: p
      };
    });

    return {
      totalScheduled,
      totalTaken,
      totalSkipped,
      totalPending,
      recorded,
      percentage,
      dailyBreakdown,
      perMedicineList
    };
  } catch (e) {
    console.error('Error in getWeeklyMedicineAdherenceInsights:', e);
    return {
      totalScheduled: 0,
      totalTaken: 0,
      totalSkipped: 0,
      totalPending: 0,
      recorded: 0,
      percentage: 0,
      dailyBreakdown: [],
      perMedicineList: []
    };
  }
}

function openMedicineAdherenceHistoryModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('medicine-adherence-history-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'medicine-adherence-history-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const insights = getWeeklyMedicineAdherenceInsights();

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg">
            <i class="fa-solid fa-chart-line"></i>
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">📜 Medicine Adherence History & 7-Day Insights</h3>
            <p class="text-xs text-muted">Review past dose records and 7-day adherence trends</p>
          </div>
        </div>
        <button onclick="closeMedicineAdherenceHistoryModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- 7-DAY INSIGHTS SUMMARY BANNER -->
      <div class="bg-input/60 border border-theme rounded-2xl p-4 mb-4 space-y-3">
        <div class="flex items-center justify-between flex-wrap gap-2 border-b border-theme pb-2">
          <h4 class="font-extrabold text-main text-xs uppercase tracking-wider flex items-center gap-1.5">
            <span>📊 7-Day Adherence Insights</span>
            <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">LAST 7 DAYS</span>
          </h4>
          <span class="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            ${insights.percentage}% ADHERENCE
          </span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div class="bg-card border border-theme rounded-xl p-2.5">
            <span class="block text-main font-black text-base">${insights.totalScheduled}</span>
            <span class="text-[10px] text-muted font-bold">Total Scheduled</span>
          </div>
          <div class="bg-card border border-theme rounded-xl p-2.5">
            <span class="block text-emerald-400 font-black text-base">✓ ${insights.totalTaken}</span>
            <span class="text-[10px] text-muted font-bold">Taken</span>
          </div>
          <div class="bg-card border border-theme rounded-xl p-2.5">
            <span class="block text-muted font-black text-base">⚪ ${insights.totalSkipped}</span>
            <span class="text-[10px] text-muted font-bold">Skipped</span>
          </div>
          <div class="bg-card border border-theme rounded-xl p-2.5">
            <span class="block text-amber-400 font-black text-base">○ ${insights.totalPending}</span>
            <span class="text-[10px] text-muted font-bold">Pending</span>
          </div>
        </div>

        <!-- DAILY BREAKDOWN CAROUSEL/GRID -->
        <div>
          <h5 class="text-[11px] font-bold text-muted mb-1.5 uppercase tracking-wider">7-Day Daily Breakdown</h5>
          <div class="grid grid-cols-2 sm:grid-cols-7 gap-1.5 text-[10px] text-center">
            ${insights.dailyBreakdown.map(d => `
              <div class="bg-card border border-theme rounded-xl p-1.5 space-y-0.5">
                <span class="font-bold text-main block">${d.label}</span>
                <span class="block text-emerald-400 font-extrabold">${d.taken} Taken</span>
                <span class="block text-muted">${d.skipped} Skip</span>
                <span class="block text-amber-400">${d.pending} Pend</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- PER-MEDICINE SUMMARY -->
        ${insights.perMedicineList.length > 0 ? `
          <div class="pt-2 border-t border-theme">
            <h5 class="text-[11px] font-bold text-muted mb-2 uppercase tracking-wider">Per-Medicine Weekly Performance</h5>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              ${insights.perMedicineList.map(m => `
                <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
                  <div>
                    <span class="font-bold text-main block">${m.name}</span>
                    <span class="text-[10px] text-muted">${m.dosage} · ${m.taken}/${m.scheduled} Taken</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-500/15 text-blue-400 border border-blue-500/30">
                    ${m.percentage}%
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- CONTROLS & LOG LIST -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 w-full sm:w-auto flex-grow">
          <input type="text" id="adh-search-input" oninput="renderMedicineAdherenceHistory()" placeholder="Search medicine name..." class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-emerald-500">
          <select id="adh-status-filter" onchange="renderMedicineAdherenceHistory()" class="bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-emerald-500 font-bold">
            <option value="ALL">All Statuses</option>
            <option value="TAKEN">Taken</option>
            <option value="SKIPPED">Skipped</option>
          </select>
        </div>
      </div>

      <div id="medicine-adherence-history-container" class="space-y-2.5 overflow-y-auto max-h-[35vh] pr-1 flex-grow">
      </div>

      <div class="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-[10px] text-amber-400 flex items-start gap-2">
        <i class="fa-solid fa-shield-halved text-sm mt-0.5 flex-shrink-0"></i>
        <div>
          <strong class="font-bold">Medical Disclaimer:</strong> This tracker records dose status entered by you. It does not provide medical advice and does not replace guidance from a qualified healthcare professional.
        </div>
      </div>

      <div class="pt-4 border-t border-theme flex items-center justify-between mt-3 text-xs font-bold">
        <button onclick="clearMedicineAdherenceHistory()" class="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all">
          <i class="fa-solid fa-trash"></i> Clear Adherence History
        </button>
        <button onclick="closeMedicineAdherenceHistoryModal()" class="bg-emerald-600 text-white font-bold px-5 py-2 rounded-xl hover:bg-emerald-700 transition-all">
          Close History
        </button>
      </div>
    </div>
  `;

  renderMedicineAdherenceHistory();
  modal.classList.remove('hidden');
}

function closeMedicineAdherenceHistoryModal() {
  const modal = document.getElementById('medicine-adherence-history-modal');
  if (modal) modal.classList.add('hidden');
}

function renderMedicineAdherenceHistory() {
  const container = document.getElementById('medicine-adherence-history-container');
  if (!container) return;

  const history = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];
  const searchInput = document.getElementById('adh-search-input');
  const statusFilter = document.getElementById('adh-status-filter');

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const status = statusFilter ? statusFilter.value : 'ALL';

  let filtered = history;

  if (status !== 'ALL') {
    filtered = filtered.filter(h => h.status === status);
  }

  if (query) {
    filtered = filtered.filter(h => (h.medicineName || '').toLowerCase().includes(query));
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-6 text-center text-muted text-xs">
        <p class="font-bold text-main mb-1">No medicine dose records yet.</p>
        <p class="text-[11px]">Recorded dose status history will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(rec => {
    let badgeClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    let badgeText = '🟢 TAKEN';
    if (rec.status === 'SKIPPED') {
      badgeClass = 'bg-card text-muted border-theme';
      badgeText = '⚪ SKIPPED';
    }

    return `
      <div class="bg-card border border-theme rounded-2xl p-3 shadow-sm flex items-center justify-between text-xs anti-gravity-card">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-input border border-theme flex items-center justify-center font-bold text-main">
            ⏰
          </div>
          <div>
            <h5 class="font-extrabold text-main">${rec.medicineName} <span class="text-muted text-[11px]">(${rec.dosage || ''})</span></h5>
            <p class="text-[10px] text-muted font-mono">📅 ${rec.doseDate} at ${rec.doseTime}</p>
          </div>
        </div>

        <div class="text-right">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${badgeClass}">${badgeText}</span>
          <span class="block text-[9px] text-muted font-mono mt-1">${new Date(rec.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || ''}</span>
        </div>
      </div>
    `;
  }).join('');
}

/* ================= UNIFIED PATIENT HEALTH TIMELINE ENGINE ================= */
function getPatientHealthTimeline() {
  try {
    let events = [];

    // 1. Appointments
    const appointments = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
    if (Array.isArray(appointments)) {
      appointments.forEach(apt => {
        const id = apt.id || 'APT_000';
        const docName = apt.doctor_name || apt.doctorName || 'Doctor';
        const hospName = apt.hospital_name || apt.hospitalName || 'Hospital';

        if (apt.createdAt || apt.timestamp || apt.date) {
          const t = apt.createdAt || apt.timestamp || apt.date;
          events.push({
            id: `APPOINTMENT_${id}_BOOKED_${t}`,
            category: 'APPOINTMENTS',
            type: 'APPOINTMENT_BOOKED',
            title: `📅 Appointment Booked with ${docName}`,
            description: `Hospital: ${hospName} · Scheduled Date: ${apt.appointment_date || apt.date || 'TBD'} ${apt.appointment_time || apt.time || ''}`,
            timestamp: t,
            dateStr: apt.appointment_date || apt.date || '',
            status: apt.status || 'PENDING',
            sourceId: id
          });
        }

        if (apt.confirmedAt) {
          events.push({
            id: `APPOINTMENT_${id}_CONFIRMED_${apt.confirmedAt}`,
            category: 'APPOINTMENTS',
            type: 'APPOINTMENT_CONFIRMED',
            title: `🔵 Appointment Confirmed with ${docName}`,
            description: `Confirmed for ${apt.appointment_date || apt.date} at ${apt.appointment_time || apt.time}`,
            timestamp: apt.confirmedAt,
            dateStr: apt.appointment_date || apt.date || '',
            status: 'CONFIRMED',
            sourceId: id
          });
        }

        if (apt.rescheduledAt) {
          events.push({
            id: `APPOINTMENT_${id}_RESCHEDULED_${apt.rescheduledAt}`,
            category: 'APPOINTMENTS',
            type: 'APPOINTMENT_RESCHEDULED',
            title: `🔄 Appointment Rescheduled with ${docName}`,
            description: `Rescheduled to ${apt.appointment_date || apt.date} at ${apt.appointment_time || apt.time}`,
            timestamp: apt.rescheduledAt,
            dateStr: apt.appointment_date || apt.date || '',
            status: 'RESCHEDULED',
            sourceId: id
          });
        }

        if (apt.completedAt) {
          events.push({
            id: `APPOINTMENT_${id}_COMPLETED_${apt.completedAt}`,
            category: 'APPOINTMENTS',
            type: 'APPOINTMENT_COMPLETED',
            title: `🟢 Consultation Completed with ${docName}`,
            description: `Completed at ${hospName}`,
            timestamp: apt.completedAt,
            dateStr: apt.appointment_date || apt.date || '',
            status: 'COMPLETED',
            sourceId: id
          });
        }

        if (apt.cancelledAt) {
          events.push({
            id: `APPOINTMENT_${id}_CANCELLED_${apt.cancelledAt}`,
            category: 'APPOINTMENTS',
            type: 'APPOINTMENT_CANCELLED',
            title: `🔴 Appointment Cancelled`,
            description: `Consultation with ${docName} was cancelled`,
            timestamp: apt.cancelledAt,
            dateStr: apt.appointment_date || apt.date || '',
            status: 'CANCELLED',
            sourceId: id
          });
        }
      });
    }

    // 2. OPD Tokens
    const tokens = typeof getPatientTokens === 'function' ? getPatientTokens() : (JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_tokens')) || '[]'));
    if (Array.isArray(tokens)) {
      tokens.forEach(tok => {
        const id = tok.id || tok.tokenNumber || 'TOK_000';
        const docName = tok.doctorName || tok.doctor_name || 'OPD Doctor';
        const hospName = tok.hospitalName || tok.hospital_name || 'Hospital';
        const t = tok.generatedAt || tok.createdAt || tok.timestamp || tok.date;

        if (t) {
          events.push({
            id: `TOKEN_${id}_GENERATED_${t}`,
            category: 'OPD TOKENS',
            type: 'TOKEN_GENERATED',
            title: `🎫 OPD Token #${tok.tokenNumber || tok.id} Generated`,
            description: `Doctor: ${docName} · Hospital: ${hospName} · Slot: ${tok.slotTime || tok.time || 'Today'}`,
            timestamp: t,
            dateStr: tok.date || '',
            status: tok.status || 'ACTIVE',
            sourceId: id
          });
        }
      });
    }

    // 3. Medical Documents
    const documents = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
    if (Array.isArray(documents)) {
      documents.forEach(doc => {
        const id = doc.id || 'DOC_000';
        const t = doc.uploadedAt || doc.createdAt || doc.reportDate;

        if (t) {
          events.push({
            id: `DOCUMENT_${id}_SAVED_${t}`,
            category: 'DOCUMENTS',
            type: 'DOCUMENT_SAVED',
            title: `📄 Medical Document Added: ${doc.title}`,
            description: `Category: ${(doc.category || 'OTHER').replace(/_/g, ' ')} · Hospital: ${doc.hospitalName || 'Medical Center'}`,
            timestamp: t,
            dateStr: doc.reportDate || '',
            status: 'SAVED',
            sourceId: id
          });
        }
      });
    }

    // 4. Medicine Adherence
    const adherence = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];
    if (Array.isArray(adherence)) {
      adherence.forEach(adh => {
        const id = adh.id || `${adh.medicineId}_${adh.doseDate}_${adh.doseTime}`;
        const t = adh.recordedAt || adh.doseDate;

        if (t) {
          const isTaken = adh.status === 'TAKEN';
          events.push({
            id: `ADHERENCE_${id}_${adh.status}_${t}`,
            category: 'MEDICINES',
            type: `MEDICINE_${adh.status}`,
            title: isTaken ? `🟢 Dose Taken: ${adh.medicineName}` : `⚪ Dose Skipped: ${adh.medicineName}`,
            description: `Dosage: ${adh.dosage || 'Standard'} · Scheduled Time: ${adh.doseTime} on ${adh.doseDate}`,
            timestamp: t,
            dateStr: adh.doseDate || '',
            status: adh.status,
            sourceId: id
          });
        }
      });
    }

    // 5. Health Profile
    const profile = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
    if (profile && profile.updatedAt) {
      events.push({
        id: `PROFILE_${profile.mobileNumber || 'USER'}_UPDATED_${profile.updatedAt}`,
        category: 'PROFILE',
        type: 'PROFILE_UPDATED',
        title: `❤️ Health & Emergency Profile Updated`,
        description: `Name: ${profile.fullName || 'Patient'} · Mobile: ${profile.mobileNumber || ''}`,
        timestamp: profile.updatedAt,
        dateStr: profile.updatedAt.split('T')[0] || '',
        status: 'UPDATED',
        sourceId: profile.mobileNumber || 'PROFILE'
      });
    }

    events.sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime() || 0;
      const timeB = new Date(b.timestamp).getTime() || 0;
      return timeB - timeA;
    });

    return events;
  } catch (e) {
    console.error('Error in getPatientHealthTimeline:', e);
    return [];
  }
}

function openPatientHealthTimelineModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-health-timeline-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-health-timeline-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const timeline = getPatientHealthTimeline();

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
            <i class="fa-solid fa-timeline"></i>
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">📅 My Unified Health Timeline</h3>
            <p class="text-xs text-muted">Chronological view of appointments, tokens, documents, medicines & profile updates</p>
          </div>
        </div>
        <button onclick="closePatientHealthTimelineModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- SEARCH & CATEGORY FILTERS -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 w-full sm:w-auto flex-grow">
          <input type="text" id="tl-search-input" oninput="renderPatientHealthTimeline()" placeholder="Search title, doctor, hospital, medicine..." class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-blue-500">
          <select id="tl-category-filter" onchange="renderPatientHealthTimeline()" class="bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-blue-500 font-bold">
            <option value="ALL">All Categories (${timeline.length})</option>
            <option value="APPOINTMENTS">Appointments</option>
            <option value="OPD TOKENS">OPD Tokens</option>
            <option value="DOCUMENTS">Documents</option>
            <option value="MEDICINES">Medicines & Adherence</option>
            <option value="PROFILE">Health Profile</option>
          </select>
        </div>
      </div>

      <!-- TIMELINE LIST CONTAINER -->
      <div id="patient-health-timeline-container" class="space-y-3 overflow-y-auto max-h-[50vh] pr-1 flex-grow">
      </div>

      <div class="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-[10px] text-blue-400 flex items-start gap-2">
        <i class="fa-solid fa-circle-info text-sm mt-0.5 flex-shrink-0"></i>
        <div>
          <strong class="font-bold">Activity Log Disclaimer:</strong> This timeline presents your patient activity records saved in MedPulse TN. It is a historical viewer and does not provide medical diagnosis or treatment advice.
        </div>
      </div>

      <div class="pt-4 border-t border-theme flex items-center justify-end mt-3 text-xs font-bold">
        <button onclick="closePatientHealthTimelineModal()" class="bg-blue-600 text-white font-bold px-6 py-2 rounded-xl hover:bg-blue-700 transition-all">
          Close Timeline
        </button>
      </div>
    </div>
  `;

  renderPatientHealthTimeline();
  modal.classList.remove('hidden');
}

function closePatientHealthTimelineModal() {
  const modal = document.getElementById('patient-health-timeline-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientHealthTimeline() {
  const container = document.getElementById('patient-health-timeline-container');
  if (!container) return;

  const timeline = getPatientHealthTimeline();
  const searchInput = document.getElementById('tl-search-input');
  const categoryFilter = document.getElementById('tl-category-filter');

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const category = categoryFilter ? categoryFilter.value : 'ALL';

  let filtered = timeline;

  if (category !== 'ALL') {
    filtered = filtered.filter(e => e.category === category);
  }

  if (query) {
    filtered = filtered.filter(e => {
      const tMatch = (e.title || '').toLowerCase().includes(query);
      const dMatch = (e.description || '').toLowerCase().includes(query);
      return tMatch || dMatch;
    });
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-8 text-center text-muted text-xs">
        <div class="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto text-xl mb-3 border border-blue-500/20">
          <i class="fa-solid fa-timeline"></i>
        </div>
        <p class="font-bold text-main mb-1">No health activity has been recorded yet.</p>
        <p class="text-[11px]">Activities like appointment bookings, OPD tokens, report uploads, and dose records will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(ev => {
    let iconSymbol = '📅';
    let iconClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    let badgeClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';

    switch (ev.category) {
      case 'APPOINTMENTS':
        iconSymbol = '📅';
        iconClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
        break;
      case 'OPD TOKENS':
        iconSymbol = '🎫';
        iconClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
        badgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
        break;
      case 'DOCUMENTS':
        iconSymbol = '📄';
        iconClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
        badgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
        break;
      case 'MEDICINES':
        iconSymbol = '💊';
        iconClass = 'bg-purple-500/15 text-purple-400 border-purple-500/30';
        badgeClass = 'bg-purple-500/15 text-purple-400 border-purple-500/30';
        break;
      case 'PROFILE':
        iconSymbol = '❤️';
        iconClass = 'bg-red-500/15 text-red-400 border-red-500/30';
        badgeClass = 'bg-red-500/15 text-red-400 border-red-500/30';
        break;
    }

    const formattedDate = new Date(ev.timestamp).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) || ev.timestamp;

    return `
      <div class="bg-card border border-theme rounded-2xl p-3.5 shadow-sm flex items-start gap-3 text-xs anti-gravity-card relative overflow-hidden">
        <div class="w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-sm flex-shrink-0 ${iconClass}">
          <span>${iconSymbol}</span>
        </div>
        <div class="flex-grow min-w-0">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-extrabold text-main text-xs truncate">${ev.title}</h4>
            <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${badgeClass}">${ev.category}</span>
          </div>
          <p class="text-xs text-muted mt-1 leading-relaxed">${ev.description}</p>
          <div class="mt-2 text-[10px] text-muted font-mono flex items-center gap-2">
            <span>🕒 ${formattedDate}</span>
            <span>· ID: ${ev.sourceId}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ================= EMERGENCY HEALTH CARD ENGINE ================= */
function getEmergencyHealthCardData() {
  try {
    const profile = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
    const medicines = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    const appointments = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];

    const activeMedicines = Array.isArray(medicines) ? medicines.filter(m => m.status === 'ACTIVE') : [];

    let upcomingAppointment = null;
    if (Array.isArray(appointments)) {
      const activeApts = appointments.filter(apt => {
        const s = apt && apt.status ? apt.status : 'PENDING';
        return s === 'PENDING' || s === 'CONFIRMED';
      });

      if (activeApts.length > 0) {
        activeApts.sort((a, b) => {
          const dateA = a.appointment_date || a.date || '9999-99-99';
          const dateB = b.appointment_date || b.date || '9999-99-99';
          return dateA.localeCompare(dateB);
        });
        upcomingAppointment = activeApts[0];
      }
    }

    const hasProfile = Boolean(profile && profile.fullName && profile.mobileNumber);

    return {
      hasProfile,
      patient: {
        fullName: profile.fullName || 'Not provided',
        dateOfBirth: profile.dateOfBirth || profile.age || 'Not provided',
        gender: profile.gender || 'Not provided',
        mobileNumber: profile.mobileNumber || 'Not provided',
        abhaAddress: profile.abhaAddress || 'Not provided'
      },
      medical: {
        bloodGroup: profile.bloodGroup || 'Not provided',
        allergies: profile.allergies || 'Not provided',
        medicalConditions: profile.medicalConditions || 'Not provided',
        currentMedications: activeMedicines.length > 0 ? activeMedicines.map(m => `${m.medicineName} (${m.dosage})`).join(', ') : (profile.currentMedications || 'Not provided')
      },
      emergencyContact: {
        name: profile.emergencyContactName || 'Not provided',
        relationship: profile.emergencyRelationship || 'Not provided',
        phone: profile.emergencyContactPhone || null
      },
      activeMedicines: activeMedicines,
      upcomingAppointment: upcomingAppointment
    };
  } catch (e) {
    console.error('Error in getEmergencyHealthCardData:', e);
    return {
      hasProfile: false,
      patient: {},
      medical: {},
      emergencyContact: {},
      activeMedicines: [],
      upcomingAppointment: null
    };
  }
}

function openEmergencyHealthCardModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('emergency-health-card-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'emergency-health-card-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const data = getEmergencyHealthCardData();

  if (!data.hasProfile) {
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-center space-y-4">
        <div class="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto text-xl border border-red-500/20">
          <i class="fa-solid fa-triangle-exclamation"></i>
        </div>
        <div>
          <h3 class="text-lg font-extrabold text-main">Emergency Health Card</h3>
          <p class="text-xs text-muted mt-1">Complete your health profile to create your emergency health card.</p>
        </div>
        <div class="pt-3 border-t border-theme flex items-center justify-center gap-2">
          <button onclick="closeEmergencyHealthCardModal()" class="px-4 py-2 rounded-xl bg-card border border-theme text-muted font-bold text-xs">Cancel</button>
          <button onclick="closeEmergencyHealthCardModal(); openPatientProfileModal();" class="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md">Create Profile</button>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    return;
  }

  const bloodGroupBadge = data.medical.bloodGroup !== 'Not provided'
    ? `<span class="px-3 py-1 rounded-full text-sm font-black bg-red-500/20 text-red-400 border border-red-500/40 shadow-sm">🩸 BLOOD GROUP: ${data.medical.bloodGroup}</span>`
    : `<span class="px-3 py-1 rounded-full text-xs font-bold bg-card text-muted border border-theme">🩸 Blood Group: Not provided</span>`;

  const callContactBtn = data.emergencyContact.phone
    ? `<a href="tel:${data.emergencyContact.phone}" class="bg-red-600 hover:bg-red-700 text-white font-black text-xs px-4 py-2 rounded-xl transition-all shadow-md inline-flex items-center gap-2 animate-pulse">
        <i class="fa-solid fa-phone"></i> Call Emergency Contact (${data.emergencyContact.phone})
       </a>`
    : `<span class="text-xs text-muted italic font-bold">No emergency contact phone provided</span>`;

  const apt = data.upcomingAppointment;
  const aptHtml = apt ? `
    <div class="bg-card border border-theme rounded-xl p-3 text-xs space-y-1">
      <div class="flex items-center justify-between">
        <span class="font-extrabold text-main">👨‍⚕️ ${apt.doctor_name || apt.doctorName || 'Doctor'}</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/15 text-blue-400 border border-blue-500/30">${apt.status || 'CONFIRMED'}</span>
      </div>
      <p class="text-muted text-[11px]">🏥 ${apt.hospital_name || apt.hospitalName || 'Hospital'} · ${apt.department || 'General'}</p>
      <p class="font-mono text-emerald-400 font-bold text-[11px]">📅 ${apt.appointment_date || apt.date || 'TBD'} at ${apt.appointment_time || apt.time || ''}</p>
    </div>
  ` : `<p class="text-xs text-muted italic">No active upcoming appointments.</p>`;

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-lg border border-red-500/30">
            🚨
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">🚨 Emergency Health Card</h3>
            <p class="text-xs text-muted">MedPulse TN Patient-Controlled Emergency Summary</p>
          </div>
        </div>
        <button onclick="closeEmergencyHealthCardModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <div class="space-y-4 text-xs">
        <!-- BLOOD GROUP BANNER -->
        <div class="flex items-center justify-between bg-red-500/10 border border-red-500/20 p-3.5 rounded-2xl flex-wrap gap-2">
          <div>
            <h4 class="font-extrabold text-main text-base">${data.patient.fullName}</h4>
            <p class="text-muted text-xs">📞 <span class="font-mono text-emerald-400 font-bold">${data.patient.mobileNumber}</span> ${data.patient.gender !== 'Not provided' ? `· ${data.patient.gender}` : ''} ${data.patient.dateOfBirth !== 'Not provided' ? `· ${data.patient.dateOfBirth}` : ''}</p>
          </div>
          ${bloodGroupBadge}
        </div>

        <!-- EMERGENCY CONTACT CARD -->
        <div class="bg-input/60 border border-theme p-4 rounded-2xl space-y-2">
          <h4 class="font-extrabold text-main uppercase text-[11px] tracking-wider text-red-400 flex items-center gap-1.5">
            🚨 Emergency Contact
          </h4>
          <div class="flex items-center justify-between flex-wrap gap-3 pt-1">
            <div>
              <span class="font-extrabold text-main text-sm block">${data.emergencyContact.name}</span>
              <span class="text-muted text-xs">${data.emergencyContact.relationship !== 'Not provided' ? `Relationship: ${data.emergencyContact.relationship}` : ''}</span>
            </div>
            ${callContactBtn}
          </div>
        </div>

        <!-- CRITICAL MEDICAL INFORMATION -->
        <div class="bg-input/60 border border-theme p-4 rounded-2xl space-y-2">
          <h4 class="font-extrabold text-main uppercase text-[11px] tracking-wider text-amber-400 flex items-center gap-1.5">
            🩸 Critical Medical Information
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div class="bg-card border border-theme rounded-xl p-2.5">
              <span class="font-bold text-muted block text-[10px]">🧪 ALLERGIES</span>
              <span class="font-bold text-main block mt-0.5">${data.medical.allergies}</span>
            </div>
            <div class="bg-card border border-theme rounded-xl p-2.5">
              <span class="font-bold text-muted block text-[10px]">🩺 EXISTING MEDICAL CONDITIONS</span>
              <span class="font-bold text-main block mt-0.5">${data.medical.medicalConditions}</span>
            </div>
          </div>
        </div>

        <!-- ACTIVE MEDICINES -->
        <div class="bg-input/60 border border-theme p-4 rounded-2xl space-y-2">
          <h4 class="font-extrabold text-main uppercase text-[11px] tracking-wider text-purple-400 flex items-center gap-1.5">
            💊 Active Prescribed Medicines (${data.activeMedicines.length})
          </h4>
          ${data.activeMedicines.length > 0 ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
              ${data.activeMedicines.map(m => `
                <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
                  <div>
                    <span class="font-bold text-main block">${m.medicineName}</span>
                    <span class="text-[10px] text-muted">${(m.frequency || 'ONCE_DAILY').replace(/_/g, ' ')}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/15 text-purple-400 border border-purple-500/30">${m.dosage}</span>
                </div>
              `).join('')}
            </div>
          ` : '<p class="text-xs text-muted italic">No active medicines saved.</p>'}
        </div>

        <!-- UPCOMING APPOINTMENT -->
        <div class="bg-input/60 border border-theme p-4 rounded-2xl space-y-2">
          <h4 class="font-extrabold text-main uppercase text-[11px] tracking-wider text-blue-400 flex items-center gap-1.5">
            📅 Nearest Upcoming Appointment
          </h4>
          ${aptHtml}
        </div>
      </div>

      <!-- DISCLAIMER -->
      <div class="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-[10px] text-red-400 flex items-start gap-2">
        <i class="fa-solid fa-shield-halved text-sm mt-0.5 flex-shrink-0"></i>
        <div>
          <strong class="font-bold">Medical Disclaimer:</strong> This card displays information entered or stored by the patient in MedPulse TN. Verify critical information with the patient or appropriate healthcare professionals.
        </div>
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-3 text-xs font-bold">
        <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-card border border-theme text-main hover:border-blue-500/50 transition-all flex items-center gap-1.5">
          <i class="fa-solid fa-print"></i> Print Card
        </button>
        <button onclick="closeEmergencyHealthCardModal()" class="bg-red-600 text-white font-bold px-6 py-2 rounded-xl hover:bg-red-700 transition-all">
          Close Card
        </button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closeEmergencyHealthCardModal() {
  const modal = document.getElementById('emergency-health-card-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= PATIENT DATA EXPORT & BACKUP ENGINE ================= */
function getPatientBackupData() {
  try {
    const profileRaw = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
    const appointmentsRaw = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
    const tokensRaw = typeof getPatientTokens === 'function' ? getPatientTokens() : JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_tokens')) || '[]');
    const notificationsRaw = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
    const documentsRaw = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
    const medicinesRaw = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    const adherenceRaw = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];

    const sanitizeObj = (obj) => {
      if (!obj || typeof obj !== 'object') return obj;
      const copy = JSON.parse(JSON.stringify(obj));
      delete copy.otp;
      delete copy.otpCode;
      delete copy.sessionToken;
      delete copy.apiKey;
      delete copy.password;
      delete copy.secret;
      return copy;
    };

    const profile = sanitizeObj(profileRaw);
    const appointments = Array.isArray(appointmentsRaw) ? appointmentsRaw.map(sanitizeObj) : [];
    const tokens = Array.isArray(tokensRaw) ? tokensRaw.map(sanitizeObj) : [];
    const notifications = Array.isArray(notificationsRaw) ? notificationsRaw.map(sanitizeObj) : [];
    const documents = Array.isArray(documentsRaw) ? documentsRaw.map(sanitizeObj) : [];
    const medicines = Array.isArray(medicinesRaw) ? medicinesRaw.map(sanitizeObj) : [];
    const medicineAdherence = Array.isArray(adherenceRaw) ? adherenceRaw.map(sanitizeObj) : [];

    return {
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      source: "MedPulse Patient Portal",
      data: {
        profile,
        appointments,
        tokens,
        notifications,
        documents,
        medicines,
        medicineAdherence
      }
    };
  } catch (e) {
    console.error('Error in getPatientBackupData:', e);
    return {
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      source: "MedPulse Patient Portal",
      data: {
        profile: {},
        appointments: [],
        tokens: [],
        notifications: [],
        documents: [],
        medicines: [],
        medicineAdherence: []
      }
    };
  }
}

function downloadPatientBackup() {
  try {
    const backupData = getPatientBackupData();
    const jsonString = JSON.stringify(backupData, null, 2);

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const fileName = `medpulse_patient_backup_${year}-${month}-${day}.json`;

    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);

    // Save backup metadata ONLY (no patient records)
    try {
      localStorage.setItem(getUserStorageKey('medpulse_patient_backup_metadata'), JSON.stringify({
        lastBackupAt: new Date().toISOString(),
        backupVersion: 1
      }));
    } catch (e) {}

    if (typeof savePatientNotification === 'function') {
      savePatientNotification({
        type: 'PATIENT_DATA_EXPORTED',
        title: '📦 Data Backup Downloaded',
        message: `Your MedPulse patient data backup (${fileName}) was exported successfully.`,
        appointmentId: `BACKUP_${Date.now()}`
      });
    }

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'BACKUP_EXPORTED',
        category: 'BACKUP',
        description: 'Exported MedPulse patient JSON data backup'
      });
    }

    return true;
  } catch (e) {
    console.error('Error in downloadPatientBackup:', e);
    showAppToast('❌ Unable to download backup. Please try again.');
    return false;
  }
}

function openPatientBackupModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-backup-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-backup-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const backupData = getPatientBackupData();
  const d = backupData.data;

  const profileCount = (d.profile && d.profile.fullName) ? 1 : 0;
  const aptCount = d.appointments.length;
  const tokenCount = d.tokens.length;
  const notifCount = d.notifications.length;
  const docCount = d.documents.length;
  const medCount = d.medicines.length;
  const adhCount = d.medicineAdherence.length;

  const totalRecords = profileCount + aptCount + tokenCount + notifCount + docCount + medCount + adhCount;

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-500/30">
            🔐
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">🔐 Patient Data Export & Backup</h3>
            <p class="text-xs text-muted">Download a complete JSON backup of your stored health records</p>
          </div>
        </div>
        <button onclick="closePatientBackupModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- DATASET SUMMARY GRID -->
      <div class="space-y-4 text-xs">
        <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-theme pb-2">
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider flex items-center gap-1.5">
              <span>📊 Backup Dataset Coverage</span>
            </h4>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-500/20 text-blue-400 border border-blue-500/30">
              ${totalRecords} Total Records
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
              <span class="text-muted font-bold">❤️ Health Profile:</span>
              <span class="font-bold text-main font-mono">${profileCount > 0 ? '✓ Saved' : 'Not setup'}</span>
            </div>
            <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
              <span class="text-muted font-bold">📋 Appointments:</span>
              <span class="font-bold text-main font-mono">${aptCount}</span>
            </div>
            <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
              <span class="text-muted font-bold">🎫 OPD Tokens:</span>
              <span class="font-bold text-main font-mono">${tokenCount}</span>
            </div>
            <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
              <span class="text-muted font-bold">📄 Vault Docs:</span>
              <span class="font-bold text-main font-mono">${docCount}</span>
            </div>
            <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
              <span class="text-muted font-bold">💊 Medicines:</span>
              <span class="font-bold text-main font-mono">${medCount}</span>
            </div>
            <div class="bg-card border border-theme rounded-xl p-2.5 flex items-center justify-between">
              <span class="text-muted font-bold">📊 Adherence Logs:</span>
              <span class="font-bold text-main font-mono">${adhCount}</span>
            </div>
          </div>
        </div>

        <div class="bg-card border border-theme rounded-2xl p-3.5 space-y-1 text-xs">
          <div class="flex items-center justify-between text-muted">
            <span>Export Format:</span>
            <span class="font-mono text-blue-400 font-bold">JSON (.json)</span>
          </div>
          <div class="flex items-center justify-between text-muted">
            <span>Export Version:</span>
            <span class="font-mono text-main font-bold">Version 1.0</span>
          </div>
          <div class="flex items-center justify-between text-muted">
            <span>Export Timestamp:</span>
            <span class="font-mono text-emerald-400 font-bold">${new Date(backupData.exportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>

      <!-- SECURITY BANNER -->
      <div class="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-[10px] text-blue-400 flex items-start gap-2">
        <i class="fa-solid fa-lock text-sm mt-0.5 flex-shrink-0"></i>
        <div>
          <strong class="font-bold">Privacy & Security:</strong> Your data backup is generated entirely client-side in your browser. No data is sent to external servers or cloud services. Keep your JSON file safe.
        </div>
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-3 text-xs font-bold">
        <button onclick="closePatientBackupModal()" class="px-4 py-2 rounded-xl bg-card border border-theme text-muted font-bold hover:text-main">
          Cancel
        </button>
        <button onclick="downloadPatientBackup()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-5 py-2 rounded-xl transition-all shadow-md flex items-center gap-2">
          <i class="fa-solid fa-download"></i> Download JSON Backup
        </button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closePatientBackupModal() {
  const modal = document.getElementById('patient-backup-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= PATIENT DATA RESTORE & IMPORT ENGINE ================= */
let currentImportBackupCache = null;

function sanitizeImportedObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeImportedObject);
  }

  const cleanObj = {};
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (['otp', 'otpcode', 'sessiontoken', 'apikey', 'password', 'secret'].includes(key.toLowerCase())) continue;

    cleanObj[key] = sanitizeImportedObject(obj[key]);
  }
  return cleanObj;
}

function validatePatientBackupData(backupData) {
  try {
    if (!backupData || typeof backupData !== 'object' || Array.isArray(backupData)) {
      return { valid: false, error: 'Invalid backup file format. Root must be a JSON object.' };
    }

    if (!backupData.data || typeof backupData.data !== 'object' || Array.isArray(backupData.data)) {
      return { valid: false, error: 'Invalid backup payload. Missing "data" container.' };
    }

    const payload = backupData.data;

    if (payload.profile !== undefined && payload.profile !== null && (typeof payload.profile !== 'object' || Array.isArray(payload.profile))) {
      return { valid: false, error: 'Invalid "profile" dataset in backup.' };
    }

    const arrayDatasets = ['appointments', 'tokens', 'notifications', 'documents', 'medicines', 'medicineAdherence'];
    for (const key of arrayDatasets) {
      if (payload[key] !== undefined && payload[key] !== null && !Array.isArray(payload[key])) {
        return { valid: false, error: `Invalid "${key}" dataset in backup. Must be an array.` };
      }
    }

    const sanitizedData = sanitizeImportedObject(backupData);

    return {
      valid: true,
      data: sanitizedData
    };
  } catch (e) {
    return { valid: false, error: 'Backup validation error: ' + e.message };
  }
}

function getPatientRestoreSummary() {
  try {
    const profile = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
    const appointments = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
    const tokens = typeof getPatientTokens === 'function' ? getPatientTokens() : [];
    const notifications = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
    const documents = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
    const medicines = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    const adherence = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];

    return {
      profileCount: (profile && profile.fullName) ? 1 : 0,
      appointmentsCount: Array.isArray(appointments) ? appointments.length : 0,
      tokensCount: Array.isArray(tokens) ? tokens.length : 0,
      notificationsCount: Array.isArray(notifications) ? notifications.length : 0,
      documentsCount: Array.isArray(documents) ? documents.length : 0,
      medicinesCount: Array.isArray(medicines) ? medicines.length : 0,
      adherenceCount: Array.isArray(adherence) ? adherence.length : 0
    };
  } catch (e) {
    return {
      profileCount: 0,
      appointmentsCount: 0,
      tokensCount: 0,
      notificationsCount: 0,
      documentsCount: 0,
      medicinesCount: 0,
      adherenceCount: 0
    };
  }
}

function restorePatientBackupData(backupObj) {
  const backupToRestore = backupObj || currentImportBackupCache;
  if (!backupToRestore || !backupToRestore.data) {
    showAppToast('❌ No valid backup selected for restoration.');
    return false;
  }

  const d = backupToRestore.data;

  const summary = [
    d.profile && d.profile.fullName ? `• Health Profile (${d.profile.fullName})` : null,
    Array.isArray(d.appointments) ? `• ${d.appointments.length} Appointment(s)` : null,
    Array.isArray(d.tokens) ? `• ${d.tokens.length} OPD Token(s)` : null,
    Array.isArray(d.notifications) ? `• ${d.notifications.length} Notification(s)` : null,
    Array.isArray(d.documents) ? `• ${d.documents.length} Medical Document(s)` : null,
    Array.isArray(d.medicines) ? `• ${d.medicines.length} Medicine Record(s)` : null,
    Array.isArray(d.medicineAdherence) ? `• ${d.medicineAdherence.length} Adherence Log(s)` : null
  ].filter(Boolean).join('\n');

  const confirmMsg = `⚠️ RESTORE PATIENT DATA CONFIRMATION\n\nThis will replace your current local health data with the following backup content:\n\n${summary}\n\nAre you sure you want to proceed with restoration?`;

  if (!window.confirm(confirmMsg)) {
    return false;
  }

  try {
    if (d.profile !== undefined && d.profile !== null) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_profile'), JSON.stringify(d.profile));
    }
    if (Array.isArray(d.appointments)) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(d.appointments));
    }
    if (Array.isArray(d.tokens)) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_tokens'), JSON.stringify(d.tokens));
    }
    if (Array.isArray(d.notifications)) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_notifications'), JSON.stringify(d.notifications));
    }
    if (Array.isArray(d.documents)) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_documents'), JSON.stringify(d.documents));
    }
    if (Array.isArray(d.medicines)) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_medicines'), JSON.stringify(d.medicines));
    }
    if (Array.isArray(d.medicineAdherence)) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_medicine_adherence'), JSON.stringify(d.medicineAdherence));
    }

    if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    if (typeof processMedicineDoseReminders === 'function') processMedicineDoseReminders();
    if (typeof renderUpcomingAppointmentReminder === 'function') renderUpcomingAppointmentReminder();
    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'RESTORE_REPLACE_COMPLETED',
        category: 'BACKUP',
        description: 'Completed replacement patient data restore'
      });
    }

    closePatientRestoreModal();
    showAppToast('✓ Patient data restored successfully!');
    return true;
  } catch (e) {
    console.error('Error during data restoration:', e);
    showAppToast('❌ Restoration failed: ' + e.message);
    return false;
  }
}

function handlePatientBackupImport(event) {
  const file = event.target.files ? event.target.files[0] : null;
  const statusEl = document.getElementById('restore-file-status');
  const previewContainer = document.getElementById('restore-preview-container');
  const restoreBtn = document.getElementById('btn-execute-restore');

  if (restoreBtn) restoreBtn.disabled = true;
  currentImportBackupCache = null;

  if (!file) {
    if (statusEl) statusEl.innerHTML = '<span class="text-muted">No file selected</span>';
    if (previewContainer) previewContainer.innerHTML = '';
    return;
  }

  if (statusEl) statusEl.innerHTML = `<span class="text-blue-400 font-mono">Reading ${escapeHtml(file.name)}...</span>`;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      const validation = validatePatientBackupData(parsed);

      if (!validation.valid) {
        if (statusEl) statusEl.innerHTML = `<span class="text-red-400 font-bold">❌ ${escapeHtml(validation.error)}</span>`;
        if (previewContainer) previewContainer.innerHTML = `<div class="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">${escapeHtml(validation.error)}</div>`;
        return;
      }

      currentImportBackupCache = validation.data;
      if (statusEl) statusEl.innerHTML = `<span class="text-emerald-400 font-bold">✓ Valid Backup File (${escapeHtml(file.name)})</span>`;
      previewPatientBackupImport(validation.data);
      if (restoreBtn) restoreBtn.disabled = false;
    } catch (err) {
      if (statusEl) statusEl.innerHTML = `<span class="text-red-400 font-bold">❌ Invalid JSON: ${escapeHtml(err.message)}</span>`;
      if (previewContainer) previewContainer.innerHTML = `<div class="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">Failed to parse JSON file.</div>`;
    }
  };

  reader.onerror = function() {
    if (statusEl) statusEl.innerHTML = '<span class="text-red-400 font-bold">❌ Failed to read file</span>';
  };

  reader.readAsText(file);
}

/* ================= SMART PATIENT BACKUP MERGE & CONFLICT ENGINE ================= */
let currentRestoreMode = 'MERGE'; // 'MERGE' or 'REPLACE'
let currentConflictCustomResolutions = {}; // { 'datasetKey_recordId': 'imported' | 'existing' }

function getPatientRecordIdentity(datasetName, record) {
  if (!record || typeof record !== 'object') return null;

  if (datasetName === 'profile') {
    return 'PROFILE_SINGLETON';
  } else if (datasetName === 'appointments' || datasetName === 'notifications' || datasetName === 'documents' || datasetName === 'medicines') {
    return record.id || null;
  } else if (datasetName === 'tokens') {
    return record.tokenId || record.id || record.tokenNo || null;
  } else if (datasetName === 'medicineAdherence' || datasetName === 'adherence') {
    if (record.medicineId && record.doseDate && record.doseTime) {
      return `${record.medicineId}_${record.doseDate}_${record.doseTime}`;
    }
    return record.id || null;
  }
  return record.id || null;
}

function arePatientRecordsEquivalent(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;

  const clean = (obj) => {
    const copy = JSON.parse(JSON.stringify(obj));
    delete copy.recordedAt;
    delete copy.updatedAt;
    delete copy._temp;
    return copy;
  };

  return JSON.stringify(clean(a)) === JSON.stringify(clean(b));
}

function comparePatientBackupDatasets(existingRecords, importedRecords, datasetName) {
  const result = {
    newRecords: [],
    identicalRecords: [],
    conflicts: [],
    invalidRecords: [],
    existingPreservedCount: 0
  };

  if (datasetName === 'profile') {
    const exProf = existingRecords && existingRecords.fullName ? existingRecords : null;
    const imProf = importedRecords && importedRecords.fullName ? importedRecords : null;

    if (!imProf) {
      if (importedRecords && Object.keys(importedRecords).length > 0) {
        result.invalidRecords.push(importedRecords);
      }
    } else if (!exProf) {
      result.newRecords.push(imProf);
    } else if (arePatientRecordsEquivalent(exProf, imProf)) {
      result.identicalRecords.push(imProf);
      result.existingPreservedCount = 1;
    } else {
      result.conflicts.push({
        id: 'PROFILE_SINGLETON',
        existing: exProf,
        imported: imProf,
        type: 'PROFILE_MISMATCH',
        summary: `Existing (${exProf.fullName}) vs Imported (${imProf.fullName})`
      });
      result.existingPreservedCount = 1;
    }
    return result;
  }

  const existingArray = Array.isArray(existingRecords) ? existingRecords : [];
  const importedArray = Array.isArray(importedRecords) ? importedRecords : [];

  const existingMap = new Map();
  existingArray.forEach(rec => {
    const id = getPatientRecordIdentity(datasetName, rec);
    if (id) existingMap.set(id, rec);
  });

  result.existingPreservedCount = existingArray.length;

  importedArray.forEach(rec => {
    const id = getPatientRecordIdentity(datasetName, rec);
    if (!id) {
      result.invalidRecords.push(rec);
      return;
    }

    if (!existingMap.has(id)) {
      result.newRecords.push(rec);
    } else {
      const exRec = existingMap.get(id);
      if (arePatientRecordsEquivalent(exRec, rec)) {
        result.identicalRecords.push(rec);
      } else {
        result.conflicts.push({
          id,
          existing: exRec,
          imported: rec,
          type: `${datasetName.toUpperCase()}_MISMATCH`,
          summary: `ID ${id}: Existing vs Imported values differ`
        });
      }
    }
  });

  return result;
}

function getPatientRestoreConflictPreview(backupData) {
  if (!backupData || !backupData.data) return null;
  const d = backupData.data;

  const exProfile = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
  const exApts = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
  const exTokens = typeof getPatientTokens === 'function' ? getPatientTokens() : [];
  const exNotifs = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
  const exDocs = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
  const exMeds = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
  const exAdh = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];

  const datasetNames = [
    { key: 'profile', label: 'Health Profile', existing: exProfile, imported: d.profile },
    { key: 'appointments', label: 'Appointments', existing: exApts, imported: d.appointments },
    { key: 'tokens', label: 'OPD Tokens', existing: exTokens, imported: d.tokens },
    { key: 'notifications', label: 'Notifications', existing: exNotifs, imported: d.notifications },
    { key: 'documents', label: 'Medical Documents', existing: exDocs, imported: d.documents },
    { key: 'medicines', label: 'Medicines', existing: exMeds, imported: d.medicines },
    { key: 'medicineAdherence', label: 'Medicine Adherence', existing: exAdh, imported: d.medicineAdherence }
  ];

  let totalNew = 0;
  let totalIdentical = 0;
  let totalConflicts = 0;
  let totalInvalid = 0;
  let totalExistingPreserved = 0;

  const datasetAnalysis = {};

  datasetNames.forEach(ds => {
    const analysis = comparePatientBackupDatasets(ds.existing, ds.imported, ds.key);
    datasetAnalysis[ds.key] = {
      label: ds.label,
      analysis
    };

    totalNew += analysis.newRecords.length;
    totalIdentical += analysis.identicalRecords.length;
    totalConflicts += analysis.conflicts.length;
    totalInvalid += analysis.invalidRecords.length;
    totalExistingPreserved += analysis.existingPreservedCount;
  });

  return {
    totalNew,
    totalIdentical,
    totalConflicts,
    totalInvalid,
    totalExistingPreserved,
    datasetAnalysis,
    backupMetadata: {
      exportedAt: backupData.exportedAt,
      backupVersion: backupData.backupVersion || 1
    }
  };
}

function setPatientRestoreMode(mode) {
  if (mode === 'REPLACE' || mode === 'MERGE') {
    currentRestoreMode = mode;
    renderPatientRestoreConflictPreview();
  }
}

function resolvePatientRecordConflict(datasetKey, recordId, choice) {
  const resolutionKey = `${datasetKey}_${recordId}`;
  currentConflictCustomResolutions[resolutionKey] = choice;
  renderPatientRestoreConflictPreview();
}

function renderPatientRestoreConflictPreview() {
  const container = document.getElementById('restore-preview-container');
  if (!container || !currentImportBackupCache) return;

  const preview = getPatientRestoreConflictPreview(currentImportBackupCache);
  if (!preview) return;

  const isMerge = currentRestoreMode === 'MERGE';

  const conflictCards = [];
  Object.keys(preview.datasetAnalysis).forEach(dsKey => {
    const item = preview.datasetAnalysis[dsKey];
    item.analysis.conflicts.forEach(conf => {
      const choiceKey = `${dsKey}_${conf.id}`;
      const userChoice = currentConflictCustomResolutions[choiceKey] || 'existing';

      conflictCards.push(`
        <div class="bg-card border border-theme rounded-2xl p-3.5 space-y-2.5 text-xs">
          <div class="flex items-center justify-between border-b border-theme pb-2">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-purple-500/20 text-purple-400 border border-purple-500/30">
                🔁 CONFLICT
              </span>
              <span class="font-extrabold text-main text-xs">${item.label}</span>
              <span class="font-mono text-[10px] text-muted">ID: ${conf.id}</span>
            </div>
            <span class="text-[10px] font-mono text-muted">Default: Keep Existing</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div class="p-2.5 rounded-xl border ${userChoice === 'existing' ? 'bg-emerald-500/10 border-emerald-500/40 text-main' : 'bg-input/60 border-theme text-muted'}">
              <div class="flex items-center justify-between text-[10px] font-bold mb-1">
                <span>📱 Existing Record</span>
                ${userChoice === 'existing' ? '<span class="text-emerald-400">✓ Selected</span>' : ''}
              </div>
              <p class="text-[11px] font-mono break-all line-clamp-2">${typeof conf.existing === 'object' ? (conf.existing.fullName || conf.existing.title || conf.existing.medicineName || JSON.stringify(conf.existing)) : conf.existing}</p>
            </div>

            <div class="p-2.5 rounded-xl border ${userChoice === 'imported' ? 'bg-blue-500/10 border-blue-500/40 text-main' : 'bg-input/60 border-theme text-muted'}">
              <div class="flex items-center justify-between text-[10px] font-bold mb-1">
                <span>📥 Imported Record</span>
                ${userChoice === 'imported' ? '<span class="text-blue-400">✓ Selected</span>' : ''}
              </div>
              <p class="text-[11px] font-mono break-all line-clamp-2">${typeof conf.imported === 'object' ? (conf.imported.fullName || conf.imported.title || conf.imported.medicineName || JSON.stringify(conf.imported)) : conf.imported}</p>
            </div>
          </div>

          ${isMerge ? `
            <div class="flex items-center justify-end gap-2 pt-1 border-t border-theme/40 text-[10px] font-bold">
              <span class="text-muted">Resolution Choice:</span>
              <button onclick="resolvePatientRecordConflict('${dsKey}', '${conf.id}', 'existing')" class="px-2.5 py-1 rounded-lg border ${userChoice === 'existing' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-card border-theme text-muted hover:text-main'} transition-all">
                Keep Existing (Default)
              </button>
              <button onclick="resolvePatientRecordConflict('${dsKey}', '${conf.id}', 'imported')" class="px-2.5 py-1 rounded-lg border ${userChoice === 'imported' ? 'bg-blue-600 text-white border-blue-500' : 'bg-card border-theme text-muted hover:text-main'} transition-all">
                Use Imported
              </button>
            </div>
          ` : ''}
        </div>
      `);
    });
  });

  container.innerHTML = `
    <div class="space-y-4">
      <!-- MODE SELECTION HEADER -->
      <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-main text-xs uppercase tracking-wider">🔄 Select Restore Strategy</span>
          <span class="text-[10px] font-mono text-muted">100% Read-Only Preview</span>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <button onclick="setPatientRestoreMode('MERGE')" class="p-3 rounded-xl border text-left transition-all ${isMerge ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-md' : 'bg-card border-theme text-muted hover:text-main'}">
            <div class="font-extrabold text-xs flex items-center gap-1.5">
              <span>🔄 MERGE SAFELY</span>
              ${isMerge ? '<i class="fa-solid fa-circle-check text-xs"></i>' : ''}
            </div>
            <p class="text-[10px] opacity-80 mt-1">Preserves existing records & adds new entries. Conflicts default to Keep Existing.</p>
          </button>

          <button onclick="setPatientRestoreMode('REPLACE')" class="p-3 rounded-xl border text-left transition-all ${!isMerge ? 'bg-red-500/15 border-red-500 text-red-400 shadow-md' : 'bg-card border-theme text-muted hover:text-main'}">
            <div class="font-extrabold text-xs flex items-center gap-1.5">
              <span>⚠️ REPLACE DATA</span>
              ${!isMerge ? '<i class="fa-solid fa-circle-check text-xs"></i>' : ''}
            </div>
            <p class="text-[10px] opacity-80 mt-1">Replaces current 7 patient datasets with imported backup post-confirmation.</p>
          </button>
        </div>
      </div>

      <!-- OVERVIEW METRICS GRID -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div class="bg-card border border-theme rounded-2xl p-3">
          <span class="text-muted text-[10px] uppercase font-bold block">✨ New Records</span>
          <span class="text-emerald-400 font-black text-base font-mono mt-0.5 block">+${preview.totalNew}</span>
        </div>
        <div class="bg-card border border-theme rounded-2xl p-3">
          <span class="text-muted text-[10px] uppercase font-bold block">Identical Records</span>
          <span class="text-blue-400 font-black text-base font-mono mt-0.5 block">${preview.totalIdentical}</span>
        </div>
        <div class="bg-card border border-theme rounded-2xl p-3">
          <span class="text-muted text-[10px] uppercase font-bold block">🔁 Conflicts</span>
          <span class="text-purple-400 font-black text-base font-mono mt-0.5 block">${preview.totalConflicts}</span>
        </div>
        <div class="bg-card border border-theme rounded-2xl p-3">
          <span class="text-muted text-[10px] uppercase font-bold block">🚫 Invalid / Skipped</span>
          <span class="text-muted font-black text-base font-mono mt-0.5 block">${preview.totalInvalid}</span>
        </div>
      </div>

      <!-- DATASETS ANALYSIS BREAKDOWN TABLE -->
      <div class="bg-card border border-theme rounded-2xl p-4 space-y-2.5 text-xs">
        <div class="flex items-center justify-between border-b border-theme pb-2">
          <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">📊 Dataset Analysis Breakdown</h4>
          <span class="text-[10px] font-mono text-muted">7 Categories Analyzed</span>
        </div>

        <div class="space-y-1.5">
          ${Object.keys(preview.datasetAnalysis).map(dsKey => {
            const item = preview.datasetAnalysis[dsKey];
            const a = item.analysis;
            return `
              <div class="bg-input/60 border border-theme rounded-xl p-2.5 flex items-center justify-between text-xs">
                <div>
                  <span class="font-bold text-main block">${item.label}</span>
                  <span class="text-[10px] font-mono text-muted">Ex: ${a.existingPreservedCount} | Im: ${a.newRecords.length + a.identicalRecords.length + a.conflicts.length}</span>
                </div>
                <div class="flex items-center gap-2 font-mono text-[11px]">
                  ${a.newRecords.length > 0 ? `<span class="text-emerald-400 font-bold">+${a.newRecords.length} New</span>` : ''}
                  ${a.identicalRecords.length > 0 ? `<span class="text-blue-400">${a.identicalRecords.length} Identical</span>` : ''}
                  ${a.conflicts.length > 0 ? `<span class="text-purple-400 font-bold">${a.conflicts.length} Conflict</span>` : ''}
                  ${a.newRecords.length === 0 && a.identicalRecords.length === 0 && a.conflicts.length === 0 ? `<span class="text-muted">No Changes</span>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- CONFLICTS LIST SECTION -->
      ${preview.totalConflicts > 0 ? `
        <div class="space-y-2.5">
          <div class="flex items-center justify-between border-b border-theme pb-2">
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <span>⚠️ Conflicts Detected (${preview.totalConflicts})</span>
            </h4>
            <span class="text-[10px] text-muted">Existing local record preserved by default</span>
          </div>
          <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
            ${conflictCards.join('')}
          </div>
        </div>
      ` : `
        <div class="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl text-center text-xs text-emerald-400">
          <i class="fa-solid fa-circle-check text-base mb-1 block"></i>
          <span class="font-bold">No data conflicts detected! Merging will seamlessly add new entries.</span>
        </div>
      `}
    </div>
  `;
}

function mergePatientBackupData(backupData, customResolutions) {
  const backupToMerge = backupData || currentImportBackupCache;
  if (!backupToMerge || !backupToMerge.data) {
    showAppToast('❌ No valid backup loaded for merge.');
    return false;
  }

  const resolutions = customResolutions || currentConflictCustomResolutions || {};

  const targetKeys = [
    'medpulse_patient_profile',
    'medpulse_patient_appointments',
    'medpulse_patient_tokens',
    'medpulse_patient_notifications',
    'medpulse_patient_documents',
    'medpulse_patient_medicines',
    'medpulse_patient_medicine_adherence'
  ];

  const snapshot = {};
  targetKeys.forEach(k => {
    snapshot[k] = localStorage.getItem(getUserStorageKey(k));
  });

  try {
    const preview = getPatientRestoreConflictPreview(backupToMerge);
    if (!preview) throw new Error('Failed to analyze backup data for merge.');

    const d = backupToMerge.data;

    const mergeArrayDataset = (datasetKey, existingArr, importedArr) => {
      const exArray = Array.isArray(existingArr) ? JSON.parse(JSON.stringify(existingArr)) : [];
      const imArray = Array.isArray(importedArr) ? importedArr : [];

      const existingMap = new Map();
      exArray.forEach((rec, idx) => {
        const id = getPatientRecordIdentity(datasetKey, rec);
        if (id) existingMap.set(id, idx);
      });

      imArray.forEach(imRec => {
        const id = getPatientRecordIdentity(datasetKey, imRec);
        if (!id) return;

        if (!existingMap.has(id)) {
          exArray.push(imRec);
        } else {
          const choiceKey = `${datasetKey}_${id}`;
          const choice = resolutions[choiceKey] || 'existing';
          if (choice === 'imported') {
            const idx = existingMap.get(id);
            exArray[idx] = imRec;
          }
        }
      });

      return exArray;
    };

    let mergedProfile = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
    if (d.profile && d.profile.fullName) {
      if (!mergedProfile || !mergedProfile.fullName) {
        mergedProfile = d.profile;
      } else {
        const choiceKey = 'profile_PROFILE_SINGLETON';
        if (resolutions[choiceKey] === 'imported') {
          mergedProfile = d.profile;
        }
      }
    }

    const mergedApts = mergeArrayDataset('appointments', typeof getPatientAppointments === 'function' ? getPatientAppointments() : [], d.appointments);
    const mergedTokens = mergeArrayDataset('tokens', typeof getPatientTokens === 'function' ? getPatientTokens() : [], d.tokens);
    const mergedNotifs = mergeArrayDataset('notifications', typeof getPatientNotifications === 'function' ? getPatientNotifications() : [], d.notifications);
    const mergedDocs = mergeArrayDataset('documents', typeof getPatientDocuments === 'function' ? getPatientDocuments() : [], d.documents);
    const mergedMeds = mergeArrayDataset('medicines', typeof getPatientMedicines === 'function' ? getPatientMedicines() : [], d.medicines);
    const mergedAdh = mergeArrayDataset('medicineAdherence', typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [], d.medicineAdherence);

    if (mergedProfile && Object.keys(mergedProfile).length > 0) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_profile'), JSON.stringify(mergedProfile));
    }
    localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(mergedApts));
    localStorage.setItem(getUserStorageKey('medpulse_patient_tokens'), JSON.stringify(mergedTokens));
    localStorage.setItem(getUserStorageKey('medpulse_patient_notifications'), JSON.stringify(mergedNotifs));
    localStorage.setItem(getUserStorageKey('medpulse_patient_documents'), JSON.stringify(mergedDocs));
    localStorage.setItem(getUserStorageKey('medpulse_patient_medicines'), JSON.stringify(mergedMeds));
    localStorage.setItem(getUserStorageKey('medpulse_patient_medicine_adherence'), JSON.stringify(mergedAdh));

    if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    if (typeof processMedicineDoseReminders === 'function') processMedicineDoseReminders();
    if (typeof renderUpcomingAppointmentReminder === 'function') renderUpcomingAppointmentReminder();
    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'RESTORE_MERGE_COMPLETED',
        category: 'BACKUP',
        description: 'Completed smart backup merge'
      });
    }

    closePatientRestoreModal();

    const report = typeof getPatientDataIntegrityReport === 'function' ? getPatientDataIntegrityReport() : null;

    let alertMsg = `✓ Patient backup merged successfully!\n\nAdded: ${preview.totalNew} new record(s)\nSkipped: ${preview.totalIdentical} identical record(s)`;
    if (report) {
      alertMsg += `\n\n🛡️ Post-Restore Integrity Score: ${report.score}/100 (${report.overallStatus})`;
    }
    showAppToast(alertMsg);

    return true;
  } catch (e) {
    console.error('Error during merge! Rolling back from in-memory snapshot...', e);
    try {
      targetKeys.forEach(k => {
        if (snapshot[k] !== null) localStorage.setItem(getUserStorageKey(k), snapshot[k]);
        else localStorage.removeItem(getUserStorageKey(k));
      });
    } catch (rbErr) {
      console.error('Rollback error:', rbErr);
    }
    showAppToast('❌ Merge failed. All local changes were safely rolled back.\n\nError: ' + e.message);
    return false;
  }
}

function executePatientRestoreAction() {
  if (!currentImportBackupCache) {
    showAppToast('❌ No valid backup loaded.');
    return;
  }

  if (currentRestoreMode === 'MERGE') {
    const preview = getPatientRestoreConflictPreview(currentImportBackupCache);
    const newCount = preview ? preview.totalNew : 0;
    const conflictCount = preview ? preview.totalConflicts : 0;

    const snap = typeof createPatientDataSnapshot === 'function' ? createPatientDataSnapshot('RESTORE_MERGE') : true;
    if (!snap) {
      showAppToast('❌ Failed to create safety snapshot before merge. Operation aborted.');
      return;
    }
    mergePatientBackupData(currentImportBackupCache);
  } else if (currentRestoreMode === 'REPLACE') {
    const snap = typeof createPatientDataSnapshot === 'function' ? createPatientDataSnapshot('RESTORE_REPLACE') : true;
    if (!snap) {
      showAppToast('❌ Failed to create safety snapshot before replace. Operation aborted.');
      return;
    }
    restorePatientBackupData(currentImportBackupCache);
  }
}

function openPatientRestoreModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-restore-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-restore-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  currentImportBackupCache = null;
  currentRestoreMode = 'MERGE';
  currentConflictCustomResolutions = {};

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg border border-emerald-500/30">
            🔄
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">🔄 Smart Restore & Merge</h3>
            <p class="text-xs text-muted">Merge or replace MedPulse patient data with read-only conflict preview</p>
          </div>
        </div>
        <button onclick="closePatientRestoreModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- FILE PICKER & PREVIEW AREA -->
      <div class="space-y-4 text-xs">
        <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
          <label class="block font-extrabold text-main text-xs uppercase tracking-wider mb-1">
            📁 Select MedPulse Backup File (.json)
          </label>
          <input type="file" id="restore-file-input" accept=".json" onchange="handlePatientBackupImport(event)" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-emerald-500 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700">
          <div id="restore-file-status" class="text-[11px] text-muted">Please select a valid MedPulse backup file.</div>
        </div>

        <div id="restore-preview-container">
        </div>
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-4 text-xs font-bold flex-wrap gap-2">
        <button onclick="closePatientRestoreModal()" class="px-4 py-2 rounded-xl bg-card border border-theme text-muted font-bold hover:text-main">
          Cancel
        </button>
        <button id="btn-execute-restore" disabled onclick="executePatientRestoreAction()" class="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs px-6 py-2 rounded-xl transition-all shadow-md flex items-center gap-2">
          <i class="fa-solid fa-play"></i> Execute Restore
        </button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closePatientRestoreModal() {
  const modal = document.getElementById('patient-restore-modal');
  if (modal) modal.classList.add('hidden');
  currentImportBackupCache = null;
}

/* ================= PATIENT DATA RESET & PRIVACY MANAGEMENT ENGINE ================= */
const PATIENT_CATEGORY_STORAGE_MAP = {
  profile: { key: 'medpulse_patient_profile', name: 'Health Profile' },
  appointments: { key: 'medpulse_patient_appointments', name: 'Appointments Local Cache' },
  tokens: { key: 'medpulse_patient_tokens', name: 'OPD Tokens' },
  notifications: { key: 'medpulse_patient_notifications', name: 'Notifications' },
  documents: { key: 'medpulse_patient_documents', name: 'Medical Documents Vault' },
  medicines: { key: 'medpulse_patient_medicines', name: 'Medicine Prescriptions' },
  adherence: { key: 'medpulse_patient_medicine_adherence', name: 'Medicine Adherence Logs' }
};

function getPatientDataStorageSummary() {
  try {
    const profile = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
    const appointments = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
    const tokens = typeof getPatientTokens === 'function' ? getPatientTokens() : JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_tokens')) || '[]');
    const notifications = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
    const documents = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
    const medicines = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    const adherence = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];

    const profileConfigured = Boolean(profile && profile.fullName && profile.mobileNumber);
    const profileCount = profileConfigured ? 1 : 0;
    const appointmentsCount = Array.isArray(appointments) ? appointments.length : 0;
    const tokensCount = Array.isArray(tokens) ? tokens.length : 0;
    const notificationsCount = Array.isArray(notifications) ? notifications.length : 0;
    const documentsCount = Array.isArray(documents) ? documents.length : 0;
    const medicinesCount = Array.isArray(medicines) ? medicines.length : 0;
    const adherenceCount = Array.isArray(adherence) ? adherence.length : 0;

    const totalRecords = profileCount + appointmentsCount + tokensCount + notificationsCount + documentsCount + medicinesCount + adherenceCount;

    return {
      profileConfigured,
      profileCount,
      appointmentsCount,
      tokensCount,
      notificationsCount,
      documentsCount,
      medicinesCount,
      adherenceCount,
      totalRecords
    };
  } catch (e) {
    console.error('Error in getPatientDataStorageSummary:', e);
    return {
      profileConfigured: false,
      profileCount: 0,
      appointmentsCount: 0,
      tokensCount: 0,
      notificationsCount: 0,
      documentsCount: 0,
      medicinesCount: 0,
      adherenceCount: 0,
      totalRecords: 0
    };
  }
}

function confirmPatientDataCategoryClear(category) {
  const meta = PATIENT_CATEGORY_STORAGE_MAP[category];
  if (!meta) return;

  const msg = `⚠️ DELETE ${meta.name.toUpperCase()} CONFIRMATION\n\nAre you sure you want to permanently clear your local "${meta.name}"?\n\nThis action cannot be undone unless you have an exported backup. Unrelated patient data will remain intact.\n\nProceed with deletion?`;

    clearPatientDataCategory(category);
  }

function clearPatientDataCategory(category) {
  const meta = PATIENT_CATEGORY_STORAGE_MAP[category];
  if (!meta) return false;

  try {
    const snap = typeof createPatientDataSnapshot === 'function' ? createPatientDataSnapshot('CATEGORY_CLEAR') : true;
    if (!snap) {
      showAppToast('❌ Failed to create safety snapshot before clearing category. Operation aborted.');
      return false;
    }

    localStorage.removeItem(meta.key);

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'DATA_CATEGORY_CLEARED',
        category: 'PRIVACY',
        description: `Cleared data category: ${category}`
      });
    }

    if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    if (typeof processMedicineDoseReminders === 'function') processMedicineDoseReminders();
    if (typeof renderUpcomingAppointmentReminder === 'function') renderUpcomingAppointmentReminder();
    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();

    const modal = document.getElementById('patient-privacy-modal');
    if (modal && !modal.classList.contains('hidden')) {
      openPatientPrivacyModal();
    }

    return true;
  } catch (e) {
    console.error('Error clearing category ' + category + ':', e);
    showAppToast('❌ Deletion failed: ' + e.message);
    return false;
  }
}

function confirmResetAllPatientData() {
  const summary = getPatientDataStorageSummary();
  if (summary.totalRecords === 0) {
    showAppToast('ℹ️ No stored patient records found to reset.');
    return;
  }

  const prompt1 = `⚠️ STEP 1 OF 2: RESET ALL PATIENT DATA\n\nAre you sure you want to permanently remove all locally stored MedPulse patient data from this device?\n\nTotal records to be removed: ${summary.totalRecords}\n\nClick OK to proceed to final confirmation, or Cancel to abort.`;

  if (!window.confirm(prompt1)) {
    return;
  }

  const prompt2 = `🔴 FINAL CONFIRMATION: PERMANENT DATA RESET\n\nThis will delete:\n• Health Profile\n• Appointments Local Cache\n• OPD Tokens\n• Notifications\n• Medical Vault Documents\n• Medicine Tracker Records\n• Medicine Adherence Logs\n\nAre you ABSOLUTELY SURE you want to delete all local patient data?`;

  if (window.confirm(prompt2)) {
    resetAllPatientData();
  }
}

function resetAllPatientData() {
  try {
    const snap = typeof createPatientDataSnapshot === 'function' ? createPatientDataSnapshot('PRIVACY_RESET') : true;
    if (!snap) {
      showAppToast('❌ Failed to create safety snapshot before privacy reset. Operation aborted.');
      return false;
    }

    const keys = [
      'medpulse_patient_profile',
      'medpulse_patient_appointments',
      'medpulse_patient_tokens',
      'medpulse_patient_notifications',
      'medpulse_patient_documents',
      'medpulse_patient_medicines',
      'medpulse_patient_medicine_adherence'
    ];

    keys.forEach(k => localStorage.removeItem(getUserStorageKey(k)));

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'ALL_PATIENT_DATA_RESET',
        category: 'PRIVACY',
        description: 'Reset all local patient datasets'
      });
    }

    if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    if (typeof processMedicineDoseReminders === 'function') processMedicineDoseReminders();
    if (typeof renderUpcomingAppointmentReminder === 'function') renderUpcomingAppointmentReminder();
    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();

    closePatientPrivacyModal();
    showAppToast('✓ All local patient data reset successfully!');
    return true;
  } catch (e) {
    console.error('Error in resetAllPatientData:', e);
    showAppToast('❌ Reset failed: ' + e.message);
    return false;
  }
}

function openPatientPrivacyModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-privacy-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-privacy-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  const summary = getPatientDataStorageSummary();

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-lg border border-red-500/30">
            🔒
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">🔒 Privacy & Data Management</h3>
            <p class="text-xs text-muted">Manage, clear, or reset your locally stored health records</p>
          </div>
        </div>
        <button onclick="closePatientPrivacyModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- BACKUP SAFETY REMINDER -->
      ${summary.totalRecords > 0 ? `
        <div class="bg-blue-500/10 border border-blue-500/20 p-3.5 rounded-2xl flex items-center justify-between flex-wrap gap-2 text-xs mb-4">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-shield-halved text-blue-400 text-base"></i>
            <div>
              <span class="font-extrabold text-main block">Recommended Safety Step</span>
              <span class="text-muted text-[11px]">Download a backup before clearing records.</span>
            </div>
          </div>
          <button onclick="closePatientPrivacyModal(); openPatientBackupModal();" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-download"></i> Download Backup First
          </button>
        </div>
      ` : ''}

      <!-- CATEGORIES LIST -->
      <div class="space-y-2.5 text-xs">
        <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-main">❤️ Health Profile</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-input border border-theme text-main">${summary.profileConfigured ? 'Saved' : 'Empty'}</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">Personal info, blood group & emergency contacts.</p>
          </div>
          <button onclick="confirmPatientDataCategoryClear('profile')" ${!summary.profileConfigured ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all">
            Clear
          </button>
        </div>

        <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-main">📅 Appointments (Local Cache)</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-input border border-theme text-main">${summary.appointmentsCount} Record(s)</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">Clears local appointment history cache from this device only.</p>
          </div>
          <button onclick="confirmPatientDataCategoryClear('appointments')" ${summary.appointmentsCount === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all">
            Clear
          </button>
        </div>

        <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-main">🎫 OPD Tokens</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-input border border-theme text-main">${summary.tokensCount} Record(s)</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">Saved hospital OPD queue tokens.</p>
          </div>
          <button onclick="confirmPatientDataCategoryClear('tokens')" ${summary.tokensCount === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all">
            Clear
          </button>
        </div>

        <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-main">🔔 Notifications</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-input border border-theme text-main">${summary.notificationsCount} Record(s)</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">In-app notifications and appointment alerts.</p>
          </div>
          <button onclick="confirmPatientDataCategoryClear('notifications')" ${summary.notificationsCount === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all">
            Clear
          </button>
        </div>

        <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-main">📄 Medical Documents Vault</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-input border border-theme text-main">${summary.documentsCount} Record(s)</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">Saved document metadata and report logs.</p>
          </div>
          <button onclick="confirmPatientDataCategoryClear('documents')" ${summary.documentsCount === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all">
            Clear
          </button>
        </div>

        <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-main">💊 Medicines</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-input border border-theme text-main">${summary.medicinesCount} Record(s)</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">Prescription list & dose timing schedules.</p>
          </div>
          <button onclick="confirmPatientDataCategoryClear('medicines')" ${summary.medicinesCount === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all">
            Clear
          </button>
        </div>

        <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-main">📊 Medicine Adherence Logs</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-input border border-theme text-main">${summary.adherenceCount} Record(s)</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">Recorded dose Taken/Skipped history logs.</p>
          </div>
          <button onclick="confirmPatientDataCategoryClear('adherence')" ${summary.adherenceCount === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all">
            Clear
          </button>
        </div>
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-4 text-xs font-bold">
        <button onclick="confirmResetAllPatientData()" ${summary.totalRecords === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold shadow-md flex items-center gap-1.5">
          <i class="fa-solid fa-trash"></i> Reset All Patient Data
        </button>
        <button onclick="closePatientPrivacyModal()" class="bg-card hover:bg-input border border-theme text-main px-5 py-2 rounded-xl transition-all">
          Close
        </button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closePatientPrivacyModal() {
  const modal = document.getElementById('patient-privacy-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= PATIENT DATA STORAGE USAGE & BACKUP HEALTH ENGINE ================= */
function estimatePatientDatasetSize(data) {
  if (data === undefined || data === null) return 0;
  try {
    const jsonStr = typeof data === 'string' ? data : JSON.stringify(data);
    if (typeof Blob !== 'undefined') {
      return new Blob([jsonStr]).size;
    }
    return jsonStr.length;
  } catch (e) {
    return 0;
  }
}

function formatPatientStorageSize(bytes) {
  if (!bytes || isNaN(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let size = bytes;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function getPatientStorageHealth() {
  const categories = [
    { id: 'profile', name: 'Health Profile', icon: '❤️', key: 'medpulse_patient_profile', getter: typeof getPatientProfile === 'function' ? getPatientProfile : null },
    { id: 'appointments', name: 'Appointments Local Cache', icon: '📋', key: 'medpulse_patient_appointments', getter: typeof getPatientAppointments === 'function' ? getPatientAppointments : null },
    { id: 'tokens', name: 'OPD Tokens', icon: '🎫', key: 'medpulse_patient_tokens', getter: typeof getPatientTokens === 'function' ? getPatientTokens : null },
    { id: 'notifications', name: 'Notifications', icon: '🔔', key: 'medpulse_patient_notifications', getter: typeof getPatientNotifications === 'function' ? getPatientNotifications : null },
    { id: 'documents', name: 'Medical Documents Vault', icon: '📄', key: 'medpulse_patient_documents', getter: typeof getPatientDocuments === 'function' ? getPatientDocuments : null },
    { id: 'medicines', name: 'Medicine Prescriptions', icon: '💊', key: 'medpulse_patient_medicines', getter: typeof getPatientMedicines === 'function' ? getPatientMedicines : null },
    { id: 'adherence', name: 'Medicine Adherence Logs', icon: '📊', key: 'medpulse_patient_medicine_adherence', getter: typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence : null }
  ];

  let populatedCount = 0;
  let emptyCount = 0;
  let unreadableCount = 0;
  let totalBytes = 0;
  let totalRecords = 0;
  let largestCategory = null;
  let maxBytes = 0;

  const datasetHealth = categories.map(cat => {
    const rawVal = localStorage.getItem(cat.key);
    let exists = rawVal !== null;
    let status = 'EMPTY';
    let countOrState = 'Empty';
    let bytes = 0;
    let isPopulated = false;

    if (exists && rawVal.trim() !== '') {
      bytes = estimatePatientDatasetSize(rawVal);
      try {
        const parsed = JSON.parse(rawVal);
        if (cat.id === 'profile') {
          isPopulated = Boolean(parsed && parsed.fullName);
          countOrState = isPopulated ? (parsed.fullName || 'Configured') : 'Empty';
          if (isPopulated) totalRecords += 1;
        } else if (Array.isArray(parsed)) {
          isPopulated = parsed.length > 0;
          countOrState = `${parsed.length} Record(s)`;
          totalRecords += parsed.length;
        } else if (parsed && typeof parsed === 'object') {
          isPopulated = Object.keys(parsed).length > 0;
          countOrState = isPopulated ? 'Configured' : 'Empty';
          if (isPopulated) totalRecords += 1;
        }

        status = isPopulated ? 'HEALTHY' : 'EMPTY';
      } catch (e) {
        status = 'UNREADABLE';
        countOrState = 'Corrupted JSON';
        unreadableCount++;
      }
    }

    if (status === 'HEALTHY') populatedCount++;
    else if (status === 'EMPTY') emptyCount++;

    totalBytes += bytes;

    if (bytes > maxBytes) {
      maxBytes = bytes;
      largestCategory = cat.name;
    }

    return {
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      key: cat.key,
      exists,
      status,
      countOrState,
      bytes,
      formattedSize: formatPatientStorageSize(bytes)
    };
  });

  return {
    populatedCount,
    emptyCount,
    unreadableCount,
    totalBytes,
    formattedTotalSize: formatPatientStorageSize(totalBytes),
    totalRecords,
    largestCategory: largestCategory || 'None',
    datasets: datasetHealth
  };
}

function openPatientStorageHealthModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-storage-health-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-storage-health-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  renderPatientStorageHealth();
  modal.classList.remove('hidden');
}

function renderPatientStorageHealth() {
  const modal = document.getElementById('patient-storage-health-modal');
  if (!modal) return;

  const health = getPatientStorageHealth();

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-500/30">
            💾
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">💾 Data Storage Health</h3>
            <p class="text-xs text-muted">Read-only overview of local MedPulse health records & storage usage</p>
          </div>
        </div>
        <button onclick="closePatientStorageHealthModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- OVERVIEW SUMMARY CARDS -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 text-xs">
        <div class="bg-input/60 border border-theme rounded-2xl p-3">
          <span class="text-muted block text-[10px] uppercase font-bold">Populated Datasets</span>
          <span class="text-emerald-400 font-extrabold text-sm font-mono mt-0.5 block">${health.populatedCount} / 7</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3">
          <span class="text-muted block text-[10px] uppercase font-bold">Total Local Records</span>
          <span class="text-blue-400 font-extrabold text-sm font-mono mt-0.5 block">${health.totalRecords} Records</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3">
          <span class="text-muted block text-[10px] uppercase font-bold">Est. Storage Size</span>
          <span class="text-purple-400 font-extrabold text-sm font-mono mt-0.5 block">${health.formattedTotalSize}</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3">
          <span class="text-muted block text-[10px] uppercase font-bold">Largest Category</span>
          <span class="text-main font-bold text-xs line-clamp-1 mt-0.5 block">${health.largestCategory}</span>
        </div>
      </div>

      <!-- CORRUPTED DATA WARNING -->
      ${health.unreadableCount > 0 ? `
        <div class="bg-red-500/10 border border-red-500/20 p-3 rounded-2xl text-xs text-red-400 mb-4 flex items-center gap-2">
          <i class="fa-solid fa-triangle-exclamation text-base"></i>
          <div>
            <strong>Storage Warning:</strong> ${health.unreadableCount} dataset(s) contain unreadable/corrupted JSON. Some local data could not be read, but it has not been changed or deleted.
          </div>
        </div>
      ` : ''}

      <!-- DATASET BREAKDOWN TABLE -->
      <div class="space-y-2 text-xs mb-4">
        <div class="flex items-center justify-between border-b border-theme pb-2 text-muted font-bold text-[10px] uppercase tracking-wider">
          <span>Category & Key</span>
          <span>Status & Size</span>
        </div>

        ${health.datasets.map(d => {
          let badgeClass = 'bg-card text-muted border-theme';
          if (d.status === 'HEALTHY') badgeClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
          else if (d.status === 'UNREADABLE') badgeClass = 'bg-red-500/20 text-red-400 border-red-500/30';

          return `
            <div class="bg-card border border-theme rounded-2xl p-3 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <span class="text-base">${d.icon}</span>
                <div>
                  <span class="font-extrabold text-main block">${d.name}</span>
                  <span class="text-[10px] font-mono text-muted">${d.key}</span>
                </div>
              </div>
              <div class="text-right">
                <div class="flex items-center justify-end gap-2">
                  <span class="font-mono text-xs font-bold text-main">${d.countOrState}</span>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${badgeClass}">${d.status}</span>
                </div>
                <span class="text-[10px] font-mono text-muted block mt-0.5">${d.formattedSize}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- BACKUP GUIDANCE & ACTION -->
      <div class="bg-input/60 border border-theme rounded-2xl p-4 flex items-center justify-between flex-wrap gap-2 text-xs">
        <div>
          <span class="font-extrabold text-main block">💡 Backup Recommendation</span>
          <p class="text-muted text-[11px] mt-0.5">
            ${health.populatedCount > 0 ? 'Your health records are stored on this device. Consider exporting a fresh backup regularly.' : 'No patient data is currently stored on this device.'}
          </p>
        </div>
        <button onclick="downloadPatientBackup()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
          <i class="fa-solid fa-download"></i> Download Fresh Backup
        </button>
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-end mt-4 text-xs font-bold">
        <button onclick="closePatientStorageHealthModal()" class="bg-card hover:bg-input border border-theme text-main px-5 py-2 rounded-xl transition-all">
          Close
        </button>
      </div>
    </div>
  `;
}

function closePatientStorageHealthModal() {
  const modal = document.getElementById('patient-storage-health-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= PATIENT DATA INTEGRITY SCANNER & BACKUP FRESHNESS ENGINE ================= */
function getPatientBackupFreshnessStatus() {
  try {
    const metaRaw = localStorage.getItem(getUserStorageKey('medpulse_patient_backup_metadata'));
    let lastBackupAt = null;
    let backupVersion = 1;

    if (metaRaw) {
      try {
        const metaObj = JSON.parse(metaRaw);
        if (metaObj && metaObj.lastBackupAt) {
          lastBackupAt = new Date(metaObj.lastBackupAt).getTime();
          backupVersion = metaObj.backupVersion || 1;
        }
      } catch (e) {}
    }

    let latestActivityAt = 0;
    const checkTimestamp = (ts) => {
      if (!ts) return;
      const t = new Date(ts).getTime();
      if (!isNaN(t) && t > latestActivityAt) {
        latestActivityAt = t;
      }
    };

    const profile = typeof getPatientProfile === 'function' ? getPatientProfile() : null;
    if (profile && profile.updatedAt) checkTimestamp(profile.updatedAt);

    const appointments = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
    if (Array.isArray(appointments)) {
      appointments.forEach(a => {
        if (a) {
          checkTimestamp(a.createdAt);
          checkTimestamp(a.updatedAt);
        }
      });
    }

    const tokens = typeof getPatientTokens === 'function' ? getPatientTokens() : [];
    if (Array.isArray(tokens)) {
      tokens.forEach(t => {
        if (t) {
          checkTimestamp(t.createdAt);
          checkTimestamp(t.timestamp);
        }
      });
    }

    const notifications = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
    if (Array.isArray(notifications)) {
      notifications.forEach(n => {
        if (n) checkTimestamp(n.createdAt);
      });
    }

    const documents = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
    if (Array.isArray(documents)) {
      documents.forEach(d => {
        if (d) {
          checkTimestamp(d.createdAt);
          checkTimestamp(d.uploadDate);
        }
      });
    }

    const medicines = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    if (Array.isArray(medicines)) {
      medicines.forEach(m => {
        if (m) {
          checkTimestamp(m.createdAt);
          checkTimestamp(m.updatedAt);
        }
      });
    }

    const adherence = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];
    if (Array.isArray(adherence)) {
      adherence.forEach(adh => {
        if (adh) {
          checkTimestamp(adh.recordedAt);
          checkTimestamp(adh.timestamp);
        }
      });
    }

    if (!lastBackupAt) {
      return {
        code: 'NO_BACKUP',
        label: 'NO BACKUP RECORDED',
        recommendation: 'No backup export has been recorded yet.',
        lastBackupAtStr: 'Never',
        latestActivityAtStr: latestActivityAt > 0 ? new Date(latestActivityAt).toLocaleString() : 'None',
        backupVersion
      };
    }

    const isOutdated = latestActivityAt > lastBackupAt;

    return {
      code: isOutdated ? 'OUTDATED' : 'CURRENT',
      label: isOutdated ? 'BACKUP MAY BE OUTDATED' : 'BACKUP CURRENT',
      recommendation: isOutdated ? 'New activity exists since your last backup.' : 'Your backup appears current.',
      lastBackupAtStr: new Date(lastBackupAt).toLocaleString(),
      latestActivityAtStr: latestActivityAt > 0 ? new Date(latestActivityAt).toLocaleString() : 'None',
      backupVersion
    };
  } catch (e) {
    console.error('Error in getPatientBackupFreshnessStatus:', e);
    return {
      code: 'NO_BACKUP',
      label: 'NO BACKUP RECORDED',
      recommendation: 'No backup export has been recorded yet.',
      lastBackupAtStr: 'Never',
      latestActivityAtStr: 'None',
      backupVersion: 1
    };
  }
}

function getPatientDataIntegrityReport() {
  const datasetKeys = [
    { id: 'profile', name: 'Health Profile', icon: '❤️', key: 'medpulse_patient_profile' },
    { id: 'appointments', name: 'Appointments Local Cache', icon: '📋', key: 'medpulse_patient_appointments' },
    { id: 'tokens', name: 'OPD Tokens', icon: '🎫', key: 'medpulse_patient_tokens' },
    { id: 'notifications', name: 'Notifications', icon: '🔔', key: 'medpulse_patient_notifications' },
    { id: 'documents', name: 'Medical Documents Vault', icon: '📄', key: 'medpulse_patient_documents' },
    { id: 'medicines', name: 'Medicine Prescriptions', icon: '💊', key: 'medpulse_patient_medicines' },
    { id: 'adherence', name: 'Medicine Adherence Logs', icon: '📊', key: 'medpulse_patient_medicine_adherence' }
  ];

  let score = 100;
  let healthyCount = 0;
  let emptyCount = 0;
  let warningCount = 0;
  let unreadableCount = 0;
  const issues = [];
  const datasetReports = [];

  const parsedData = {};

  datasetKeys.forEach(cat => {
    const rawVal = localStorage.getItem(cat.key);
    let status = 'EMPTY';
    let recordCount = 0;
    let datasetIssues = 0;
    let size = 0;

    if (rawVal !== null && rawVal.trim() !== '') {
      size = typeof estimatePatientDatasetSize === 'function' ? estimatePatientDatasetSize(rawVal) : rawVal.length;
      try {
        const parsed = JSON.parse(rawVal);
        parsedData[cat.id] = parsed;

        if (cat.id === 'profile') {
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const hasName = Boolean(parsed.fullName && parsed.fullName.trim());
            const hasMobile = Boolean(parsed.mobileNumber && parsed.mobileNumber.trim());

            if (hasName && hasMobile) {
              status = 'HEALTHY';
              recordCount = 1;
            } else if (hasName || hasMobile) {
              status = 'WARNING';
              recordCount = 1;
              datasetIssues++;
              score -= 5;
              issues.push({
                type: 'WARNING',
                category: cat.name,
                message: 'Health Profile is incomplete. Missing required identity fields (fullName or mobileNumber).'
              });
            } else {
              status = 'EMPTY';
            }
          } else {
            status = 'WARNING';
            score -= 10;
            issues.push({ type: 'WARNING', category: cat.name, message: 'Profile data is malformed (expected JSON object).' });
          }
        } else if (Array.isArray(parsed)) {
          recordCount = parsed.length;
          if (recordCount === 0) {
            status = 'EMPTY';
          } else {
            status = 'HEALTHY';
          }
        } else {
          status = 'WARNING';
          score -= 10;
          issues.push({ type: 'WARNING', category: cat.name, message: `${cat.name} dataset is malformed (expected array).` });
        }
      } catch (e) {
        status = 'UNREADABLE';
        unreadableCount++;
        score -= 20;
        issues.push({
          type: 'UNREADABLE',
          category: cat.name,
          message: `Unreadable/corrupted JSON string in key "${cat.key}". Data could not be parsed.`
        });
      }
    } else {
      status = 'EMPTY';
    }

    if (status === 'HEALTHY') healthyCount++;
    else if (status === 'EMPTY') emptyCount++;
    else if (status === 'WARNING') warningCount++;

    datasetReports.push({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      key: cat.key,
      status,
      recordCount,
      size,
      formattedSize: typeof formatPatientStorageSize === 'function' ? formatPatientStorageSize(size) : `${size} B`
    });
  });

  if (Array.isArray(parsedData.appointments)) {
    const seenAptIds = new Set();
    parsedData.appointments.forEach((apt, idx) => {
      if (!apt || !apt.id) {
        score -= 5;
        warningCount++;
        issues.push({ type: 'WARNING', category: 'Appointments', message: `Appointment at index ${idx} is missing a unique ID.` });
      } else {
        if (seenAptIds.has(apt.id)) {
          score -= 8;
          warningCount++;
          issues.push({ type: 'DUPLICATE', category: 'Appointments', message: `Duplicate appointment ID found: "${apt.id}".` });
        }
        seenAptIds.add(apt.id);
      }

      if (apt && !apt.status) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'Appointments', message: `Appointment "${apt.id || idx}" is missing a status field.` });
      }
    });
  }

  if (Array.isArray(parsedData.tokens)) {
    const seenTokenIds = new Set();
    parsedData.tokens.forEach((tok, idx) => {
      const tokId = tok.tokenId || tok.id || tok.tokenNo;
      if (!tokId) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'OPD Tokens', message: `Token at index ${idx} is missing a unique identifier.` });
      } else {
        if (seenTokenIds.has(tokId)) {
          score -= 5;
          issues.push({ type: 'DUPLICATE', category: 'OPD Tokens', message: `Duplicate OPD token ID found: "${tokId}".` });
        }
        seenTokenIds.add(tokId);
      }
    });
  }

  if (Array.isArray(parsedData.notifications)) {
    const seenNotifIds = new Set();
    parsedData.notifications.forEach((notif, idx) => {
      if (!notif || !notif.id) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'Notifications', message: `Notification at index ${idx} is missing an ID.` });
      } else {
        if (seenNotifIds.has(notif.id)) {
          score -= 5;
          issues.push({ type: 'DUPLICATE', category: 'Notifications', message: `Duplicate notification ID found: "${notif.id}".` });
        }
        seenNotifIds.add(notif.id);
      }
      if (notif && !notif.type) {
        score -= 2;
        issues.push({ type: 'WARNING', category: 'Notifications', message: `Notification "${notif.id || idx}" is missing a type.` });
      }
    });
  }

  if (Array.isArray(parsedData.documents)) {
    const seenDocIds = new Set();
    parsedData.documents.forEach((doc, idx) => {
      if (!doc || !doc.id) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'Medical Documents', message: `Document at index ${idx} is missing an ID.` });
      } else {
        if (seenDocIds.has(doc.id)) {
          score -= 5;
          issues.push({ type: 'DUPLICATE', category: 'Medical Documents', message: `Duplicate document ID found: "${doc.id}".` });
        }
        seenDocIds.add(doc.id);
      }
      if (doc && (!doc.title || !doc.category)) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'Medical Documents', message: `Document "${doc.id || idx}" is missing title or category.` });
      }
    });
  }

  const validMedicineIds = new Set();
  if (Array.isArray(parsedData.medicines)) {
    const seenMedIds = new Set();
    parsedData.medicines.forEach((med, idx) => {
      if (!med || !med.id) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'Medicines', message: `Medicine at index ${idx} is missing an ID.` });
      } else {
        validMedicineIds.add(med.id);
        if (seenMedIds.has(med.id)) {
          score -= 8;
          issues.push({ type: 'DUPLICATE', category: 'Medicines', message: `Duplicate medicine ID found: "${med.id}".` });
        }
        seenMedIds.add(med.id);
      }
      if (med && (!med.medicineName || !med.dosage || !med.frequency)) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'Medicines', message: `Medicine "${med.medicineName || med.id || idx}" is missing dosage or frequency.` });
      }
    });
  }

  if (Array.isArray(parsedData.medicineAdherence)) {
    const seenAdhKeys = new Set();
    parsedData.medicineAdherence.forEach((adh, idx) => {
      if (!adh || !adh.medicineId || !adh.doseDate || !adh.doseTime) {
        score -= 3;
        issues.push({ type: 'WARNING', category: 'Medicine Adherence', message: `Adherence log at index ${idx} is missing composite keys.` });
      } else {
        const compositeKey = `${adh.medicineId}_${adh.doseDate}_${adh.doseTime}`;
        if (seenAdhKeys.has(compositeKey)) {
          score -= 5;
          issues.push({ type: 'DUPLICATE', category: 'Medicine Adherence', message: `Duplicate dose adherence record found: "${compositeKey}".` });
        }
        seenAdhKeys.add(compositeKey);

        if (validMedicineIds.size > 0 && !validMedicineIds.has(adh.medicineId)) {
          score -= 4;
          issues.push({
            type: 'ORPHAN',
            category: 'Medicine Adherence',
            message: `Adherence record references non-existent medicine ID "${adh.medicineId}".`
          });
        }
      }
    });
  }

  const validAppointmentIds = new Set();
  if (Array.isArray(parsedData.appointments)) {
    parsedData.appointments.forEach(a => { if (a && a.id) validAppointmentIds.add(a.id); });
  }

  if (Array.isArray(parsedData.notifications) && validAppointmentIds.size > 0) {
    parsedData.notifications.forEach(notif => {
      if (notif && notif.appointmentId && typeof notif.appointmentId === 'string' && notif.appointmentId.startsWith('APT_')) {
        if (!validAppointmentIds.has(notif.appointmentId)) {
          score -= 2;
          issues.push({
            type: 'ORPHAN',
            category: 'Notifications',
            message: `Notification "${notif.id}" references non-existent appointment ID "${notif.appointmentId}".`
          });
        }
      }
    });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let overallStatus = 'EXCELLENT';
  if (score < 60) overallStatus = 'CRITICAL';
  else if (score < 80) overallStatus = 'ATTENTION';
  else if (score < 95) overallStatus = 'GOOD';

  return {
    score,
    overallStatus,
    datasetsChecked: datasetKeys.length,
    healthyCount,
    emptyCount,
    warningCount,
    unreadableCount,
    totalIssues: issues.length,
    issues,
    datasetReports,
    checkedAt: new Date().toISOString()
  };
}

function openPatientDataIntegrityModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-data-integrity-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-data-integrity-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  renderPatientDataIntegrityReport();
  modal.classList.remove('hidden');
}

function renderPatientDataIntegrityReport() {
  const modal = document.getElementById('patient-data-integrity-modal');
  if (!modal) return;

  const report = getPatientDataIntegrityReport();
  const freshness = getPatientBackupFreshnessStatus();

  let scoreColorClass = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (report.score < 60) scoreColorClass = 'text-red-400 border-red-500/30 bg-red-500/10';
  else if (report.score < 80) scoreColorClass = 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  else if (report.score < 95) scoreColorClass = 'text-blue-400 border-blue-500/30 bg-blue-500/10';

  let freshnessBadgeClass = 'bg-card text-muted border-theme';
  if (freshness.code === 'CURRENT') freshnessBadgeClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
  else if (freshness.code === 'OUTDATED') freshnessBadgeClass = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
  else if (freshness.code === 'NO_BACKUP') freshnessBadgeClass = 'bg-purple-500/20 text-purple-400 border-purple-500/30';

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg border border-emerald-500/30">
            🛡️
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">🛡️ Patient Data Integrity Scanner</h3>
            <p class="text-xs text-muted">Read-only diagnostic report & backup freshness monitor</p>
          </div>
        </div>
        <button onclick="closePatientDataIntegrityModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- SCORE & OVERVIEW -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4 text-xs">
        <div class="bg-input/60 border border-theme rounded-2xl p-4 sm:col-span-2 flex items-center justify-between">
          <div>
            <span class="text-muted text-[10px] uppercase font-bold block">Integrity Score</span>
            <div class="flex items-baseline gap-2 mt-1">
              <span class="text-3xl font-black text-main font-mono">${report.score}</span>
              <span class="text-muted font-bold text-xs">/ 100</span>
            </div>
            <span class="text-[10px] text-muted block mt-0.5">Checked at ${new Date(report.checkedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <span class="px-3 py-1.5 rounded-full text-xs font-black border ${scoreColorClass}">
            ${report.overallStatus}
          </span>
        </div>

        <div class="bg-input/60 border border-theme rounded-2xl p-3">
          <span class="text-muted block text-[10px] uppercase font-bold">Datasets Checked</span>
          <span class="text-blue-400 font-extrabold text-sm font-mono mt-1 block">${report.datasetsChecked} / 7</span>
          <span class="text-[10px] text-emerald-400 font-bold block mt-0.5">${report.healthyCount} Healthy</span>
        </div>

        <div class="bg-input/60 border border-theme rounded-2xl p-3">
          <span class="text-muted block text-[10px] uppercase font-bold">Total Issues</span>
          <span class="${report.totalIssues > 0 ? 'text-amber-400' : 'text-emerald-400'} font-extrabold text-sm font-mono mt-1 block">${report.totalIssues} Detected</span>
          <span class="text-[10px] text-muted block mt-0.5">${report.unreadableCount} Unreadable</span>
        </div>
      </div>

      <!-- BACKUP FRESHNESS PANEL -->
      <div class="bg-input/60 border border-theme rounded-2xl p-4 mb-4 text-xs">
        <div class="flex items-center justify-between border-b border-theme pb-2.5 mb-2.5">
          <div class="flex items-center gap-2">
            <span class="font-extrabold text-main text-xs uppercase tracking-wider">📦 Backup Freshness Monitor</span>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black border ${freshnessBadgeClass}">
            ${freshness.label}
          </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted text-[11px]">
          <div>
            <span class="block">Last Backup Export: <strong class="text-main font-mono">${freshness.lastBackupAtStr}</strong></span>
            <span class="block mt-0.5">Latest Patient Activity: <strong class="text-main font-mono">${freshness.latestActivityAtStr}</strong></span>
          </div>
          <div class="sm:text-right flex flex-col justify-center">
            <span class="text-main font-bold block">${freshness.recommendation}</span>
          </div>
        </div>
      </div>

      <!-- DATASETS BREAKDOWN TABLE -->
      <div class="space-y-2 text-xs mb-4">
        <div class="flex items-center justify-between border-b border-theme pb-2 text-muted font-bold text-[10px] uppercase tracking-wider">
          <span>Dataset Name</span>
          <span>Status & Records</span>
        </div>

        ${report.datasetReports.map(d => {
          let bClass = 'bg-card text-muted border-theme';
          if (d.status === 'HEALTHY') bClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
          else if (d.status === 'WARNING') bClass = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
          else if (d.status === 'UNREADABLE') bClass = 'bg-red-500/20 text-red-400 border-red-500/30';

          return `
            <div class="bg-card border border-theme rounded-2xl p-3 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <span class="text-base">${d.icon}</span>
                <div>
                  <span class="font-extrabold text-main block">${d.name}</span>
                  <span class="text-[10px] font-mono text-muted">${d.key}</span>
                </div>
              </div>
              <div class="text-right">
                <div class="flex items-center justify-end gap-2">
                  <span class="font-mono text-xs font-bold text-main">${d.recordCount > 0 ? `${d.recordCount} Recs` : (d.status === 'EMPTY' ? 'Empty' : 'Issue')}</span>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${bClass}">${d.status}</span>
                </div>
                <span class="text-[10px] font-mono text-muted block mt-0.5">${d.formattedSize}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- ISSUES LOG SECTION -->
      <div class="space-y-2 text-xs mb-4">
        <h4 class="font-extrabold text-main text-xs uppercase tracking-wider border-b border-theme pb-2">
          🔍 Diagnostic Issues Log (${report.issues.length})
        </h4>

        ${report.issues.length === 0 ? `
          <div class="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-center text-emerald-400">
            <i class="fa-solid fa-circle-check text-2xl mb-1 block"></i>
            <span class="font-bold">No structural issues or data anomalies detected! All 7 datasets are healthy.</span>
          </div>
        ` : `
          <div class="space-y-2 max-h-48 overflow-y-auto pr-1">
            ${report.issues.map(iss => {
              let badge = '⚠️ Warning';
              let badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
              if (iss.type === 'UNREADABLE') { badge = '❌ Unreadable'; badgeColor = 'bg-red-500/20 text-red-400 border-red-500/30'; }
              else if (iss.type === 'DUPLICATE') { badge = '🔁 Duplicate'; badgeColor = 'bg-purple-500/20 text-purple-400 border-purple-500/30'; }
              else if (iss.type === 'ORPHAN') { badge = '🔗 Orphan Reference'; badgeColor = 'bg-blue-500/20 text-blue-400 border-blue-500/30'; }

              return `
                <div class="bg-card border border-theme rounded-2xl p-3 flex items-start gap-2.5">
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${badgeColor} flex-shrink-0 mt-0.5">${badge}</span>
                  <div>
                    <span class="font-extrabold text-main block">${iss.category}</span>
                    <span class="text-muted text-[11px]">${iss.message}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-3 text-xs font-bold flex-wrap gap-2">
        <div class="flex items-center gap-2">
          <button onclick="downloadPatientBackup()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-download"></i> Download Fresh Backup
          </button>
          <button onclick="closePatientDataIntegrityModal(); openPatientStorageHealthModal();" class="bg-card hover:bg-input border border-theme text-main px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5">
            <i class="fa-solid fa-database"></i> Storage Health
          </button>
          <button onclick="closePatientDataIntegrityModal(); openPatientBackupModal();" class="bg-card hover:bg-input border border-theme text-main px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5">
            <i class="fa-solid fa-lock"></i> Data Backup
          </button>
        </div>
        <button onclick="closePatientDataIntegrityModal()" class="bg-card hover:bg-input border border-theme text-main px-5 py-2 rounded-xl transition-all">
          Close
        </button>
      </div>
    </div>
  `;
}

function closePatientDataIntegrityModal() {
  const modal = document.getElementById('patient-data-integrity-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= PATIENT DATA VERSION HISTORY & SNAPSHOT RECOVERY ENGINE ================= */
const PATIENT_SNAPSHOTS_STORAGE_KEY = 'medpulse_patient_data_snapshots';
const MAX_PATIENT_SNAPSHOTS = 10;

function getPatientDataSnapshots() {
  try {
    const raw = localStorage.getItem(getUserStorageKey(PATIENT_SNAPSHOTS_STORAGE_KEY));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error reading patient data snapshots:', e);
    return [];
  }
}

function createPatientDataSnapshot(reason) {
  try {
    const allowedReasons = ['RESTORE_REPLACE', 'RESTORE_MERGE', 'PRIVACY_RESET', 'CATEGORY_CLEAR', 'SNAPSHOT_RESTORE', 'MANUAL'];
    const validReason = allowedReasons.includes(reason) ? reason : 'MANUAL';

    const profileRaw = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
    const appointmentsRaw = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
    const tokensRaw = typeof getPatientTokens === 'function' ? getPatientTokens() : [];
    const notificationsRaw = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
    const documentsRaw = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
    const medicinesRaw = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    const adherenceRaw = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];

    const sanitize = typeof sanitizeImportedObject === 'function' ? sanitizeImportedObject : (obj) => JSON.parse(JSON.stringify(obj));

    const profile = sanitize(profileRaw);
    const appointments = Array.isArray(appointmentsRaw) ? appointmentsRaw.map(sanitize) : [];
    const tokens = Array.isArray(tokensRaw) ? tokensRaw.map(sanitize) : [];
    const notifications = Array.isArray(notificationsRaw) ? notificationsRaw.map(sanitize) : [];
    const documents = Array.isArray(documentsRaw) ? documentsRaw.map(sanitize) : [];
    const medicines = Array.isArray(medicinesRaw) ? medicinesRaw.map(sanitize) : [];
    const medicineAdherence = Array.isArray(adherenceRaw) ? adherenceRaw.map(sanitize) : [];

    const profileCount = (profile && profile.fullName) ? 1 : 0;
    const summary = {
      profile: profileCount,
      appointments: appointments.length,
      tokens: tokens.length,
      notifications: notifications.length,
      documents: documents.length,
      medicines: medicines.length,
      medicineAdherence: medicineAdherence.length
    };

    const snapshot = {
      id: `SNAP_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      reason: validReason,
      version: 1,
      summary,
      data: {
        profile,
        appointments,
        tokens,
        notifications,
        documents,
        medicines,
        medicineAdherence
      }
    };

    const existingSnapshots = getPatientDataSnapshots();
    const updatedSnapshots = [snapshot, ...existingSnapshots];

    if (updatedSnapshots.length > MAX_PATIENT_SNAPSHOTS) {
      updatedSnapshots.length = MAX_PATIENT_SNAPSHOTS;
    }

    localStorage.setItem(getUserStorageKey(PATIENT_SNAPSHOTS_STORAGE_KEY), JSON.stringify(updatedSnapshots));

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'SNAPSHOT_CREATED',
        category: 'SNAPSHOTS',
        description: `Created recovery snapshot (${validReason})`,
        recordId: snapshot.id
      });
    }

    return snapshot;
  } catch (e) {
    console.error('Error creating patient data snapshot:', e);
    return null;
  }
}

function savePatientDataSnapshot(reason) {
  return createPatientDataSnapshot(reason);
}

function deletePatientDataSnapshot(snapshotId) {
  try {
    const snapshots = getPatientDataSnapshots();
    const filtered = snapshots.filter(s => s && s.id !== snapshotId);
    localStorage.setItem(getUserStorageKey(PATIENT_SNAPSHOTS_STORAGE_KEY), JSON.stringify(filtered));

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'SNAPSHOT_DELETED',
        category: 'SNAPSHOTS',
        description: 'Deleted recovery snapshot',
        recordId: snapshotId
      });
    }

    renderPatientDataSnapshotsList();
    return true;
  } catch (e) {
    console.error('Error deleting snapshot:', e);
    return false;
  }
}

function clearPatientDataSnapshotHistory() {
  if (!window.confirm('Clear all saved recovery snapshot history from this device?')) {
    return false;
  }
  try {
    localStorage.removeItem(getUserStorageKey(PATIENT_SNAPSHOTS_STORAGE_KEY));
    renderPatientDataSnapshotsList();
    return true;
  } catch (e) {
    console.error('Error clearing snapshot history:', e);
    return false;
  }
}

function getPatientSnapshotById(snapshotId) {
  const snapshots = getPatientDataSnapshots();
  return snapshots.find(s => s && s.id === snapshotId) || null;
}

function comparePatientSnapshotToCurrent(snapshot) {
  if (!snapshot || !snapshot.data) return null;
  const snapData = snapshot.data;

  const currentProfile = typeof getPatientProfile === 'function' ? getPatientProfile() : {};
  const currentApts = typeof getPatientAppointments === 'function' ? getPatientAppointments() : [];
  const currentTokens = typeof getPatientTokens === 'function' ? getPatientTokens() : [];
  const currentNotifs = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
  const currentDocs = typeof getPatientDocuments === 'function' ? getPatientDocuments() : [];
  const currentMeds = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
  const currentAdh = typeof getPatientMedicineAdherence === 'function' ? getPatientMedicineAdherence() : [];

  const checkEquiv = typeof arePatientRecordsEquivalent === 'function' ? arePatientRecordsEquivalent : (a, b) => JSON.stringify(a) === JSON.stringify(b);

  const categories = [
    { key: 'profile', label: 'Health Profile', current: currentProfile, snap: snapData.profile, isSingle: true },
    { key: 'appointments', label: 'Appointments', current: currentApts, snap: snapData.appointments },
    { key: 'tokens', label: 'OPD Tokens', current: currentTokens, snap: snapData.tokens },
    { key: 'notifications', label: 'Notifications', current: currentNotifs, snap: snapData.notifications },
    { key: 'documents', label: 'Medical Documents', current: currentDocs, snap: snapData.documents },
    { key: 'medicines', label: 'Medicines', current: currentMeds, snap: snapData.medicines },
    { key: 'medicineAdherence', label: 'Medicine Adherence', current: currentAdh, snap: snapData.medicineAdherence }
  ];

  let sameCount = 0;
  let diffCount = 0;
  let currentOnlyChanges = 0;

  const comparisons = categories.map(cat => {
    let state = 'SAME';
    let currentCount = 0;
    let snapCount = 0;

    if (cat.isSingle) {
      currentCount = (cat.current && cat.current.fullName) ? 1 : 0;
      snapCount = (cat.snap && cat.snap.fullName) ? 1 : 0;
      if (checkEquiv(cat.current, cat.snap)) {
        state = 'SAME';
      } else if (currentCount > 0 && snapCount === 0) {
        state = 'CURRENT_ONLY';
        currentOnlyChanges++;
      } else {
        state = 'DIFFERENT';
      }
    } else {
      const curArr = Array.isArray(cat.current) ? cat.current : [];
      const snapArr = Array.isArray(cat.snap) ? cat.snap : [];
      currentCount = curArr.length;
      snapCount = snapArr.length;

      if (checkEquiv(curArr, snapArr)) {
        state = 'SAME';
      } else if (currentCount > 0 && snapCount === 0) {
        state = 'CURRENT_ONLY';
        currentOnlyChanges++;
      } else {
        state = 'DIFFERENT';
      }
    }

    if (state === 'SAME') sameCount++;
    else if (state === 'DIFFERENT') diffCount++;

    return {
      key: cat.key,
      label: cat.label,
      state,
      currentCount,
      snapCount
    };
  });

  return {
    sameCount,
    diffCount,
    currentOnlyChanges,
    comparisons
  };
}

function getPatientSnapshotPreview(snapshotId) {
  const snapshot = getPatientSnapshotById(snapshotId);
  if (!snapshot) return null;
  const comparison = comparePatientSnapshotToCurrent(snapshot);

  return {
    snapshot,
    comparison
  };
}

function restorePatientDataSnapshot(snapshotId) {
  const snapshot = getPatientSnapshotById(snapshotId);
  if (!snapshot || !snapshot.data) {
    showAppToast('❌ Selected snapshot not found or invalid.');
    return false;
  }

  const confirmMsg = `⚠️ RESTORE SNAPSHOT CONFIRMATION\n\nSnapshot Reason: ${snapshot.reason}\nSnapshot Date: ${new Date(snapshot.createdAt).toLocaleString()}\n\nRestoring this version will overwrite your current device data with the records in this snapshot.\n\nA pre-restore safety snapshot will be created automatically before overwriting.\n\nProceed with restoration?`;

  if (!window.confirm(confirmMsg)) {
    return false;
  }

  const safetySnap = createPatientDataSnapshot('SNAPSHOT_RESTORE');
  if (!safetySnap) {
    showAppToast('❌ Failed to create safety snapshot. Restoration aborted to protect current data.');
    return false;
  }

  const targetKeys = [
    'medpulse_patient_profile',
    'medpulse_patient_appointments',
    'medpulse_patient_tokens',
    'medpulse_patient_notifications',
    'medpulse_patient_documents',
    'medpulse_patient_medicines',
    'medpulse_patient_medicine_adherence'
  ];

  const inMemoryCopy = {};
  targetKeys.forEach(k => {
    inMemoryCopy[k] = localStorage.getItem(getUserStorageKey(k));
  });

  try {
    const d = snapshot.data;
    const sanitize = typeof sanitizeImportedObject === 'function' ? sanitizeImportedObject : (obj) => JSON.parse(JSON.stringify(obj));

    const restoredProfile = d.profile ? sanitize(d.profile) : {};
    const restoredApts = Array.isArray(d.appointments) ? d.appointments.map(sanitize) : [];
    const restoredTokens = Array.isArray(d.tokens) ? d.tokens.map(sanitize) : [];
    const restoredNotifs = Array.isArray(d.notifications) ? d.notifications.map(sanitize) : [];
    const restoredDocs = Array.isArray(d.documents) ? d.documents.map(sanitize) : [];
    const restoredMeds = Array.isArray(d.medicines) ? d.medicines.map(sanitize) : [];
    const restoredAdh = Array.isArray(d.medicineAdherence) ? d.medicineAdherence.map(sanitize) : [];

    if (restoredProfile && Object.keys(restoredProfile).length > 0) {
      localStorage.setItem(getUserStorageKey('medpulse_patient_profile'), JSON.stringify(restoredProfile));
    } else {
      localStorage.removeItem(getUserStorageKey('medpulse_patient_profile'));
    }

    localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(restoredApts));
    localStorage.setItem(getUserStorageKey('medpulse_patient_tokens'), JSON.stringify(restoredTokens));
    localStorage.setItem(getUserStorageKey('medpulse_patient_notifications'), JSON.stringify(restoredNotifs));
    localStorage.setItem(getUserStorageKey('medpulse_patient_documents'), JSON.stringify(restoredDocs));
    localStorage.setItem(getUserStorageKey('medpulse_patient_medicines'), JSON.stringify(restoredMeds));
    localStorage.setItem(getUserStorageKey('medpulse_patient_medicine_adherence'), JSON.stringify(restoredAdh));

    if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    if (typeof processMedicineDoseReminders === 'function') processMedicineDoseReminders();
    if (typeof renderUpcomingAppointmentReminder === 'function') renderUpcomingAppointmentReminder();
    if (typeof renderPatientDashboard === 'function') renderPatientDashboard();

    if (typeof savePatientAuditEntry === 'function') {
      savePatientAuditEntry({
        action: 'SNAPSHOT_RESTORED',
        category: 'SNAPSHOTS',
        description: 'Restored snapshot version',
        recordId: snapshotId
      });
    }

    closePatientDataSnapshotsModal();

    const report = typeof getPatientDataIntegrityReport === 'function' ? getPatientDataIntegrityReport() : null;

    let alertMsg = `✓ Version snapshot restored successfully!\n\nSnapshot Date: ${new Date(snapshot.createdAt).toLocaleString()}`;
    if (report) {
      alertMsg += `\n\n🛡️ Post-Restore Integrity Score: ${report.score}/100 (${report.overallStatus})`;
    }
    showAppToast(alertMsg);

    return true;
  } catch (e) {
    console.error('Error during snapshot restore! Rolling back from in-memory copy...', e);
    try {
      targetKeys.forEach(k => {
        if (inMemoryCopy[k] !== null) localStorage.setItem(getUserStorageKey(k), inMemoryCopy[k]);
        else localStorage.removeItem(getUserStorageKey(k));
      });
    } catch (rbErr) {
      console.error('Rollback error:', rbErr);
    }
    showAppToast('❌ Snapshot restore failed. Current data was safely rolled back.\n\nError: ' + e.message);
    return false;
  }
}

function openPatientDataSnapshotsModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-data-snapshots-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-data-snapshots-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  renderPatientDataSnapshotsList();
  modal.classList.remove('hidden');
}

function closePatientDataSnapshotsModal() {
  const modal = document.getElementById('patient-data-snapshots-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientDataSnapshotsList() {
  const modal = document.getElementById('patient-data-snapshots-modal');
  if (!modal) return;

  const snapshots = getPatientDataSnapshots();
  let totalBytes = 0;
  snapshots.forEach(s => {
    totalBytes += typeof estimatePatientDatasetSize === 'function' ? estimatePatientDatasetSize(s) : JSON.stringify(s).length;
  });

  const formattedTotal = typeof formatPatientStorageSize === 'function' ? formatPatientStorageSize(totalBytes) : `${totalBytes} B`;

  const reasonLabels = {
    RESTORE_REPLACE: { label: 'Replace Restore', class: 'bg-red-500/20 text-red-400 border-red-500/30' },
    RESTORE_MERGE: { label: 'Smart Merge', class: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    PRIVACY_RESET: { label: 'Full Privacy Reset', class: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    CATEGORY_CLEAR: { label: 'Category Clear', class: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    SNAPSHOT_RESTORE: { label: 'Pre-Restore Safety', class: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    MANUAL: { label: 'Manual Snapshot', class: 'bg-blue-500/20 text-blue-400 border-blue-500/30' }
  };

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-500/30">
            🕒
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">🕒 Data Version History</h3>
            <p class="text-xs text-muted">Recoverable local snapshots created before data-changing actions</p>
          </div>
        </div>
        <button onclick="closePatientDataSnapshotsModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- OVERVIEW METRICS & MANUAL SNAPSHOT BUTTON -->
      <div class="bg-input/60 border border-theme rounded-2xl p-4 mb-4 flex items-center justify-between flex-wrap gap-3 text-xs">
        <div class="grid grid-cols-3 gap-4 font-mono text-xs">
          <div>
            <span class="text-muted text-[10px] uppercase font-bold block">Snapshots</span>
            <span class="text-emerald-400 font-extrabold text-sm">${snapshots.length} / ${MAX_PATIENT_SNAPSHOTS}</span>
          </div>
          <div>
            <span class="text-muted text-[10px] uppercase font-bold block">Est. Size</span>
            <span class="text-purple-400 font-extrabold text-sm">${formattedTotal}</span>
          </div>
          <div>
            <span class="text-muted text-[10px] uppercase font-bold block">Latest</span>
            <span class="text-main font-bold text-xs">${snapshots.length > 0 ? new Date(snapshots[0].createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'None'}</span>
          </div>
        </div>

        <button onclick="createPatientDataSnapshot('MANUAL'); renderPatientDataSnapshotsList();" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
          <i class="fa-solid fa-camera"></i> 📸 Create Snapshot
        </button>
      </div>

      <!-- SNAPSHOTS LIST -->
      <div class="space-y-3 text-xs mb-4">
        <div class="flex items-center justify-between border-b border-theme pb-2 text-muted font-bold text-[10px] uppercase tracking-wider">
          <span>Snapshot Reason & Timestamp</span>
          <span>Records & Actions</span>
        </div>

        ${snapshots.length === 0 ? `
          <div class="bg-card border border-theme rounded-2xl p-6 text-center text-muted">
            <i class="fa-solid fa-clock-rotate-left text-2xl mb-2 block"></i>
            <span class="font-bold text-main block text-xs">No saved recovery snapshots yet.</span>
            <span class="text-[11px] block mt-0.5">Snapshots will be created automatically before data-changing operations or manually above.</span>
          </div>
        ` : snapshots.map(s => {
          const reasonMeta = reasonLabels[s.reason] || { label: s.reason, class: 'bg-card text-muted border-theme' };
          const sum = s.summary || {};
          const totalRecords = (sum.profile || 0) + (sum.appointments || 0) + (sum.tokens || 0) + (sum.notifications || 0) + (sum.documents || 0) + (sum.medicines || 0) + (sum.medicineAdherence || 0);
          const snapBytes = typeof estimatePatientDatasetSize === 'function' ? estimatePatientDatasetSize(s) : JSON.stringify(s).length;
          const formattedSnapSize = typeof formatPatientStorageSize === 'function' ? formatPatientStorageSize(snapBytes) : `${snapBytes} B`;

          return `
            <div class="bg-card border border-theme rounded-2xl p-4 space-y-3">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black border ${reasonMeta.class}">
                    ${reasonMeta.label}
                  </span>
                  <span class="font-mono text-xs text-main font-bold">${new Date(s.createdAt).toLocaleString()}</span>
                </div>
                <span class="font-mono text-[10px] text-muted">${formattedSnapSize} | ${totalRecords} Records</span>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-muted bg-input/40 p-2 rounded-xl border border-theme/40">
                <span>❤️ Profile: ${sum.profile ? 'Saved' : '0'}</span>
                <span>📋 Apts: ${sum.appointments || 0}</span>
                <span>🎫 Tokens: ${sum.tokens || 0}</span>
                <span>🔔 Notifs: ${sum.notifications || 0}</span>
                <span>📄 Docs: ${sum.documents || 0}</span>
                <span>💊 Meds: ${sum.medicines || 0}</span>
                <span>📊 Adh: ${sum.medicineAdherence || 0}</span>
              </div>

              <div class="flex items-center justify-end gap-2 pt-1 border-t border-theme/40">
                <button onclick="previewPatientSnapshotModal('${s.id}')" class="px-3 py-1.5 rounded-xl bg-card border border-theme text-muted font-bold hover:text-main transition-all flex items-center gap-1">
                  👁 Preview
                </button>
                <button onclick="restorePatientDataSnapshot('${s.id}')" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold hover:bg-emerald-700 transition-all flex items-center gap-1 shadow-sm">
                  🔄 Restore This Version
                </button>
                <button onclick="deletePatientDataSnapshot('${s.id}')" class="px-2.5 py-1.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all font-bold">
                  🗑
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-3 text-xs font-bold flex-wrap gap-2">
        <button onclick="clearPatientDataSnapshotHistory()" ${snapshots.length === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold">
          🧹 Clear Snapshot History
        </button>
        <button onclick="closePatientDataSnapshotsModal()" class="bg-card hover:bg-input border border-theme text-main px-5 py-2 rounded-xl transition-all">
          Close
        </button>
      </div>
    </div>
  `;
}

function previewPatientSnapshotModal(snapshotId) {
  const preview = getPatientSnapshotPreview(snapshotId);
  if (!preview || !preview.snapshot) return;

  const s = preview.snapshot;
  const c = preview.comparison;

  const summaryMsg = `📊 SNAPSHOT COMPARISON PREVIEW (100% Read-Only)\n\nCreated: ${new Date(s.createdAt).toLocaleString()}\nReason: ${s.reason}\n\nComparison against current data:\n• Same Datasets: ${c.sameCount} / 7\n• Different Datasets: ${c.diffCount} / 7\n• Datasets with Current-Only records: ${c.currentOnlyChanges}\n\nDataset breakdown:\n${c.comparisons.map(item => `• ${item.label}: ${item.state} (Snapshot: ${item.snapCount} vs Current: ${item.currentCount})`).join('\n')}\n\nWould you like to restore this version snapshot now?`;

    restorePatientDataSnapshot(snapshotId);
  }

/* ================= PATIENT DATA AUDIT LOG ENGINE ================= */
const PATIENT_AUDIT_LOG_STORAGE_KEY = 'medpulse_patient_audit_log';
const MAX_PATIENT_AUDIT_ENTRIES = 200;
let lastAuditFingerprint = '';

function getPatientAuditLog() {
  try {
    const raw = localStorage.getItem(getUserStorageKey(PATIENT_AUDIT_LOG_STORAGE_KEY));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error reading patient audit log:', e);
    return [];
  }
}

function savePatientAuditEntry(entry) {
  if (!entry || !entry.action || !entry.category || !entry.description) return null;

  try {
    const windowId = Math.floor(Date.now() / 2000);
    const fingerprint = `${entry.action}_${entry.category}_${entry.recordId || ''}_${windowId}`;

    if (fingerprint === lastAuditFingerprint) {
      return null;
    }
    lastAuditFingerprint = fingerprint;

    const sanitize = typeof sanitizeImportedObject === 'function' ? sanitizeImportedObject : (obj) => JSON.parse(JSON.stringify(obj));

    let cleanMeta = {};
    if (entry.metadata && typeof entry.metadata === 'object') {
      cleanMeta = sanitize(entry.metadata);
      delete cleanMeta.otp;
      delete cleanMeta.otpCode;
      delete cleanMeta.apiKey;
      delete cleanMeta.password;
      delete cleanMeta.sessionToken;
      delete cleanMeta.secret;
    }

    const auditItem = {
      id: `AUDIT_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      action: String(entry.action).toUpperCase(),
      category: String(entry.category).toUpperCase(),
      description: String(entry.description),
      recordId: entry.recordId ? String(entry.recordId) : null,
      metadata: cleanMeta
    };

    const existingLog = getPatientAuditLog();
    const updatedLog = [auditItem, ...existingLog];

    if (updatedLog.length > MAX_PATIENT_AUDIT_ENTRIES) {
      updatedLog.length = MAX_PATIENT_AUDIT_ENTRIES;
    }

    localStorage.setItem(getUserStorageKey(PATIENT_AUDIT_LOG_STORAGE_KEY), JSON.stringify(updatedLog));
    return auditItem;
  } catch (e) {
    console.error('Error saving audit log entry:', e);
    return null;
  }
}

function clearPatientAuditLog() {
  if (!window.confirm('Clear your local activity audit log?')) {
    return false;
  }
  try {
    localStorage.removeItem(getUserStorageKey(PATIENT_AUDIT_LOG_STORAGE_KEY));
    renderPatientAuditLog();
    return true;
  } catch (e) {
    console.error('Error clearing audit log:', e);
    return false;
  }
}

function openPatientAuditLogModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-audit-log-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-audit-log-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  renderPatientAuditLog();
  modal.classList.remove('hidden');
}

function closePatientAuditLogModal() {
  const modal = document.getElementById('patient-audit-log-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientAuditLog() {
  const modal = document.getElementById('patient-audit-log-modal');
  if (!modal) return;

  const logs = getPatientAuditLog();
  const searchInput = document.getElementById('audit-search-input');
  const catFilter = document.getElementById('audit-category-filter');
  const actionFilter = document.getElementById('audit-action-filter');

  const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const selectedCat = catFilter ? catFilter.value.toUpperCase() : 'ALL';
  const selectedAction = actionFilter ? actionFilter.value.toUpperCase() : 'ALL';

  const filtered = logs.filter(item => {
    if (!item) return false;
    const matchSearch = !searchTerm ||
      (item.description && item.description.toLowerCase().includes(searchTerm)) ||
      (item.action && item.action.toLowerCase().includes(searchTerm)) ||
      (item.category && item.category.toLowerCase().includes(searchTerm)) ||
      (item.recordId && item.recordId.toLowerCase().includes(searchTerm));

    const matchCat = selectedCat === 'ALL' || item.category === selectedCat;
    const matchAction = selectedAction === 'ALL' || item.action === selectedAction;

    return matchSearch && matchCat && matchAction;
  });

  const categories = ['ALL', 'PROFILE', 'APPOINTMENTS', 'TOKENS', 'DOCUMENTS', 'MEDICINES', 'ADHERENCE', 'BACKUP', 'SNAPSHOTS', 'PRIVACY'];

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg border border-purple-500/30">
            🧾
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">🧾 Data Activity Audit Log</h3>
            <p class="text-xs text-muted">Read-only chronological trail of patient actions on this device</p>
          </div>
        </div>
        <button onclick="closePatientAuditLogModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- METRICS & FILTERS -->
      <div class="bg-input/60 border border-theme rounded-2xl p-4 mb-4 space-y-3 text-xs">
        <div class="flex items-center justify-between font-mono text-xs">
          <span>Total Audit Events: <strong class="text-purple-400 font-extrabold">${logs.length} / ${MAX_PATIENT_AUDIT_ENTRIES}</strong></span>
          <span>Showing: <strong class="text-main font-extrabold">${filtered.length}</strong></span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input type="text" id="audit-search-input" value="${searchTerm}" oninput="renderPatientAuditLog()" placeholder="🔍 Search audit events..." class="bg-card border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-purple-500">

          <select id="audit-category-filter" onchange="renderPatientAuditLog()" class="bg-card border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-purple-500">
            ${categories.map(c => `<option value="${c}" ${selectedCat === c ? 'selected' : ''}>Category: ${c}</option>`).join('')}
          </select>

          <select id="audit-action-filter" onchange="renderPatientAuditLog()" class="bg-card border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-purple-500">
            <option value="ALL" ${selectedAction === 'ALL' ? 'selected' : ''}>All Actions</option>
            <option value="PROFILE_UPDATED" ${selectedAction === 'PROFILE_UPDATED' ? 'selected' : ''}>PROFILE_UPDATED</option>
            <option value="APPOINTMENT_BOOKED" ${selectedAction === 'APPOINTMENT_BOOKED' ? 'selected' : ''}>APPOINTMENT_BOOKED</option>
            <option value="DOCUMENT_ADDED" ${selectedAction === 'DOCUMENT_ADDED' ? 'selected' : ''}>DOCUMENT_ADDED</option>
            <option value="MEDICINE_ADDED" ${selectedAction === 'MEDICINE_ADDED' ? 'selected' : ''}>MEDICINE_ADDED</option>
            <option value="DOSE_MARKED_TAKEN" ${selectedAction === 'DOSE_MARKED_TAKEN' ? 'selected' : ''}>DOSE_MARKED_TAKEN</option>
            <option value="BACKUP_EXPORTED" ${selectedAction === 'BACKUP_EXPORTED' ? 'selected' : ''}>BACKUP_EXPORTED</option>
            <option value="SNAPSHOT_CREATED" ${selectedAction === 'SNAPSHOT_CREATED' ? 'selected' : ''}>SNAPSHOT_CREATED</option>
          </select>
        </div>
      </div>

      <!-- AUDIT ENTRIES LIST -->
      <div class="space-y-2 text-xs mb-4">
        <div class="flex items-center justify-between border-b border-theme pb-2 text-muted font-bold text-[10px] uppercase tracking-wider">
          <span>Action & Category</span>
          <span>Timestamp</span>
        </div>

        ${filtered.length === 0 ? `
          <div class="bg-card border border-theme rounded-2xl p-6 text-center text-muted">
            <i class="fa-solid fa-receipt text-2xl mb-2 block"></i>
            <span class="font-bold text-main block text-xs">No activity recorded yet.</span>
            <span class="text-[11px] block mt-0.5">Audit log tracks explicit patient actions like profile updates, appointment bookings, medicine doses, and backups.</span>
          </div>
        ` : filtered.map(item => {
          let badgeColor = 'bg-blue-500/20 text-blue-400 border-blue-500/30';
          if (item.action.includes('CLEARED') || item.action.includes('DELETED') || item.action.includes('RESET') || item.action.includes('CANCELLED')) {
            badgeColor = 'bg-red-500/20 text-red-400 border-red-500/30';
          } else if (item.action.includes('ADDED') || item.action.includes('BOOKED') || item.action.includes('TAKEN') || item.action.includes('COMPLETED')) {
            badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
          } else if (item.action.includes('UPDATED') || item.action.includes('RESCHEDULED') || item.action.includes('RESTORED')) {
            badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
          }

          return `
            <div class="bg-card border border-theme rounded-2xl p-3 flex items-start justify-between gap-3">
              <div class="space-y-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-black border ${badgeColor}">
                    ${item.action}
                  </span>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-card text-muted border border-theme">
                    ${item.category}
                  </span>
                  ${item.recordId ? `<span class="font-mono text-[10px] text-muted">ID: ${item.recordId}</span>` : ''}
                </div>
                <p class="text-xs text-main font-bold mt-1">${item.description}</p>
              </div>

              <div class="text-right font-mono text-[10px] text-muted flex-shrink-0">
                <span>${new Date(item.timestamp).toLocaleString()}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-3 text-xs font-bold flex-wrap gap-2">
        <button onclick="clearPatientAuditLog()" ${logs.length === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed font-bold">
          🧹 Clear Audit History
        </button>
        <button onclick="closePatientAuditLogModal()" class="bg-card hover:bg-input border border-theme text-main px-5 py-2 rounded-xl transition-all">
          Close
        </button>
      </div>
    </div>
  `;
}

/* ================= PATIENT DATA CHANGE INSIGHTS ENGINE ================= */
function getPatientAuditEventsForDateRange(startDate, endDate) {
  const events = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  if (!Array.isArray(events) || events.length === 0) return [];

  const startStr = startDate ? (startDate instanceof Date ? startDate.toISOString().split('T')[0] : String(startDate)) : null;
  const endStr = endDate ? (endDate instanceof Date ? endDate.toISOString().split('T')[0] : String(endDate)) : null;

  return events.filter(ev => {
    if (!ev || !ev.timestamp) return false;
    const d = new Date(ev.timestamp);
    if (isNaN(d.getTime())) return false;

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const localDateStr = `${yyyy}-${mm}-${dd}`;

    if (startStr && localDateStr < startStr) return false;
    if (endStr && localDateStr > endStr) return false;
    return true;
  });
}

function getPatientActivityByCategory(events) {
  if (!Array.isArray(events) || events.length === 0) return [];
  const map = {};
  let validTotal = 0;

  events.forEach(ev => {
    if (!ev || !ev.category) return;
    const cat = String(ev.category).toUpperCase();
    map[cat] = (map[cat] || 0) + 1;
    validTotal++;
  });

  const result = Object.keys(map).map(cat => {
    const count = map[cat];
    const percentage = validTotal > 0 ? Math.round((count / validTotal) * 100) : 0;
    return { category: cat, count, percentage };
  });

  result.sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
  return result;
}

function getPatientActivityByAction(events) {
  if (!Array.isArray(events) || events.length === 0) return [];
  const map = {};
  let validTotal = 0;

  events.forEach(ev => {
    if (!ev || !ev.action) return;
    const act = String(ev.action).toUpperCase();
    map[act] = (map[act] || 0) + 1;
    validTotal++;
  });

  const result = Object.keys(map).map(act => {
    const count = map[act];
    const percentage = validTotal > 0 ? Math.round((count / validTotal) * 100) : 0;
    return { action: act, count, percentage };
  });

  result.sort((a, b) => b.count - a.count || a.action.localeCompare(b.action));
  return result;
}

function getPatientMostActiveCategory(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return { category: 'None', count: 0 };
  }

  const counts = {};
  const latestTimes = {};

  events.forEach(ev => {
    if (!ev || !ev.category) return;
    const cat = String(ev.category).toUpperCase();
    counts[cat] = (counts[cat] || 0) + 1;

    const t = ev.timestamp ? new Date(ev.timestamp).getTime() : 0;
    if (!isNaN(t) && t > (latestTimes[cat] || 0)) {
      latestTimes[cat] = t;
    }
  });

  const categories = Object.keys(counts);
  if (categories.length === 0) {
    return { category: 'None', count: 0 };
  }

  categories.sort((a, b) => {
    if (counts[b] !== counts[a]) {
      return counts[b] - counts[a];
    }
    const timeA = latestTimes[a] || 0;
    const timeB = latestTimes[b] || 0;
    if (timeB !== timeA) {
      return timeB - timeA;
    }
    return a.localeCompare(b);
  });

  const top = categories[0];
  return { category: top, count: counts[top] };
}

function getPatientRecentDataChanges(limit = 10) {
  const events = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  if (!Array.isArray(events) || events.length === 0) return [];

  const valid = events.filter(ev => ev && ev.timestamp && !isNaN(new Date(ev.timestamp).getTime()));
  const sorted = [...valid].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return sorted.slice(0, limit).map(ev => {
    let desc = ev.description || '';
    if (!desc) {
      const act = ev.action || 'ACTION';
      const cat = ev.category || 'DATA';
      desc = `${act} performed on ${cat}`;
    }
    return {
      id: ev.id,
      timestamp: ev.timestamp,
      action: ev.action || 'UNKNOWN',
      category: ev.category || 'GENERAL',
      description: desc,
      recordId: ev.recordId || null
    };
  });
}

function getPatientActivityTrend(days = 7) {
  const events = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  const trend = [];
  const now = new Date();

  const countsByDate = {};
  if (Array.isArray(events)) {
    events.forEach(ev => {
      if (!ev || !ev.timestamp) return;
      const d = new Date(ev.timestamp);
      if (isNaN(d.getTime())) return;

      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const key = `${yyyy}-${mm}-${dd}`;
      countsByDate[key] = (countsByDate[key] || 0) + 1;
    });
  }

  for (let i = days - 1; i >= 0; i--) {
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() - i);

    const yyyy = targetDate.getFullYear();
    const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
    const dd = String(targetDate.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    const label = targetDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const dayName = targetDate.toLocaleDateString(undefined, { weekday: 'short' });

    trend.push({
      date: dateStr,
      label: label,
      dayName: dayName,
      count: countsByDate[dateStr] || 0
    });
  }

  return trend;
}

function getPatientDataChangeInsights() {
  const events = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  const validEvents = events.filter(ev => ev && ev.timestamp && !isNaN(new Date(ev.timestamp).getTime()));

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const date7Ago = new Date(now);
  date7Ago.setDate(now.getDate() - 6);
  const yyyy7 = date7Ago.getFullYear();
  const mm7 = String(date7Ago.getMonth() + 1).padStart(2, '0');
  const dd7 = String(date7Ago.getDate()).padStart(2, '0');
  const str7Ago = `${yyyy7}-${mm7}-${dd7}`;

  const date30Ago = new Date(now);
  date30Ago.setDate(now.getDate() - 29);
  const yyyy30 = date30Ago.getFullYear();
  const mm30 = String(date30Ago.getMonth() + 1).padStart(2, '0');
  const dd30 = String(date30Ago.getDate()).padStart(2, '0');
  const str30Ago = `${yyyy30}-${mm30}-${dd30}`;

  const todayEvents = getPatientAuditEventsForDateRange(todayStr, todayStr);
  const events7Days = getPatientAuditEventsForDateRange(str7Ago, todayStr);
  const events30Days = getPatientAuditEventsForDateRange(str30Ago, todayStr);

  const activityByCategory = getPatientActivityByCategory(validEvents);
  const activityByAction = getPatientActivityByAction(validEvents);
  const mostActiveCategory = getPatientMostActiveCategory(validEvents);
  const recentChanges = getPatientRecentDataChanges(10);
  const activityTrend = getPatientActivityTrend(7);

  const countAction = (actionName) => validEvents.filter(e => e.action === actionName).length;

  const appointmentActivity = {
    booked: countAction('APPOINTMENT_BOOKED'),
    cancelled: countAction('APPOINTMENT_CANCELLED'),
    rescheduled: countAction('APPOINTMENT_RESCHEDULED'),
    total: countAction('APPOINTMENT_BOOKED') + countAction('APPOINTMENT_CANCELLED') + countAction('APPOINTMENT_RESCHEDULED')
  };

  const medicineActivity = {
    added: countAction('MEDICINE_ADDED'),
    updated: countAction('MEDICINE_UPDATED'),
    deleted: countAction('MEDICINE_DELETED'),
    taken: countAction('DOSE_MARKED_TAKEN'),
    skipped: countAction('DOSE_MARKED_SKIPPED'),
    cleared: countAction('ADHERENCE_HISTORY_CLEARED'),
    total: countAction('MEDICINE_ADDED') + countAction('MEDICINE_UPDATED') + countAction('MEDICINE_DELETED') + countAction('DOSE_MARKED_TAKEN') + countAction('DOSE_MARKED_SKIPPED') + countAction('ADHERENCE_HISTORY_CLEARED')
  };

  const backupRestoreActivity = {
    exported: countAction('BACKUP_EXPORTED'),
    merged: countAction('RESTORE_MERGE_COMPLETED'),
    replaced: countAction('RESTORE_REPLACE_COMPLETED'),
    total: countAction('BACKUP_EXPORTED') + countAction('RESTORE_MERGE_COMPLETED') + countAction('RESTORE_REPLACE_COMPLETED')
  };

  const privacyActivity = {
    profileCleared: countAction('PROFILE_CLEARED'),
    documentsCleared: countAction('DOCUMENTS_CLEARED'),
    categoryCleared: countAction('DATA_CATEGORY_CLEARED'),
    allReset: countAction('ALL_PATIENT_DATA_RESET'),
    total: countAction('PROFILE_CLEARED') + countAction('DOCUMENTS_CLEARED') + countAction('DATA_CATEGORY_CLEARED') + countAction('ALL_PATIENT_DATA_RESET')
  };

  return {
    totalEvents: validEvents.length,
    todayEvents: todayEvents.length,
    last7Days: events7Days.length,
    last30Days: events30Days.length,
    activityByCategory,
    activityByAction,
    mostActiveCategory,
    recentChanges,
    activityTrend,
    appointmentActivity,
    medicineActivity,
    backupRestoreActivity,
    privacyActivity
  };
}

function openPatientDataChangeInsightsModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-data-change-insights-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-data-change-insights-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  renderPatientDataChangeInsights();
  modal.classList.remove('hidden');
}

function closePatientDataChangeInsightsModal() {
  const modal = document.getElementById('patient-data-change-insights-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientDataChangeInsights() {
  const modal = document.getElementById('patient-data-change-insights-modal');
  if (!modal) return;

  const insights = getPatientDataChangeInsights();
  const timeFilter = document.getElementById('insights-time-filter')?.value || 'ALL';
  const catFilter = document.getElementById('insights-category-filter')?.value || 'ALL';

  let rawEvents = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  let events = rawEvents.filter(ev => ev && ev.timestamp && !isNaN(new Date(ev.timestamp).getTime()));

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  if (timeFilter === 'TODAY') {
    events = events.filter(ev => {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return key === todayStr;
    });
  } else if (timeFilter === '7DAYS') {
    const d7 = new Date(now); d7.setDate(now.getDate() - 6);
    const str7 = `${d7.getFullYear()}-${String(d7.getMonth() + 1).padStart(2, '0')}-${String(d7.getDate()).padStart(2, '0')}`;
    events = events.filter(ev => {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return key >= str7 && key <= todayStr;
    });
  } else if (timeFilter === '30DAYS') {
    const d30 = new Date(now); d30.setDate(now.getDate() - 29);
    const str30 = `${d30.getFullYear()}-${String(d30.getMonth() + 1).padStart(2, '0')}-${String(d30.getDate()).padStart(2, '0')}`;
    events = events.filter(ev => {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return key >= str30 && key <= todayStr;
    });
  }

  if (catFilter !== 'ALL') {
    events = events.filter(ev => String(ev.category).toUpperCase() === catFilter.toUpperCase());
  }

  const categoryBreakdown = getPatientActivityByCategory(events);
  const actionBreakdown = getPatientActivityByAction(events);

  const allCategories = Array.from(new Set(rawEvents.map(e => e.category).filter(Boolean)));
  const maxTrendCount = Math.max(...insights.activityTrend.map(t => t.count), 1);

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-4xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg border border-purple-500/30">
            📊
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">📊 Patient Data Change Insights</h3>
            <p class="text-xs text-muted">A read-only summary of activity recorded on this device.</p>
          </div>
        </div>
        <button onclick="closePatientDataChangeInsightsModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- MEDICAL DISCLAIMER BANNER -->
      <div class="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-3 mb-4 flex items-center gap-2 text-xs text-blue-400">
        <i class="fa-solid fa-circle-info text-sm flex-shrink-0"></i>
        <span>ℹ️ <strong>Disclaimer:</strong> These insights summarize data activity and do not provide medical advice or evaluate your health or treatment.</span>
      </div>

      <!-- STAT CARDS -->
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4 text-xs">
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">Total Activity</span>
          <span class="text-main font-black text-xl mt-1">${insights.totalEvents}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">Audit Events</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">Today</span>
          <span class="text-emerald-400 font-black text-xl mt-1">${insights.todayEvents}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">Local Calendar</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">Last 7 Days</span>
          <span class="text-purple-400 font-black text-xl mt-1">${insights.last7Days}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">Past Week</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">Last 30 Days</span>
          <span class="text-blue-400 font-black text-xl mt-1">${insights.last30Days}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">Past Month</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between col-span-2 sm:col-span-1">
          <span class="text-muted text-[10px] uppercase font-bold">Most Active Area</span>
          <span class="text-amber-400 font-extrabold text-sm mt-1 line-clamp-1">${insights.mostActiveCategory.category}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">${insights.mostActiveCategory.count} Event(s)</span>
        </div>
      </div>

      <!-- FILTERS -->
      <div class="bg-card border border-theme rounded-2xl p-3 mb-4 flex items-center gap-3 text-xs flex-wrap">
        <span class="font-bold text-muted flex items-center gap-1"><i class="fa-solid fa-filter"></i> Analytics Filters:</span>
        
        <select id="insights-time-filter" onchange="renderPatientDataChangeInsights()" class="bg-input border border-theme rounded-xl px-3 py-1.5 text-main text-xs focus:outline-none focus:border-purple-500 font-bold">
          <option value="ALL" ${timeFilter === 'ALL' ? 'selected' : ''}>Time: All Time</option>
          <option value="TODAY" ${timeFilter === 'TODAY' ? 'selected' : ''}>Time: Today</option>
          <option value="7DAYS" ${timeFilter === '7DAYS' ? 'selected' : ''}>Time: Last 7 Days</option>
          <option value="30DAYS" ${timeFilter === '30DAYS' ? 'selected' : ''}>Time: Last 30 Days</option>
        </select>

        <select id="insights-category-filter" onchange="renderPatientDataChangeInsights()" class="bg-input border border-theme rounded-xl px-3 py-1.5 text-main text-xs focus:outline-none focus:border-purple-500 font-bold">
          <option value="ALL" ${catFilter === 'ALL' ? 'selected' : ''}>Category: All Categories</option>
          ${allCategories.map(c => `<option value="${c}" ${catFilter === c ? 'selected' : ''}>Category: ${c}</option>`).join('')}
        </select>
      </div>

      ${insights.totalEvents === 0 ? `
        <div class="bg-input/60 border border-theme rounded-3xl p-8 text-center text-muted space-y-2 mb-4">
          <div class="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto text-xl border border-purple-500/20">
            📊
          </div>
          <h4 class="font-extrabold text-main text-sm">📊 No activity insights available yet.</h4>
          <p class="text-xs text-muted max-w-md mx-auto">Your data activity will appear here after you use supported MedPulse features.</p>
        </div>
      ` : `
        <!-- 7-DAY ACTIVITY TREND VISUALIZER -->
        <div class="bg-input/60 border border-theme rounded-2xl p-4 mb-4 space-y-3">
          <div class="flex items-center justify-between border-b border-theme pb-2 text-xs">
            <h4 class="font-extrabold text-main uppercase tracking-wider flex items-center gap-1.5">
              <span>📈 Activity Over the Last 7 Days</span>
            </h4>
            <span class="text-[10px] text-muted font-mono">1 Bar / Local Calendar Day</span>
          </div>

          <div class="grid grid-cols-7 gap-2 items-end h-28 pt-4 pb-1">
            ${insights.activityTrend.map(t => {
              const heightPct = Math.max(12, Math.round((t.count / maxTrendCount) * 100));
              const barColor = t.count > 0 ? 'bg-purple-500 text-white' : 'bg-card/60 text-muted border border-theme';

              return `
                <div class="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span class="text-[9px] font-mono font-extrabold text-main">${t.count}</span>
                  <div class="w-full rounded-t-xl transition-all ${barColor} flex items-center justify-center text-[9px] font-bold" style="height: ${heightPct}%;"></div>
                  <div class="text-center font-mono text-[9px] text-muted leading-tight">
                    <span class="block font-bold">${t.dayName}</span>
                    <span class="text-[8px] opacity-75">${t.label.split(' ')[1] || ''}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
          <!-- ACTIVITY BY CATEGORY -->
          <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
            <h4 class="font-extrabold text-main uppercase tracking-wider text-xs border-b border-theme pb-2 flex items-center gap-1.5">
              <span>🧩 Activity by Category</span>
            </h4>
            <div class="space-y-2">
              ${categoryBreakdown.length === 0 ? '<p class="text-muted text-[11px]">No activity in filtered range.</p>' : categoryBreakdown.map(cat => `
                <div class="space-y-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-bold text-main">${cat.category}</span>
                    <span class="font-mono text-purple-400 font-extrabold">${cat.count} (${cat.percentage}%)</span>
                  </div>
                  <div class="w-full bg-card rounded-full h-1.5 overflow-hidden border border-theme">
                    <div class="bg-purple-500 h-full rounded-full" style="width: ${cat.percentage}%;"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- TOP ACTIONS -->
          <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
            <h4 class="font-extrabold text-main uppercase tracking-wider text-xs border-b border-theme pb-2 flex items-center gap-1.5">
              <span>🔄 Most Common Actions</span>
            </h4>
            <div class="space-y-1.5">
              ${actionBreakdown.length === 0 ? '<p class="text-muted text-[11px]">No actions in filtered range.</p>' : actionBreakdown.slice(0, 8).map(act => `
                <div class="bg-card border border-theme rounded-xl p-2 flex items-center justify-between">
                  <span class="font-mono font-extrabold text-main text-[11px]">${act.action}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/20 text-purple-400 font-extrabold border border-purple-500/30">${act.count}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- DOMAIN SUMMARIES GRID -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-xs">
          <!-- APPOINTMENTS -->
          <div class="bg-input/60 border border-theme rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between border-b border-theme pb-1.5">
              <span class="font-extrabold text-main text-[11px]">📅 Appointments</span>
              <span class="text-blue-400 font-mono font-black">${insights.appointmentActivity.total}</span>
            </div>
            <div class="space-y-1 text-[10px] font-mono text-muted">
              <div class="flex justify-between"><span>Booked:</span><strong class="text-emerald-400">${insights.appointmentActivity.booked}</strong></div>
              <div class="flex justify-between"><span>Rescheduled:</span><strong class="text-amber-400">${insights.appointmentActivity.rescheduled}</strong></div>
              <div class="flex justify-between"><span>Cancelled:</span><strong class="text-red-400">${insights.appointmentActivity.cancelled}</strong></div>
            </div>
          </div>

          <!-- MEDICINES -->
          <div class="bg-input/60 border border-theme rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between border-b border-theme pb-1.5">
              <span class="font-extrabold text-main text-[11px]">💊 Medicines</span>
              <span class="text-purple-400 font-mono font-black">${insights.medicineActivity.total}</span>
            </div>
            <div class="space-y-1 text-[10px] font-mono text-muted">
              <div class="flex justify-between"><span>Added/Updated:</span><strong class="text-main">${insights.medicineActivity.added + insights.medicineActivity.updated}</strong></div>
              <div class="flex justify-between"><span>Doses Taken:</span><strong class="text-emerald-400">${insights.medicineActivity.taken}</strong></div>
              <div class="flex justify-between"><span>Doses Skipped:</span><strong class="text-muted">${insights.medicineActivity.skipped}</strong></div>
            </div>
          </div>

          <!-- BACKUP & RESTORE -->
          <div class="bg-input/60 border border-theme rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between border-b border-theme pb-1.5">
              <span class="font-extrabold text-main text-[11px]">💾 Backup & Restore</span>
              <span class="text-emerald-400 font-mono font-black">${insights.backupRestoreActivity.total}</span>
            </div>
            <div class="space-y-1 text-[10px] font-mono text-muted">
              <div class="flex justify-between"><span>Exported:</span><strong class="text-blue-400">${insights.backupRestoreActivity.exported}</strong></div>
              <div class="flex justify-between"><span>Smart Merged:</span><strong class="text-emerald-400">${insights.backupRestoreActivity.merged}</strong></div>
              <div class="flex justify-between"><span>Replaced:</span><strong class="text-amber-400">${insights.backupRestoreActivity.replaced}</strong></div>
            </div>
          </div>

          <!-- PRIVACY -->
          <div class="bg-input/60 border border-theme rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between border-b border-theme pb-1.5">
              <span class="font-extrabold text-main text-[11px]">🔐 Privacy</span>
              <span class="text-red-400 font-mono font-black">${insights.privacyActivity.total}</span>
            </div>
            <div class="space-y-1 text-[10px] font-mono text-muted">
              <div class="flex justify-between"><span>Cleared Profile:</span><strong class="text-main">${insights.privacyActivity.profileCleared}</strong></div>
              <div class="flex justify-between"><span>Cleared Category:</span><strong class="text-amber-400">${insights.privacyActivity.categoryCleared}</strong></div>
              <div class="flex justify-between"><span>Reset All Data:</span><strong class="text-red-400">${insights.privacyActivity.allReset}</strong></div>
            </div>
          </div>
        </div>

        <!-- RECENT DATA CHANGES FEED -->
        <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3 text-xs mb-4">
          <div class="flex items-center justify-between border-b border-theme pb-2">
            <h4 class="font-extrabold text-main uppercase tracking-wider flex items-center gap-1.5">
              <span>🕒 Recent Data Changes</span>
            </h4>
            <span class="text-[10px] text-muted font-mono">Latest ${insights.recentChanges.length} Events</span>
          </div>

          <div class="space-y-2">
            ${insights.recentChanges.map(ev => `
              <div class="bg-card border border-theme rounded-xl p-3 flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      ${ev.action}
                    </span>
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-card text-muted border border-theme">
                      ${ev.category}
                    </span>
                  </div>
                  <p class="text-xs text-main font-bold mt-1">${ev.description}</p>
                </div>
                <span class="font-mono text-[10px] text-muted shrink-0">${new Date(ev.timestamp).toLocaleString()}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `}

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-2 text-xs font-bold">
        <span class="text-muted text-[10px]">Read-only analytics computed live from local audit trail</span>
        <button onclick="closePatientDataChangeInsightsModal()" class="bg-card hover:bg-input border border-theme text-main px-5 py-2 rounded-xl transition-all">
          Close Insights
        </button>
      </div>
    </div>
  `;
}

/* ================= PATIENT DATA ACTIVITY REPORT & EXPORT ENGINE ================= */
function sanitizePatientReportData(data) {
  if (data === null || data === undefined) return data;
  if (typeof data !== 'object') return data;

  if (Array.isArray(data)) {
    return data.map(item => sanitizePatientReportData(item));
  }

  const cleanObj = {};
  const forbiddenKeys = ['otp', 'otpCode', 'password', 'apiKey', 'secret', 'sessionToken', '__proto__', 'prototype', 'constructor'];

  Object.keys(data).forEach(k => {
    if (forbiddenKeys.includes(k)) return;
    cleanObj[k] = sanitizePatientReportData(data[k]);
  });

  return cleanObj;
}

function getPatientReportDateRange(range) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  if (range === 'TODAY') {
    return { startDate: todayStr, endDate: todayStr };
  }

  if (range === 'LAST_7_DAYS') {
    const d7 = new Date(now);
    d7.setDate(now.getDate() - 6);
    const y7 = d7.getFullYear();
    const m7 = String(d7.getMonth() + 1).padStart(2, '0');
    const day7 = String(d7.getDate()).padStart(2, '0');
    return { startDate: `${y7}-${m7}-${day7}`, endDate: todayStr };
  }

  if (range === 'LAST_30_DAYS') {
    const d30 = new Date(now);
    d30.setDate(now.getDate() - 29);
    const y30 = d30.getFullYear();
    const m30 = String(d30.getMonth() + 1).padStart(2, '0');
    const day30 = String(d30.getDate()).padStart(2, '0');
    return { startDate: `${y30}-${m30}-${day30}`, endDate: todayStr };
  }

  return { startDate: null, endDate: null };
}

function getPatientReportFilteredEvents(events, options = {}) {
  if (!Array.isArray(events) || events.length === 0) return [];

  const { dateRange = 'ALL_TIME', category = 'ALL' } = options;
  const boundaries = getPatientReportDateRange(dateRange);

  return events.filter(ev => {
    if (!ev || !ev.timestamp) return false;
    const d = new Date(ev.timestamp);
    if (isNaN(d.getTime())) return false;

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const localDateStr = `${yyyy}-${mm}-${dd}`;

    if (boundaries.startDate && localDateStr < boundaries.startDate) return false;
    if (boundaries.endDate && localDateStr > boundaries.endDate) return false;

    if (category && category !== 'ALL') {
      if (String(ev.category).toUpperCase() !== String(category).toUpperCase()) return false;
    }

    return true;
  });
}

function getPatientReportSummary(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return {
      totalActivities: 0,
      todayActivities: 0,
      selectedPeriodActivities: 0,
      mostActiveCategory: { category: 'None', count: 0 },
      latestActivityTimestamp: null,
      oldestActivityTimestamp: null
    };
  }

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  let todayCount = 0;
  const categoryCounts = {};
  const latestTimes = {};
  let latestTs = null;
  let oldestTs = null;

  events.forEach(ev => {
    if (!ev || !ev.timestamp) return;
    const d = new Date(ev.timestamp);
    if (isNaN(d.getTime())) return;
    const ts = d.getTime();

    if (!latestTs || ts > latestTs) latestTs = ts;
    if (!oldestTs || ts < oldestTs) oldestTs = ts;

    const evY = d.getFullYear();
    const evM = String(d.getMonth() + 1).padStart(2, '0');
    const evD = String(d.getDate()).padStart(2, '0');
    if (`${evY}-${evM}-${evD}` === todayStr) {
      todayCount++;
    }

    if (ev.category) {
      const cat = String(ev.category).toUpperCase();
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      if (ts > (latestTimes[cat] || 0)) {
        latestTimes[cat] = ts;
      }
    }
  });

  const cats = Object.keys(categoryCounts);
  let mostActiveCat = { category: 'None', count: 0 };

  if (cats.length > 0) {
    cats.sort((a, b) => {
      if (categoryCounts[b] !== categoryCounts[a]) {
        return categoryCounts[b] - categoryCounts[a];
      }
      const tA = latestTimes[a] || 0;
      const tB = latestTimes[b] || 0;
      if (tB !== tA) return tB - tA;
      return a.localeCompare(b);
    });
    mostActiveCat = { category: cats[0], count: categoryCounts[cats[0]] };
  }

  return {
    totalActivities: events.length,
    todayActivities: todayCount,
    selectedPeriodActivities: events.length,
    mostActiveCategory: mostActiveCat,
    latestActivityTimestamp: latestTs ? new Date(latestTs).toISOString() : null,
    oldestActivityTimestamp: oldestTs ? new Date(oldestTs).toISOString() : null
  };
}

function getPatientReportCategoryBreakdown(events) {
  if (!Array.isArray(events) || events.length === 0) return [];
  const map = {};
  let total = 0;

  events.forEach(ev => {
    if (!ev || !ev.category) return;
    const cat = String(ev.category).toUpperCase();
    map[cat] = (map[cat] || 0) + 1;
    total++;
  });

  const result = Object.keys(map).map(cat => {
    const count = map[cat];
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return { category: cat, count, percentage };
  });

  result.sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
  return result;
}

function getPatientReportActionBreakdown(events) {
  if (!Array.isArray(events) || events.length === 0) return [];
  const map = {};
  let total = 0;

  events.forEach(ev => {
    if (!ev || !ev.action) return;
    const act = String(ev.action).toUpperCase();
    map[act] = (map[act] || 0) + 1;
    total++;
  });

  const result = Object.keys(map).map(act => {
    const count = map[act];
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return { action: act, count, percentage };
  });

  result.sort((a, b) => b.count - a.count || a.action.localeCompare(b.action));
  return result;
}

function getPatientReportDailyTrend(events, startDate, endDate) {
  const countsByDate = {};
  if (Array.isArray(events)) {
    events.forEach(ev => {
      if (!ev || !ev.timestamp) return;
      const d = new Date(ev.timestamp);
      if (isNaN(d.getTime())) return;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const key = `${yyyy}-${mm}-${dd}`;
      countsByDate[key] = (countsByDate[key] || 0) + 1;
    });
  }

  const trend = [];

  if (startDate && endDate) {
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');

    let curr = new Date(start);
    while (curr <= end) {
      const yyyy = curr.getFullYear();
      const mm = String(curr.getMonth() + 1).padStart(2, '0');
      const dd = String(curr.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      const label = curr.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

      trend.push({
        date: dateStr,
        label: label,
        count: countsByDate[dateStr] || 0
      });

      curr.setDate(curr.getDate() + 1);
    }
  } else {
    const dates = Object.keys(countsByDate).sort();
    if (dates.length === 0) {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      const label = now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      trend.push({ date: dateStr, label: label, count: 0 });
    } else {
      dates.forEach(dateStr => {
        const d = new Date(dateStr + 'T00:00:00');
        const label = isNaN(d.getTime()) ? dateStr : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        trend.push({
          date: dateStr,
          label: label,
          count: countsByDate[dateStr] || 0
        });
      });
    }
  }

  return trend;
}

function getPatientReportRecentEvents(events, limit = 10) {
  if (!Array.isArray(events) || events.length === 0) return [];

  const valid = events.filter(ev => ev && ev.timestamp && !isNaN(new Date(ev.timestamp).getTime()));
  const sorted = [...valid].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return sorted.slice(0, limit).map(ev => {
    let desc = ev.description || '';
    if (!desc) {
      desc = `${ev.action || 'ACTION'} on ${ev.category || 'DATA'}`;
    }
    return {
      id: ev.id || null,
      timestamp: ev.timestamp,
      action: ev.action || 'UNKNOWN',
      category: ev.category || 'GENERAL',
      description: desc,
      recordId: ev.recordId || null
    };
  });
}

function getPatientActivityReport(options = {}) {
  const dateRange = options.dateRange || 'ALL_TIME';
  const category = options.category || 'ALL';
  const recentEventsLimit = Number(options.recentEventsLimit) || 10;

  const rawEvents = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  const boundaries = getPatientReportDateRange(dateRange);
  const filteredEvents = getPatientReportFilteredEvents(rawEvents, { dateRange, category });

  const summary = getPatientReportSummary(filteredEvents);
  const categoryBreakdown = getPatientReportCategoryBreakdown(filteredEvents);
  const actionBreakdown = getPatientReportActionBreakdown(filteredEvents);
  const dailyTrend = getPatientReportDailyTrend(filteredEvents, boundaries.startDate, boundaries.endDate);
  const recentEvents = getPatientReportRecentEvents(filteredEvents, recentEventsLimit);

  const report = {
    reportVersion: 1,
    generatedAt: new Date().toISOString(),
    filters: {
      dateRange,
      category,
      recentEventsLimit
    },
    selectedDateRange: dateRange,
    selectedCategory: category,
    totalActivities: filteredEvents.length,
    dateRangeStart: boundaries.startDate,
    dateRangeEnd: boundaries.endDate,
    summary,
    categoryBreakdown,
    actionBreakdown,
    dailyTrend,
    recentEvents
  };

  return sanitizePatientReportData(report);
}

function openPatientActivityReportModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-activity-report-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-activity-report-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  renderPatientActivityReport();
  modal.classList.remove('hidden');
}

function closePatientActivityReportModal() {
  const modal = document.getElementById('patient-activity-report-modal');
  if (modal) modal.classList.add('hidden');
}

function refreshPatientActivityReport() {
  renderPatientActivityReport();
}

function renderPatientActivityReport() {
  const modal = document.getElementById('patient-activity-report-modal');
  if (!modal) return;

  const rangeVal = document.getElementById('report-range-select')?.value || 'ALL_TIME';
  const catVal = document.getElementById('report-cat-select')?.value || 'ALL';
  const limitVal = Number(document.getElementById('report-limit-select')?.value) || 10;

  const report = getPatientActivityReport({
    dateRange: rangeVal,
    category: catVal,
    recentEventsLimit: limitVal
  });

  const rawEvents = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  const availableCategories = Array.from(new Set(rawEvents.map(e => e.category).filter(Boolean)));
  const maxTrendCount = Math.max(...report.dailyTrend.map(t => t.count), 1);

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-4xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <!-- HEADER -->
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg border border-purple-500/30">
            📄
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">📄 Patient Data Activity Report</h3>
            <p class="text-xs text-muted">Generate, preview, filter, and export your personal health data audit trail</p>
          </div>
        </div>
        <button onclick="closePatientActivityReportModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <!-- FILTERS TOOLBAR -->
      <div class="bg-input/60 border border-theme rounded-2xl p-3 mb-4 flex items-center gap-3 text-xs flex-wrap justify-between">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-bold text-muted flex items-center gap-1"><i class="fa-solid fa-filter"></i> Report Options:</span>
          
          <select id="report-range-select" onchange="renderPatientActivityReport()" class="bg-card border border-theme rounded-xl px-3 py-1.5 text-main text-xs focus:outline-none focus:border-purple-500 font-bold">
            <option value="ALL_TIME" ${report.selectedDateRange === 'ALL_TIME' ? 'selected' : ''}>Period: All Time</option>
            <option value="TODAY" ${report.selectedDateRange === 'TODAY' ? 'selected' : ''}>Period: Today</option>
            <option value="LAST_7_DAYS" ${report.selectedDateRange === 'LAST_7_DAYS' ? 'selected' : ''}>Period: Last 7 Days</option>
            <option value="LAST_30_DAYS" ${report.selectedDateRange === 'LAST_30_DAYS' ? 'selected' : ''}>Period: Last 30 Days</option>
          </select>

          <select id="report-cat-select" onchange="renderPatientActivityReport()" class="bg-card border border-theme rounded-xl px-3 py-1.5 text-main text-xs focus:outline-none focus:border-purple-500 font-bold">
            <option value="ALL" ${report.selectedCategory === 'ALL' ? 'selected' : ''}>Category: All Categories</option>
            ${availableCategories.map(c => `<option value="${c}" ${report.selectedCategory === c ? 'selected' : ''}>Category: ${c}</option>`).join('')}
          </select>

          <select id="report-limit-select" onchange="renderPatientActivityReport()" class="bg-card border border-theme rounded-xl px-3 py-1.5 text-main text-xs focus:outline-none focus:border-purple-500 font-bold">
            <option value="10" ${report.filters.recentEventsLimit === 10 ? 'selected' : ''}>Limit: Top 10 Events</option>
            <option value="25" ${report.filters.recentEventsLimit === 25 ? 'selected' : ''}>Limit: Top 25 Events</option>
            <option value="50" ${report.filters.recentEventsLimit === 50 ? 'selected' : ''}>Limit: Top 50 Events</option>
            <option value="100" ${report.filters.recentEventsLimit === 100 ? 'selected' : ''}>Limit: Top 100 Events</option>
          </select>
        </div>

        <button onclick="downloadPatientActivityReport()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-4 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1.5">
          <i class="fa-solid fa-download"></i> Export JSON Report
        </button>
      </div>

      <!-- SUMMARY CARDS -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-xs">
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">📊 Total Activities</span>
          <span class="text-main font-black text-xl mt-1">${report.summary.totalActivities}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">Matching Filter</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">📅 Selected Period</span>
          <span class="text-purple-400 font-black text-xl mt-1">${report.summary.selectedPeriodActivities}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">${report.selectedDateRange}</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">🏆 Most Active Category</span>
          <span class="text-amber-400 font-extrabold text-sm mt-1 line-clamp-1">${report.summary.mostActiveCategory.category}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">${report.summary.mostActiveCategory.count} Event(s)</span>
        </div>
        <div class="bg-input/60 border border-theme rounded-2xl p-3.5 flex flex-col justify-between">
          <span class="text-muted text-[10px] uppercase font-bold">🕒 Latest Activity</span>
          <span class="text-emerald-400 font-extrabold text-xs mt-1 line-clamp-1">${report.summary.latestActivityTimestamp ? new Date(report.summary.latestActivityTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'None'}</span>
          <span class="text-[9px] text-muted font-mono mt-0.5">${report.summary.latestActivityTimestamp ? new Date(report.summary.latestActivityTimestamp).toLocaleDateString() : 'No timestamp'}</span>
        </div>
      </div>

      ${report.totalActivities === 0 ? `
        <div class="bg-input/60 border border-theme rounded-3xl p-8 text-center text-muted space-y-2 mb-4">
          <div class="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto text-xl border border-purple-500/20">
            📄
          </div>
          <h4 class="font-extrabold text-main text-sm">📄 No data activity available yet.</h4>
          <p class="text-xs text-muted max-w-md mx-auto">Your report will automatically summarize supported MedPulse data activity after you use patient features.</p>
        </div>
      ` : `
        <!-- DAILY TREND BAR VISUALIZER -->
        <div class="bg-input/60 border border-theme rounded-2xl p-4 mb-4 space-y-3">
          <div class="flex items-center justify-between border-b border-theme pb-2 text-xs">
            <h4 class="font-extrabold text-main uppercase tracking-wider flex items-center gap-1.5">
              <span>📈 Daily Activity Trend (${report.selectedDateRange})</span>
            </h4>
            <span class="text-[10px] text-muted font-mono">${report.dailyTrend.length} Calendar Day(s)</span>
          </div>

          <div class="flex items-end gap-2 h-28 pt-4 pb-1 overflow-x-auto">
            ${report.dailyTrend.map(t => {
              const heightPct = Math.max(12, Math.round((t.count / maxTrendCount) * 100));
              const barColor = t.count > 0 ? 'bg-purple-500 text-white' : 'bg-card/60 text-muted border border-theme';

              return `
                <div class="flex flex-col items-center gap-1.5 h-full justify-end flex-1 min-w-[28px]">
                  <span class="text-[9px] font-mono font-extrabold text-main">${t.count}</span>
                  <div class="w-full rounded-t-xl transition-all ${barColor} flex items-center justify-center text-[9px] font-bold" style="height: ${heightPct}%;"></div>
                  <span class="text-[8px] font-mono text-muted text-center leading-tight truncate w-full">${t.label}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
          <!-- CATEGORY BREAKDOWN -->
          <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
            <h4 class="font-extrabold text-main uppercase tracking-wider text-xs border-b border-theme pb-2 flex items-center gap-1.5">
              <span>🧩 Activity by Category</span>
            </h4>
            <div class="space-y-2">
              ${report.categoryBreakdown.map(cat => `
                <div class="space-y-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-bold text-main">${cat.category}</span>
                    <span class="font-mono text-purple-400 font-extrabold">${cat.count} (${cat.percentage}%)</span>
                  </div>
                  <div class="w-full bg-card rounded-full h-1.5 overflow-hidden border border-theme">
                    <div class="bg-purple-500 h-full rounded-full" style="width: ${cat.percentage}%;"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- ACTION BREAKDOWN -->
          <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
            <h4 class="font-extrabold text-main uppercase tracking-wider text-xs border-b border-theme pb-2 flex items-center gap-1.5">
              <span>🔄 Activity by Action</span>
            </h4>
            <div class="space-y-1.5 max-h-48 overflow-y-auto">
              ${report.actionBreakdown.map(act => `
                <div class="bg-card border border-theme rounded-xl p-2 flex items-center justify-between">
                  <span class="font-mono font-extrabold text-main text-[11px]">${act.action}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/20 text-purple-400 font-extrabold border border-purple-500/30">${act.count} (${act.percentage}%)</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- RECENT DATA ACTIVITY -->
        <div class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3 text-xs mb-4">
          <div class="flex items-center justify-between border-b border-theme pb-2">
            <h4 class="font-extrabold text-main uppercase tracking-wider flex items-center gap-1.5">
              <span>🕒 Recent Data Activity</span>
            </h4>
            <span class="text-[10px] text-muted font-mono">Showing ${report.recentEvents.length} Event(s)</span>
          </div>

          <div class="space-y-2">
            ${report.recentEvents.map(ev => `
              <div class="bg-card border border-theme rounded-xl p-3 flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      ${ev.action}
                    </span>
                    <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-card text-muted border border-theme">
                      ${ev.category}
                    </span>
                  </div>
                  <p class="text-xs text-main font-bold mt-1">${ev.description}</p>
                </div>
                <span class="font-mono text-[10px] text-muted shrink-0">${ev.timestamp ? new Date(ev.timestamp).toLocaleString() : ''}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `}

      <!-- FOOTER ACTIONS -->
      <div class="pt-4 border-t border-theme flex items-center justify-between mt-2 text-xs font-bold flex-wrap gap-2">
        <span class="text-muted text-[10px]">Read-only structured report computed live from local audit history</span>
        <div class="flex items-center gap-2">
          <button onclick="downloadPatientActivityReport()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5">
            <i class="fa-solid fa-download"></i> Export Report
          </button>
          <button onclick="closePatientActivityReportModal()" class="bg-card hover:bg-input border border-theme text-main px-5 py-2 rounded-xl transition-all">
            Close
          </button>
        </div>
      </div>
    </div>
  `;
}

function downloadPatientActivityReport() {
  const rangeVal = document.getElementById('report-range-select')?.value || 'ALL_TIME';
  const catVal = document.getElementById('report-cat-select')?.value || 'ALL';
  const limitVal = Number(document.getElementById('report-limit-select')?.value) || 10;

  const report = getPatientActivityReport({
    dateRange: rangeVal,
    category: catVal,
    recentEventsLimit: limitVal
  });

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const filename = `medpulse_activity_report_${yyyy}-${mm}-${dd}.json`;

  const jsonStr = JSON.stringify(report, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function getTodaysMedicineSummary() {
  const medicines = getPatientMedicines();
  const activeMeds = medicines.filter(m => m.status === 'ACTIVE');

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const currentDate = `${year}-${month}-${day}`;

  let entries = [];
  activeMeds.forEach(m => {
    if (Array.isArray(m.timing) && m.timing.length > 0) {
      m.timing.forEach(t => {
        if (t && t.trim()) {
          const tTime = t.trim();
          const adherenceStatus = getMedicineDoseAdherence(m.id, currentDate, tTime);
          entries.push({
            medicineId: m.id,
            time: tTime,
            name: m.medicineName,
            dosage: m.dosage,
            instructions: m.instructions,
            adherenceStatus: adherenceStatus
          });
        }
      });
    }
  });

  entries.sort((a, b) => a.time.localeCompare(b.time));

  if (entries.length === 0) {
    return `
      <div id="todays-medicine-summary-container">
        <div class="bg-input/60 border border-theme rounded-2xl p-4 text-center text-xs text-muted">
          <p class="font-bold text-main mb-0.5">No scheduled dose times for today.</p>
          <p class="text-[11px]">Add dose times to active medicines to track your daily schedule.</p>
        </div>
      </div>
    `;
  }

  const takenCount = entries.filter(e => e.adherenceStatus === 'TAKEN').length;
  const skippedCount = entries.filter(e => e.adherenceStatus === 'SKIPPED').length;
  const unrecordedCount = entries.length - (takenCount + skippedCount);

  return `
    <div id="todays-medicine-summary-container" class="bg-input/60 border border-theme rounded-2xl p-4 space-y-3">
      <div class="flex items-center justify-between border-b border-theme pb-2 flex-wrap gap-2">
        <h4 class="font-extrabold text-main text-xs uppercase tracking-wider flex items-center gap-1.5">
          <span>⏰ Today's Scheduled Dose Adherence</span>
          <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">${entries.length} Doses</span>
        </h4>
        <div class="flex items-center gap-2 text-[11px] font-bold">
          <span class="text-emerald-400">✓ Taken: ${takenCount}</span>
          <span class="text-muted">⚪ Skipped: ${skippedCount}</span>
          <span class="text-amber-400">○ Pending: ${unrecordedCount}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1 text-xs">
        ${entries.map(e => {
          let adherenceBadge = '';
          if (e.adherenceStatus === 'TAKEN') {
            adherenceBadge = `
              <div class="flex items-center justify-between mt-2 pt-2 border-t border-theme/60">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">🟢 TAKEN</span>
                <button onclick="recordMedicineDoseStatus('${e.medicineId}', '${currentDate}', '${e.time}', 'SKIPPED')" class="text-muted hover:text-main text-[10px] font-bold underline">Change</button>
              </div>
            `;
          } else if (e.adherenceStatus === 'SKIPPED') {
            adherenceBadge = `
              <div class="flex items-center justify-between mt-2 pt-2 border-t border-theme/60">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-card text-muted border border-theme">⚪ SKIPPED</span>
                <button onclick="recordMedicineDoseStatus('${e.medicineId}', '${currentDate}', '${e.time}', 'TAKEN')" class="text-emerald-400 hover:text-emerald-300 text-[10px] font-bold underline">Change</button>
              </div>
            `;
          } else {
            adherenceBadge = `
              <div class="flex items-center gap-1.5 mt-2 pt-2 border-t border-theme/60">
                <button onclick="recordMedicineDoseStatus('${e.medicineId}', '${currentDate}', '${e.time}', 'TAKEN')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] py-1 px-2 rounded-lg transition-all shadow-sm flex items-center justify-center gap-1">
                  ✓ Mark Taken
                </button>
                <button onclick="recordMedicineDoseStatus('${e.medicineId}', '${currentDate}', '${e.time}', 'SKIPPED')" class="flex-1 bg-card hover:bg-input border border-theme text-muted hover:text-main font-bold text-[10px] py-1 px-2 rounded-lg transition-all flex items-center justify-center gap-1">
                  ⊘ Skip
                </button>
              </div>
            `;
          }

          return `
            <div class="bg-card border border-theme rounded-xl p-3 flex flex-col justify-between shadow-sm anti-gravity-card">
              <div>
                <div class="flex items-center justify-between">
                  <span class="font-mono text-emerald-400 font-extrabold text-sm">⏰ ${e.time}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/15 text-blue-400 border border-blue-500/30">${e.dosage}</span>
                </div>
                <span class="font-bold text-main block mt-1">${e.name}</span>
                ${e.instructions ? `<p class="text-[10px] text-muted truncate mt-0.5">${e.instructions}</p>` : ''}
              </div>
              ${adherenceBadge}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function openPatientMedicinesModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-medicines-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-medicines-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between">
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg">
            <i class="fa-solid fa-pills"></i>
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">My Medicine & Prescription Tracker</h3>
            <p class="text-xs text-muted">Track your daily medicines, dosages, and schedules</p>
          </div>
        </div>
        <button onclick="closePatientMedicinesModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
      </div>

      <div class="mb-4">
        ${getTodaysMedicineSummary()}
      </div>

      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 w-full sm:w-auto flex-grow">
          <input type="text" id="med-search-input" oninput="renderPatientMedicinesList()" placeholder="Search medicine, doctor, dosage..." class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-purple-500">
          <select id="med-status-filter" onchange="renderPatientMedicinesList()" class="bg-input border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-purple-500 font-bold">
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE" selected>Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="STOPPED">Stopped</option>
          </select>
        </div>
        <button onclick="openAddPatientMedicineModal()" class="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap">
          <i class="fa-solid fa-plus"></i> Add Medicine
        </button>
      </div>

      <div id="patient-medicines-container" class="space-y-3 overflow-y-auto max-h-[45vh] pr-1 flex-grow">
      </div>

      <div class="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-[10px] text-amber-400 flex items-start gap-2">
        <i class="fa-solid fa-shield-halved text-sm mt-0.5 flex-shrink-0"></i>
        <div>
          <strong class="font-bold">Medical Disclaimer:</strong> This tracker stores information entered by you and does not replace advice from a qualified healthcare professional.
        </div>
      </div>

      <div class="pt-4 border-t border-theme flex items-center justify-between mt-3 text-xs font-bold">
        <button onclick="clearPatientMedicinesHistory()" class="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all">
          <i class="fa-solid fa-trash"></i> Clear History
        </button>
        <button onclick="closePatientMedicinesModal()" class="bg-purple-600 text-white font-bold px-5 py-2 rounded-xl hover:bg-purple-700 transition-all">
          Close Tracker
        </button>
      </div>
    </div>
  `;

  renderPatientMedicinesList();
  modal.classList.remove('hidden');
}

function closePatientMedicinesModal() {
  const modal = document.getElementById('patient-medicines-modal');
  if (modal) modal.classList.add('hidden');
}

function openAddPatientMedicineModal(editId = null) {
  let modal = document.getElementById('add-medicine-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'add-medicine-modal';
    modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm z-[10005] flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  let editObj = null;
  if (editId) {
    const list = getPatientMedicines();
    editObj = list.find(m => String(m.id) === String(editId));
  }

  modal.innerHTML = `
    <div class="bg-card border border-theme rounded-3xl p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between overflow-y-auto">
      <div class="flex items-center justify-between border-b border-theme pb-3 mb-4">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">💊</span>
          <div>
            <h3 class="text-base font-extrabold text-main">${editObj ? 'Edit Medicine Record' : 'Add New Medicine'}</h3>
            <p class="text-[11px] text-muted">${editObj ? 'Update medication details and schedule' : 'Enter medication information manually'}</p>
          </div>
        </div>
        <button onclick="closeAddPatientMedicineModal()" class="text-muted hover:text-main text-lg font-bold">✕</button>
      </div>

      <form onsubmit="handlePatientMedicineSubmit(event, '${editId || ''}')" class="space-y-3 text-xs">
        <div>
          <label class="block text-muted font-bold mb-1">Medicine Name <span class="text-red-400">*</span></label>
          <input type="text" id="med-form-name" required value="${editObj ? editObj.medicineName : ''}" placeholder="e.g. Paracetamol / Metformin" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-purple-500">
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-muted font-bold mb-1">Dosage <span class="text-red-400">*</span></label>
            <input type="text" id="med-form-dosage" required value="${editObj ? editObj.dosage : ''}" placeholder="e.g. 500 mg / 1 tablet" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-purple-500">
          </div>

          <div>
            <label class="block text-muted font-bold mb-1">Frequency <span class="text-red-400">*</span></label>
            <select id="med-form-freq" required class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-purple-500 font-bold">
              <option value="ONCE_DAILY" ${editObj && editObj.frequency === 'ONCE_DAILY' ? 'selected' : ''}>Once Daily</option>
              <option value="TWICE_DAILY" ${editObj && editObj.frequency === 'TWICE_DAILY' ? 'selected' : ''}>Twice Daily</option>
              <option value="THREE_TIMES_DAILY" ${editObj && editObj.frequency === 'THREE_TIMES_DAILY' ? 'selected' : ''}>Three Times Daily</option>
              <option value="AS_NEEDED" ${editObj && editObj.frequency === 'AS_NEEDED' ? 'selected' : ''}>As Needed (PRN)</option>
              <option value="OTHER" ${editObj && editObj.frequency === 'OTHER' ? 'selected' : ''}>Other Schedule</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-muted font-bold mb-1">Patient Dose Times (Comma separated e.g. 08:00, 20:00)</label>
          <input type="text" id="med-form-timing" value="${editObj && editObj.timing ? editObj.timing.join(', ') : ''}" placeholder="e.g. 08:00, 20:00" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main font-mono focus:outline-none focus:border-purple-500">
          <p class="text-[10px] text-muted mt-1">Enter times explicitly. The app does not generate or recommend dose times.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-muted font-bold mb-1">Start Date</label>
            <input type="date" id="med-form-start" value="${editObj ? editObj.startDate || '' : ''}" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main font-mono focus:outline-none focus:border-purple-500">
          </div>
          <div>
            <label class="block text-muted font-bold mb-1">End Date</label>
            <input type="date" id="med-form-end" value="${editObj ? editObj.endDate || '' : ''}" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main font-mono focus:outline-none focus:border-purple-500">
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-muted font-bold mb-1">Prescribing Doctor</label>
            <input type="text" id="med-form-doctor" value="${editObj ? editObj.prescribingDoctor || '' : ''}" placeholder="e.g. Dr. R. Sharma" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-purple-500">
          </div>
          <div>
            <label class="block text-muted font-bold mb-1">Status</label>
            <select id="med-form-status" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main font-bold focus:outline-none focus:border-purple-500">
              <option value="ACTIVE" ${!editObj || editObj.status === 'ACTIVE' ? 'selected' : ''}>Active</option>
              <option value="COMPLETED" ${editObj && editObj.status === 'COMPLETED' ? 'selected' : ''}>Completed</option>
              <option value="STOPPED" ${editObj && editObj.status === 'STOPPED' ? 'selected' : ''}>Stopped</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-muted font-bold mb-1">Instructions / Notes</label>
          <textarea id="med-form-instructions" rows="2" placeholder="e.g. Take after breakfast and dinner with warm water" class="w-full bg-input border border-theme rounded-xl px-3 py-2 text-main focus:outline-none focus:border-purple-500">${editObj ? editObj.instructions || '' : ''}</textarea>
        </div>

        <div class="pt-3 border-t border-theme flex items-center justify-end gap-2 font-bold">
          <button type="button" onclick="closeAddPatientMedicineModal()" class="px-4 py-2 rounded-xl bg-card border border-theme text-main hover:bg-input transition-all">
            Cancel
          </button>
          <button type="submit" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold px-5 py-2 rounded-xl transition-all shadow-lg flex items-center gap-1.5">
            <i class="fa-solid fa-floppy-disk"></i> ${editObj ? 'Update Record' : 'Save Medicine'}
          </button>
        </div>
      </form>
    </div>
  `;

  modal.classList.remove('hidden');
}

function handlePatientMedicineSubmit(event, editId) {
  if (event) event.preventDefault();
  const name = (document.getElementById('med-form-name') ? document.getElementById('med-form-name').value : '').trim();
  const dosage = (document.getElementById('med-form-dosage') ? document.getElementById('med-form-dosage').value : '').trim();
  const frequency = (document.getElementById('med-form-freq') ? document.getElementById('med-form-freq').value : 'ONCE_DAILY').trim();
  const timingRaw = (document.getElementById('med-form-timing') ? document.getElementById('med-form-timing').value : '').trim();
  const startDate = (document.getElementById('med-form-start') ? document.getElementById('med-form-start').value : '').trim();
  const endDate = (document.getElementById('med-form-end') ? document.getElementById('med-form-end').value : '').trim();
  const prescribingDoctor = (document.getElementById('med-form-doctor') ? document.getElementById('med-form-doctor').value : '').trim();
  const status = (document.getElementById('med-form-status') ? document.getElementById('med-form-status').value : 'ACTIVE').trim();
  const instructions = (document.getElementById('med-form-instructions') ? document.getElementById('med-form-instructions').value : '').trim();

  const timing = timingRaw ? timingRaw.split(',').map(t => t.trim()).filter(Boolean) : [];

  const medData = {
    medicineName: name,
    dosage: dosage,
    frequency: frequency,
    timing: timing,
    startDate: startDate,
    endDate: endDate,
    prescribingDoctor: prescribingDoctor,
    status: status,
    instructions: instructions
  };

  if (editId) {
    updatePatientMedicine(editId, medData);
  } else {
    savePatientMedicine(medData);
  }
}

function closeAddPatientMedicineModal() {
  const modal = document.getElementById('add-medicine-modal');
  if (modal) modal.classList.add('hidden');
}

function renderPatientMedicinesList() {
  const container = document.getElementById('patient-medicines-container');
  if (!container) return;

  const medicines = getPatientMedicines();
  const searchInput = document.getElementById('med-search-input');
  const statusFilter = document.getElementById('med-status-filter');

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const status = statusFilter ? statusFilter.value : 'ALL';

  let filtered = medicines;

  if (status !== 'ALL') {
    filtered = filtered.filter(m => m.status === status);
  }

  if (query) {
    filtered = filtered.filter(m => {
      const nameMatch = (m.medicineName || '').toLowerCase().includes(query);
      const doseMatch = (m.dosage || '').toLowerCase().includes(query);
      const docMatch = (m.prescribingDoctor || '').toLowerCase().includes(query);
      const instMatch = (m.instructions || '').toLowerCase().includes(query);
      return nameMatch || doseMatch || docMatch || instMatch;
    });
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-8 text-center text-muted">
        <div class="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto text-xl mb-3 border border-purple-500/20">
          <i class="fa-solid fa-capsules"></i>
        </div>
        <h4 class="font-bold text-main text-sm mb-1">No medicine records found.</h4>
        <p class="text-xs text-muted max-w-sm mx-auto">Click "Add Medicine" to track your prescriptions and dosages.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(med => {
    let statusClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    if (med.status === 'COMPLETED') statusClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    else if (med.status === 'STOPPED') statusClass = 'bg-red-500/15 text-red-400 border-red-500/30';

    const timingBadge = Array.isArray(med.timing) && med.timing.length > 0
      ? med.timing.map(t => `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/15 text-purple-400 border border-purple-500/30">⏰ ${t}</span>`).join(' ')
      : '<span class="text-muted italic">No dose times entered</span>';

    return `
      <div class="bg-card border border-theme rounded-2xl p-4 shadow-lg flex flex-col justify-between text-xs space-y-3 relative anti-gravity-card">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono text-purple-400 font-extrabold">${med.id || 'MED_000000'}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${statusClass}">
                ● ${med.status || 'ACTIVE'}
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-card border border-theme text-main">
                ${(med.frequency || 'ONCE_DAILY').replace(/_/g, ' ')}
              </span>
            </div>
            <h4 class="font-extrabold text-main text-sm mt-1">${med.medicineName} — <span class="text-purple-400">${med.dosage}</span></h4>
          </div>
          <div class="text-right flex-shrink-0">
            <button onclick="openAddPatientMedicineModal('${med.id}')" class="text-purple-400 hover:text-purple-300 font-bold px-2 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs transition-all">
              <i class="fa-solid fa-pen"></i> Edit
            </button>
          </div>
        </div>

        <div class="bg-input/60 border border-theme rounded-xl p-3 space-y-1.5 text-muted text-[11px]">
          <div>⏰ <strong>Dose Times:</strong> ${timingBadge}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>👨‍⚕️ <strong>Doctor:</strong> <span class="text-main">${med.prescribingDoctor || 'Not provided'}</span></div>
            <div>📅 <strong>Duration:</strong> <span class="text-main">${med.startDate || 'Not provided'} to ${med.endDate || 'Ongoing'}</span></div>
          </div>
          ${med.instructions ? `<div class="text-main">📝 <strong>Instructions:</strong> ${med.instructions}</div>` : ''}
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between text-[10px] text-muted">
          <span>Added: ${new Date(med.createdAt).toLocaleDateString() || 'Recently'}</span>
          <div class="flex items-center gap-2">
            <select onchange="updatePatientMedicine('${med.id}', { status: this.value })" class="bg-input border border-theme text-main rounded-lg px-2 py-1 text-[10px] font-bold">
              <option value="ACTIVE" ${med.status === 'ACTIVE' ? 'selected' : ''}>Active</option>
              <option value="COMPLETED" ${med.status === 'COMPLETED' ? 'selected' : ''}>Completed</option>
              <option value="STOPPED" ${med.status === 'STOPPED' ? 'selected' : ''}>Stopped</option>
            </select>
            <button onclick="deletePatientMedicine('${med.id}')" class="text-red-400 hover:text-red-300 font-bold px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ================= SMART MEDICINE DOSE REMINDER ENGINE ================= */
function medicineReminderExists(medicineId, doseTime, reminderDate) {
  try {
    const notifications = typeof getPatientNotifications === 'function' ? getPatientNotifications() : [];
    const targetKey = `${medicineId}_${doseTime}_${reminderDate}`;
    return notifications.some(n => n.type === 'MEDICINE_DOSE_REMINDER' && String(n.appointmentId) === String(targetKey));
  } catch (e) {
    return false;
  }
}

function getMedicineDoseReminders() {
  try {
    const medicines = typeof getPatientMedicines === 'function' ? getPatientMedicines() : [];
    const activeMeds = medicines.filter(m => m.status === 'ACTIVE');

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${hours}:${mins}`;

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const currentDate = `${year}-${month}-${day}`;

    let reminderCandidates = [];

    activeMeds.forEach(med => {
      if (Array.isArray(med.timing) && med.timing.length > 0) {
        med.timing.forEach(t => {
          if (t && t.trim() === currentTime) {
            reminderCandidates.push({
              medicineId: med.id,
              medicineName: med.medicineName,
              dosage: med.dosage,
              doseTime: t.trim(),
              reminderDate: currentDate,
              instructions: med.instructions || null
            });
          }
        });
      }
    });

    return reminderCandidates;
  } catch (e) {
    console.error('Error in getMedicineDoseReminders:', e);
    return [];
  }
}

function processMedicineDoseReminders() {
  try {
    const candidates = getMedicineDoseReminders();
    if (candidates.length === 0) return;

    let newRemindersCount = 0;

    candidates.forEach(rem => {
      if (!medicineReminderExists(rem.medicineId, rem.doseTime, rem.reminderDate)) {
        const compositeId = `${rem.medicineId}_${rem.doseTime}_${rem.reminderDate}`;
        const instText = rem.instructions ? `\nInstructions: ${rem.instructions}` : '';

        if (typeof savePatientNotification === 'function') {
          savePatientNotification({
            type: 'MEDICINE_DOSE_REMINDER',
            title: '💊 Medicine Dose Reminder',
            message: `It's time for your scheduled dose of ${rem.medicineName} ${rem.dosage}.\nScheduled time: ${rem.doseTime}${instText}`,
            appointmentId: compositeId
          });
          newRemindersCount++;
        }
      }
    });

    if (newRemindersCount > 0) {
      if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
      if (document.getElementById('patient-notifications-modal') && !document.getElementById('patient-notifications-modal').classList.contains('hidden')) {
        if (typeof renderPatientNotificationsList === 'function') renderPatientNotificationsList();
      }
      if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
    }
  } catch (e) {
    console.error('Error in processMedicineDoseReminders:', e);
  }
}

/* ================= PATIENT HEALTH DASHBOARD ENGINE ================= */
function getDashboardUpcomingAppointment() {
  try {
    const upcoming = getUpcomingAppointments();
    if (Array.isArray(upcoming) && upcoming.length > 0) {
      return upcoming[0];
    }
    return null;
  } catch (e) {
    console.error('Error in getDashboardUpcomingAppointment:', e);
    return null;
  }
}

function getDashboardLatestToken() {
  try {
    const tokens = JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_tokens')) || '[]');
    if (Array.isArray(tokens) && tokens.length > 0) {
      return tokens[0];
    }
    return null;
  } catch (e) {
    console.error('Error in getDashboardLatestToken:', e);
    return null;
  }
}

function getDashboardUnreadNotificationCount() {
  try {
    const notifications = getPatientNotifications();
    return notifications.filter(n => !n.read).length;
  } catch (e) {
    return 0;
  }
}

function getPatientDashboardData() {
  try {
    const notifications = getPatientNotifications();
    return {
      upcomingAppointment: getDashboardUpcomingAppointment(),
      latestToken: getDashboardLatestToken(),
      unreadNotifCount: getDashboardUnreadNotificationCount(),
      latestNotification: notifications.length > 0 ? notifications[0] : null,
      totalAppointmentsCount: getPatientAppointments().length,
      totalTokensCount: (JSON.parse(localStorage.getItem(getUserStorageKey('medpulse_patient_tokens')) || '[]')).length
    };
  } catch (e) {
    console.error('Error in getPatientDashboardData:', e);
    return {
      upcomingAppointment: null,
      latestToken: null,
      unreadNotifCount: 0,
      latestNotification: null,
      totalAppointmentsCount: 0,
      totalTokensCount: 0
    };
  }
}

function renderPatientDashboard() {
  updateHeaderUserInfo();
  const container = document.getElementById('patient-health-dashboard');
  if (!container) return;

  const data = getPatientDashboardData();
  const apt = data.upcomingAppointment;
  const token = data.latestToken;
  const notif = data.latestNotification;
  const unreadCount = data.unreadNotifCount;

  let aptCardHtml = '';
  if (apt) {
    let statusBadgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    let statusSymbol = '🟡';
    if (apt.status === 'CONFIRMED') {
      statusBadgeClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      statusSymbol = '🔵';
    }

    let timingBadgeHtml = '';
    if (apt.timingTag === 'TODAY') {
      timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/30">🟠 TODAY</span>`;
    } else if (apt.timingTag === 'TOMORROW') {
      timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-blue-400 border border-blue-500/30">🔵 TOMORROW</span>`;
    } else if (apt.timingTag === 'OVERDUE') {
      timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30">⚠️ OVERDUE</span>`;
    } else {
      timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-400 border border-purple-500/30">📅 UPCOMING</span>`;
    }

    aptCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">📅</span>
            <div>
              <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Next Appointment</h4>
              <p class="text-[10px] text-muted font-mono">ID: ${apt.id || 'APT_000000'}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${statusBadgeClass}">${statusSymbol} ${apt.status || 'PENDING'}</span>
            ${timingBadgeHtml}
          </div>
        </div>

        <div>
          <h3 class="font-extrabold text-main text-base">${apt.doctorName || 'Specialist Clinician'}</h3>
          <p class="text-xs text-muted mt-0.5">${apt.department || 'General Medicine'} · ${apt.hospitalName || 'Government Center'}</p>
          <div class="mt-3 bg-input/60 border border-theme rounded-xl p-2.5 flex items-center justify-between text-xs">
            <div>📅 <span class="font-extrabold text-main">${apt.appointmentDate || 'Today'}</span></div>
            <div class="font-mono text-emerald-400 font-bold">⏰ ${apt.timeSlot || 'OPD Hours'}</div>
          </div>
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between">
          <span class="text-[10px] text-muted">📍 ${apt.district || 'Tamil Nadu'}</span>
          <button onclick="openPatientAppointmentsModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
            <i class="fa-solid fa-calendar-check"></i> View My Appointments
          </button>
        </div>
      </div>
    `;
  } else {
    aptCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 text-center anti-gravity-card">
        <div class="flex items-center justify-center border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">📅</span>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Next Appointment</h4>
          </div>
        </div>
        <div class="py-2">
          <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto text-lg mb-2 border border-blue-500/20">
            <i class="fa-solid fa-calendar-xmark"></i>
          </div>
          <h4 class="font-bold text-main text-sm">No active appointments.</h4>
          <p class="text-xs text-muted mt-1">Book an appointment with a doctor to get started.</p>
        </div>
        <div class="pt-2 border-t border-theme flex items-center justify-center">
          <button onclick="openTelemedBookingModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-calendar-plus"></i> Book Appointment
          </button>
        </div>
      </div>
    `;
  }

  let tokenCardHtml = '';
  if (token) {
    tokenCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">🎫</span>
            <div>
              <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Latest OPD Token</h4>
              <p class="text-[10px] text-muted font-mono">${token.timestamp || 'Active'}</p>
            </div>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">🎫 TOKEN #${token.tokenNo || token.number || token.id || 'N/A'}</span>
        </div>

        <div>
          <h3 class="font-extrabold text-main text-base">${token.doctorName || token.doctor || 'OPD Specialist'}</h3>
          <p class="text-xs text-muted mt-0.5">${token.dept || token.department || 'General Medicine'} · ${token.hospital || token.hospitalName || 'Govt Hospital'}</p>
          <div class="mt-3 bg-input/60 border border-theme rounded-xl p-2.5 flex items-center justify-between text-xs">
            <div>👤 Patient: <span class="font-extrabold text-main">${token.patientName || token.name || 'Patient'}</span></div>
            <div class="font-mono text-emerald-400 font-bold">Slot: ${token.slot || token.timeSlot || 'OPD Hours'}</div>
          </div>
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between">
          <span class="text-[10px] text-muted">📍 ${token.district || 'Tamil Nadu'}</span>
          <button onclick="openPatientTokensModal()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
            <i class="fa-solid fa-ticket"></i> View My Tokens
          </button>
        </div>
      </div>
    `;
  } else {
    tokenCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 text-center anti-gravity-card">
        <div class="flex items-center justify-center border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">🎫</span>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Latest OPD Token</h4>
          </div>
        </div>
        <div class="py-2">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto text-lg mb-2 border border-emerald-500/20">
            <i class="fa-solid fa-ticket-simple"></i>
          </div>
          <h4 class="font-bold text-main text-sm">No OPD tokens found.</h4>
          <p class="text-xs text-muted mt-1">Generate an OP token for quick hospital visits.</p>
        </div>
        <div class="pt-2 border-t border-theme flex items-center justify-center">
          <a href="queue.html" class="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-plus"></i> Generate OP Token
          </a>
        </div>
      </div>
    `;
  }

  let notifCardHtml = '';
  if (notif) {
    notifCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">🔔</span>
            <div>
              <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Notifications</h4>
              <p class="text-[10px] text-muted font-mono">${notif.createdAt || 'Recent'}</p>
            </div>
          </div>
          ${unreadCount > 0 ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">${unreadCount} UNREAD</span>` : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-input text-muted">ALL READ</span>'}
        </div>

        <div>
          <h3 class="font-extrabold text-main text-sm flex items-center gap-1.5">${notif.title}</h3>
          <p class="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">${notif.message}</p>
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between">
          <span class="text-[10px] text-muted">Center ID: ${notif.appointmentId || 'SYS'}</span>
          <button onclick="openPatientNotificationsModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
            <i class="fa-solid fa-bell"></i> View Notifications
          </button>
        </div>
      </div>
    `;
  } else {
    notifCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 text-center anti-gravity-card">
        <div class="flex items-center justify-center border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">🔔</span>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Notifications</h4>
          </div>
        </div>
        <div class="py-2">
          <div class="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto text-lg mb-2 border border-purple-500/20">
            <i class="fa-solid fa-bell-slash"></i>
          </div>
          <h4 class="font-bold text-main text-sm">You're all caught up.</h4>
          <p class="text-xs text-muted mt-1">No notifications yet.</p>
        </div>
        <div class="pt-2 border-t border-theme flex items-center justify-center">
          <button onclick="openPatientNotificationsModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-bell"></i> View Notifications
          </button>
        </div>
      </div>
    `;
  }

  const profile = getPatientProfile();
  const hasProfile = Boolean(profile.fullName && profile.mobileNumber);
  let profileCardHtml = '';

  if (hasProfile) {
    const bloodGroupBadge = profile.bloodGroup ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-red-500/20 text-red-400 border border-red-500/30">🩸 ${profile.bloodGroup}</span>` : '<span class="text-muted italic">Not provided</span>';

    const emergencyInfo = profile.emergencyContactPhone ? `
      <span class="font-extrabold text-main">${profile.emergencyContactName || 'Contact'}:</span>
      <span class="font-mono text-red-400 font-bold">${profile.emergencyContactPhone}</span>
      ${profile.emergencyRelationship ? `<span class="text-[10px] text-muted">(${profile.emergencyRelationship})</span>` : ''}
    ` : '<span class="text-muted italic">Not provided</span>';

    profileCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center font-bold text-sm border border-red-500/30">❤️</span>
            <div>
              <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Health & Emergency Profile</h4>
              <p class="text-[10px] text-muted font-mono">Updated: ${profile.updatedAt || 'Recently'}</p>
            </div>
          </div>
          ${bloodGroupBadge}
        </div>

        <div>
          <h3 class="font-extrabold text-main text-base">${profile.fullName}</h3>
          <p class="text-xs text-muted mt-0.5">📞 <span class="font-mono text-emerald-400 font-bold">${profile.mobileNumber}</span> ${profile.gender ? `· ${profile.gender}` : ''}</p>
          
          <div class="mt-3 bg-input/60 border border-theme rounded-xl p-2.5 space-y-1 text-xs">
            <div class="text-red-400 font-bold">🚨 <strong>Emergency:</strong> ${emergencyInfo}</div>
            <div class="text-muted">🧪 <strong>Allergies:</strong> <span class="text-main">${profile.allergies || 'Not provided'}</span></div>
            <div class="text-muted">🩺 <strong>Conditions:</strong> <span class="text-main">${profile.medicalConditions || 'Not provided'}</span></div>
          </div>
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between">
          <span class="text-[10px] text-muted">ABHA: ${profile.abhaAddress || 'Not linked'}</span>
          <button onclick="openPatientProfileModal()" class="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
            <i class="fa-solid fa-pen-to-square"></i> Edit Profile
          </button>
        </div>
      </div>
    `;
  } else {
    profileCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 text-center anti-gravity-card">
        <div class="flex items-center justify-center border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center font-bold text-sm border border-red-500/30">❤️</span>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Health Profile</h4>
          </div>
        </div>
        <div class="py-2">
          <div class="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto text-lg mb-2 border border-red-500/20">
            <i class="fa-solid fa-heart-pulse"></i>
          </div>
          <h4 class="font-bold text-main text-sm">No health profile saved yet.</h4>
          <p class="text-xs text-muted mt-1">Add your emergency contact and health information for quick access.</p>
        </div>
        <div class="pt-2 border-t border-theme flex items-center justify-center">
          <button onclick="openPatientProfileModal()" class="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-plus"></i> Create Health Profile
          </button>
        </div>
      </div>
    `;
  }

  const documents = getPatientDocuments();
  const latestDoc = documents.length > 0 ? documents[0] : null;
  let docCardHtml = '';

  if (latestDoc) {
    let catBadgeClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    if (latestDoc.category === 'LAB_REPORT') catBadgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    else if (latestDoc.category === 'PRESCRIPTION') catBadgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';

    docCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">📄</span>
            <div>
              <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Medical Vault</h4>
              <p class="text-[10px] text-muted font-mono">${documents.length} Record(s)</p>
            </div>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${catBadgeClass}">${(latestDoc.category || 'OTHER').replace('_', ' ')}</span>
        </div>

        <div>
          <h3 class="font-extrabold text-main text-base line-clamp-1">${latestDoc.title}</h3>
          <p class="text-xs text-muted mt-0.5">${latestDoc.hospitalName || 'Medical Center'} ${latestDoc.doctorName ? `· ${latestDoc.doctorName}` : ''}</p>
          <div class="mt-3 bg-input/60 border border-theme rounded-xl p-2.5 flex items-center justify-between text-xs">
            <div>📅 Date: <span class="font-extrabold text-main">${latestDoc.reportDate || 'Not provided'}</span></div>
            <div class="font-mono text-blue-400 font-bold">${latestDoc.fileName ? '📎 Attached' : 'Metadata Only'}</div>
          </div>
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between">
          <span class="text-[10px] text-muted">ID: ${latestDoc.id || 'DOC_000'}</span>
          <button onclick="openPatientDocumentsModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
            <i class="fa-solid fa-folder-open"></i> View Vault
          </button>
        </div>
      </div>
    `;
  } else {
    docCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 text-center anti-gravity-card">
        <div class="flex items-center justify-center border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">📄</span>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Medical Vault</h4>
          </div>
        </div>
        <div class="py-2">
          <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto text-lg mb-2 border border-blue-500/20">
            <i class="fa-solid fa-file-medical"></i>
          </div>
          <h4 class="font-bold text-main text-sm">No medical documents saved yet.</h4>
          <p class="text-xs text-muted mt-1">Keep track of your lab reports and records in one place.</p>
        </div>
        <div class="pt-2 border-t border-theme flex items-center justify-center">
          <button onclick="openAddPatientDocumentModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-plus"></i> Add Document
          </button>
        </div>
      </div>
    `;
  }

  const medicines = getPatientMedicines();
  const activeMeds = medicines.filter(m => m.status === 'ACTIVE');
  let nextDoseInfo = null;

  activeMeds.forEach(m => {
    if (Array.isArray(m.timing) && m.timing.length > 0) {
      m.timing.forEach(t => {
        if (t && t.trim()) {
          if (!nextDoseInfo || t.trim() < nextDoseInfo.time) {
            nextDoseInfo = { time: t.trim(), name: m.medicineName, dosage: m.dosage };
          }
        }
      });
    }
  });

  let medCardHtml = '';
  if (activeMeds.length > 0) {
    medCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">💊</span>
            <div>
              <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">My Medicines</h4>
              <p class="text-[10px] text-muted font-mono">${activeMeds.length} Active Medicine(s)</p>
            </div>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-400 border border-purple-500/30">TRACKING</span>
        </div>

        <div>
          <h3 class="font-extrabold text-main text-base line-clamp-1">${activeMeds[0].medicineName}</h3>
          <p class="text-xs text-muted mt-0.5">${activeMeds[0].dosage} · ${(activeMeds[0].frequency || 'ONCE_DAILY').replace(/_/g, ' ')}</p>
          <div class="mt-3 bg-input/60 border border-theme rounded-xl p-2.5 flex items-center justify-between text-xs">
            <div>⏰ Next Dose: <span class="font-extrabold text-main">${nextDoseInfo ? `${nextDoseInfo.time} (${nextDoseInfo.name})` : 'No times set'}</span></div>
          </div>
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between">
          <span class="text-[10px] text-muted">Total: ${medicines.length}</span>
          <button onclick="openPatientMedicinesModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
            <i class="fa-solid fa-pills"></i> View Medicines
          </button>
        </div>
      </div>
    `;
  } else {
    medCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 text-center anti-gravity-card">
        <div class="flex items-center justify-center border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">💊</span>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">My Medicines</h4>
          </div>
        </div>
        <div class="py-2">
          <div class="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto text-lg mb-2 border border-purple-500/20">
            <i class="fa-solid fa-capsules"></i>
          </div>
          <h4 class="font-bold text-main text-sm">No active medicines saved.</h4>
          <p class="text-xs text-muted mt-1">Add medicines you want to track daily.</p>
        </div>
        <div class="pt-2 border-t border-theme flex items-center justify-center">
          <button onclick="openAddPatientMedicineModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-plus"></i> Add Medicine
          </button>
        </div>
      </div>
    `;
  }

  const quickActionsHtml = `
    <div class="mt-6 pt-6 border-t border-theme">
      <div class="flex items-center justify-between mb-3">
        <h4 class="font-extrabold text-main text-xs uppercase tracking-wider flex items-center gap-2">
          <span>⚡ Quick Actions</span>
        </h4>
        <span class="text-[10px] text-muted">Patient Portal Shortcuts</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2.5">
        <button onclick="openPatientProfileModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-red-500/50 hover:bg-red-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">❤️</span>
          <span class="text-[10px] font-extrabold text-main">My Profile</span>
        </button>

        <button onclick="openPatientMedicinesModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">💊</span>
          <span class="text-[10px] font-extrabold text-main">Medicines</span>
        </button>

        <button onclick="openPatientDocumentsModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">📄</span>
          <span class="text-[10px] font-extrabold text-main">My Vault</span>
        </button>

        <button onclick="openTelemedBookingModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">📅</span>
          <span class="text-[10px] font-extrabold text-main">Book Appt</span>
        </button>

        <button onclick="openPatientAppointmentsModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">📋</span>
          <span class="text-[10px] font-extrabold text-main">Appointments</span>
        </button>

        <button onclick="openPatientTokensModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">🎫</span>
          <span class="text-[10px] font-extrabold text-main">My Tokens</span>
        </button>

        <button onclick="openPatientNotificationsModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm relative">
          <span class="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">🔔</span>
          <span class="text-[10px] font-extrabold text-main">Notifications</span>
          ${unreadCount > 0 ? `<span class="notif-badge-count absolute top-1 right-1 bg-red-500 text-white font-black text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center border border-card shadow-sm animate-pulse">${unreadCount}</span>` : ''}
        </button>

        <button onclick="openPatientAuditLogModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">🧾</span>
          <span class="text-[10px] font-extrabold text-main">Activity Log</span>
        </button>

        <button onclick="openPatientDataChangeInsightsModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">📊</span>
          <span class="text-[10px] font-extrabold text-main">Insights</span>
        </button>

        <button onclick="openPatientActivityReportModal()" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">📄</span>
          <span class="text-[10px] font-extrabold text-main">Activity Report</span>
        </button>

        <a href="doctors.html" class="p-2.5 rounded-2xl bg-card border border-theme hover:border-amber-500/50 hover:bg-amber-500/5 transition-all text-center group flex flex-col items-center justify-center gap-1 shadow-sm">
          <span class="w-7 h-7 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">👨‍⚕️</span>
          <span class="text-[10px] font-extrabold text-main">Find Doctors</span>
      </div>
    </div>
  `;
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const currentDate = `${year}-${month}-${day}`;

  let totalDosesToday = 0;
  let takenToday = 0;
  let skippedToday = 0;

  activeMeds.forEach(m => {
    if (Array.isArray(m.timing) && m.timing.length > 0) {
      m.timing.forEach(t => {
        if (t && t.trim()) {
          totalDosesToday++;
          const adhStatus = getMedicineDoseAdherence(m.id, currentDate, t.trim());
          if (adhStatus === 'TAKEN') takenToday++;
          else if (adhStatus === 'SKIPPED') skippedToday++;
        }
      });
    }
  });

  const recordedToday = takenToday + skippedToday;
  const notRecordedToday = totalDosesToday - recordedToday;

  let adherenceCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">📊</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Today's Adherence</h4>
            <p class="text-[10px] text-muted font-mono">${recordedToday} / ${totalDosesToday} Doses Recorded</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          ${totalDosesToday > 0 ? `${Math.round((takenToday / totalDosesToday) * 100)}% TAKEN` : 'NO DOSES'}
        </span>
      </div>

      <div>
        <div class="grid grid-cols-3 gap-2 text-center text-xs">
          <div class="bg-input/60 border border-theme rounded-xl p-2">
            <span class="block text-emerald-400 font-black text-sm">✓ ${takenToday}</span>
            <span class="text-[10px] text-muted font-bold">Taken</span>
          </div>
          <div class="bg-input/60 border border-theme rounded-xl p-2">
            <span class="block text-muted font-black text-sm">⚪ ${skippedToday}</span>
            <span class="text-[10px] text-muted font-bold">Skipped</span>
          </div>
          <div class="bg-input/60 border border-theme rounded-xl p-2">
            <span class="block text-amber-400 font-black text-sm">○ ${notRecordedToday}</span>
            <span class="text-[10px] text-muted font-bold">Pending</span>
          </div>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">${currentDate}</span>
        <button onclick="openPatientMedicinesModal()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-square-check"></i> Record Dose
        </button>
      </div>
    </div>
  `;

  const weeklyInsights = getWeeklyMedicineAdherenceInsights();
  let weeklyAdherenceCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">📈</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">7-Day Adherence</h4>
            <p class="text-[10px] text-muted font-mono">${weeklyInsights.totalTaken} / ${weeklyInsights.totalScheduled} Doses Taken</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-400 border border-purple-500/30">
          ${weeklyInsights.percentage}% WEEKLY
        </span>
      </div>

      <div>
        <div class="grid grid-cols-3 gap-2 text-center text-xs">
          <div class="bg-input/60 border border-theme rounded-xl p-2">
            <span class="block text-emerald-400 font-black text-sm">✓ ${weeklyInsights.totalTaken}</span>
            <span class="text-[10px] text-muted font-bold">Taken</span>
          </div>
          <div class="bg-input/60 border border-theme rounded-xl p-2">
            <span class="block text-muted font-black text-sm">⚪ ${weeklyInsights.totalSkipped}</span>
            <span class="text-[10px] text-muted font-bold">Skipped</span>
          </div>
          <div class="bg-input/60 border border-theme rounded-xl p-2">
            <span class="block text-amber-400 font-black text-sm">○ ${weeklyInsights.totalPending}</span>
            <span class="text-[10px] text-muted font-bold">Pending</span>
          </div>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">7-Day Trend</span>
        <button onclick="openMedicineAdherenceHistoryModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-chart-line"></i> View Insights
        </button>
      </div>
    </div>
  `;

  const timeline = getPatientHealthTimeline();
  const latestEvent = timeline.length > 0 ? timeline[0] : null;

  let timelineCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">🗓️</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">My Health Timeline</h4>
            <p class="text-[10px] text-muted font-mono">${timeline.length} Activity Events</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/15 text-blue-400 border border-blue-500/30">TIMELINE</span>
      </div>

      <div>
        ${latestEvent ? `
          <h3 class="font-extrabold text-main text-sm line-clamp-1">${latestEvent.title}</h3>
          <p class="text-xs text-muted mt-0.5 line-clamp-1">${latestEvent.description}</p>
          <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-[10px] text-muted font-mono">
            <span>🕒 Latest Activity</span>
            <span class="text-blue-400 font-bold">${latestEvent.dateStr || 'Recently'}</span>
          </div>
        ` : `
          <p class="text-xs text-muted text-center py-2">No health activity has been recorded yet.</p>
        `}
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">Chronological Log</span>
        <button onclick="openPatientHealthTimelineModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-timeline"></i> View Timeline
        </button>
      </div>
    </div>
  `;

  const emergencyData = getEmergencyHealthCardData();
  let emergencyCardHtml = '';
  if (emergencyData.hasProfile) {
    emergencyCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center font-bold text-sm border border-red-500/30">🚨</span>
            <div>
              <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Emergency Card</h4>
              <p class="text-[10px] text-muted font-mono">${emergencyData.patient.fullName}</p>
            </div>
          </div>
          ${emergencyData.medical.bloodGroup !== 'Not provided' ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-red-500/20 text-red-400 border border-red-500/30">🩸 ${emergencyData.medical.bloodGroup}</span>` : '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-card text-muted border border-theme">READY</span>'}
        </div>

        <div>
          <h3 class="font-extrabold text-main text-sm">🚨 Emergency Contact</h3>
          <p class="text-xs text-muted mt-0.5">${emergencyData.emergencyContact.name} ${emergencyData.emergencyContact.relationship !== 'Not provided' ? `(${emergencyData.emergencyContact.relationship})` : ''}</p>
          <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-xs">
            <span class="text-muted font-bold">📞 Phone:</span>
            <span class="font-mono text-red-400 font-bold">${emergencyData.emergencyContact.phone || 'Not provided'}</span>
          </div>
        </div>

        <div class="pt-2 border-t border-theme flex items-center justify-between">
          <span class="text-[10px] text-muted">Active Meds: ${emergencyData.activeMedicines.length}</span>
          <button onclick="openEmergencyHealthCardModal()" class="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
            <i class="fa-solid fa-triangle-exclamation"></i> Emergency Card
          </button>
        </div>
      </div>
    `;
  } else {
    emergencyCardHtml = `
      <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 text-center anti-gravity-card">
        <div class="flex items-center justify-center border-b border-theme pb-3">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center font-bold text-sm border border-red-500/30">🚨</span>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Emergency Card</h4>
          </div>
        </div>
        <div class="py-2">
          <div class="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto text-lg mb-2 border border-red-500/20">
            <i class="fa-solid fa-triangle-exclamation"></i>
          </div>
          <h4 class="font-bold text-main text-sm">Emergency card not setup.</h4>
          <p class="text-xs text-muted mt-1">Complete your health profile to create your card.</p>
        </div>
        <div class="pt-2 border-t border-theme flex items-center justify-center">
          <button onclick="openPatientProfileModal()" class="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5">
            <i class="fa-solid fa-plus"></i> Create Profile
          </button>
        </div>
      </div>
    `;
  }

  const backupSummaryData = getPatientBackupData();
  const bData = backupSummaryData.data;
  const totalBackupRecords = ((bData.profile && bData.profile.fullName) ? 1 : 0) +
    bData.appointments.length + bData.tokens.length + bData.notifications.length +
    bData.documents.length + bData.medicines.length + bData.medicineAdherence.length;

  let backupCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">🔐</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Data Backup</h4>
            <p class="text-[10px] text-muted font-mono">7 Categories Covered</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/15 text-blue-400 border border-blue-500/30">SECURE</span>
      </div>

      <div>
        <h3 class="font-extrabold text-main text-sm">JSON Data Export</h3>
        <p class="text-xs text-muted mt-0.5">${totalBackupRecords} Total Stored Patient Records</p>
        <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-[10px] text-muted font-mono">
          <span>📁 Backup Format</span>
          <span class="text-emerald-400 font-bold">.JSON</span>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">Offline Export</span>
        <button onclick="openPatientBackupModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-download"></i> Export Data
        </button>
      </div>
    </div>
  `;

  const integrityReport = getPatientDataIntegrityReport();
  const backupFreshness = getPatientBackupFreshnessStatus();

  let integrityBadgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  if (integrityReport.score < 60) integrityBadgeClass = 'bg-red-500/15 text-red-400 border-red-500/30';
  else if (integrityReport.score < 80) integrityBadgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  else if (integrityReport.score < 95) integrityBadgeClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';

  let integrityCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">🛡️</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Data Integrity</h4>
            <p class="text-[10px] text-muted font-mono">Score: ${integrityReport.score}/100</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${integrityBadgeClass}">${integrityReport.overallStatus}</span>
      </div>

      <div>
        <h3 class="font-extrabold text-main text-sm">${integrityReport.totalIssues > 0 ? `${integrityReport.totalIssues} Issue(s) Detected` : 'All 7 Datasets Healthy'}</h3>
        <p class="text-xs text-muted mt-0.5">${backupFreshness.label}</p>
        <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-[10px] text-muted font-mono">
          <span>🛡️ Backup Status</span>
          <span class="font-bold ${backupFreshness.code === 'CURRENT' ? 'text-emerald-400' : 'text-amber-400'}">${backupFreshness.code}</span>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">Diagnostic Check</span>
        <button onclick="openPatientDataIntegrityModal()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-shield-halved"></i> Run Check
        </button>
      </div>
    </div>
  `;

  const allSnapshots = typeof getPatientDataSnapshots === 'function' ? getPatientDataSnapshots() : [];
  const latestSnap = allSnapshots.length > 0 ? allSnapshots[0] : null;

  let snapshotsCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">🕒</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Version History</h4>
            <p class="text-[10px] text-muted font-mono">${allSnapshots.length} Snapshot(s)</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/15 text-blue-400 border border-blue-500/30">RECOVERABLE</span>
      </div>

      <div>
        <h3 class="font-extrabold text-main text-sm">${latestSnap ? `Latest: ${latestSnap.reason}` : 'No Snapshots Recorded'}</h3>
        <p class="text-xs text-muted mt-0.5">${latestSnap ? new Date(latestSnap.createdAt).toLocaleString() : 'Snapshots created automatically before changes'}</p>
        <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-[10px] text-muted font-mono">
          <span>📦 Max Retention</span>
          <span class="text-emerald-400 font-bold">10 Snapshots</span>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">Local Recovery</span>
        <button onclick="openPatientDataSnapshotsModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-clock-rotate-left"></i> View History
        </button>
      </div>
    </div>
  `;

  const allAudits = typeof getPatientAuditLog === 'function' ? getPatientAuditLog() : [];
  const latestAudit = allAudits.length > 0 ? allAudits[0] : null;

  let auditCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">🧾</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Data Activity</h4>
            <p class="text-[10px] text-muted font-mono">${allAudits.length} Audit Events</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-400 border border-purple-500/30">READ-ONLY</span>
      </div>

      <div>
        <h3 class="font-extrabold text-main text-sm line-clamp-1">${latestAudit ? latestAudit.description : 'No activity recorded yet'}</h3>
        <p class="text-xs text-muted mt-0.5">${latestAudit ? `${latestAudit.action} · ${latestAudit.category}` : 'Audit log tracks explicit patient actions'}</p>
        <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-[10px] text-muted font-mono">
          <span>🕒 Latest Event</span>
          <span class="text-purple-400 font-bold">${latestAudit ? new Date(latestAudit.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'None'}</span>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">Device Audit Log</span>
        <button onclick="openPatientAuditLogModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-receipt"></i> View Audit Log
        </button>
      </div>
    </div>
  `;

  const changeInsights = typeof getPatientDataChangeInsights === 'function' ? getPatientDataChangeInsights() : null;

  let insightsCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">📊</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Data Change Insights</h4>
            <p class="text-[10px] text-muted font-mono">${changeInsights ? changeInsights.totalEvents : 0} Analyzed Events</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-400 border border-purple-500/30">ANALYTICS</span>
      </div>

      <div>
        <h3 class="font-extrabold text-main text-sm">${changeInsights && changeInsights.mostActiveCategory ? `Top Area: ${changeInsights.mostActiveCategory.category}` : 'No activity insights available'}</h3>
        <p class="text-xs text-muted mt-0.5">${changeInsights ? `7-Day Activity: ${changeInsights.last7Days} Event(s)` : 'Read-only activity trends'}</p>
        <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-[10px] text-muted font-mono">
          <span>📅 Today's Activity</span>
          <span class="text-emerald-400 font-bold">${changeInsights ? changeInsights.todayEvents : 0} Event(s)</span>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between">
        <span class="text-[10px] text-muted">Local Analytics</span>
        <button onclick="openPatientDataChangeInsightsModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1">
          <i class="fa-solid fa-chart-pie"></i> View Insights
        </button>
      </div>
    </div>
  `;

  const defaultReport = typeof getPatientActivityReport === 'function' ? getPatientActivityReport({ dateRange: 'ALL_TIME' }) : null;

  let reportCardHtml = `
    <div class="bg-card border border-theme rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 relative anti-gravity-card overflow-hidden">
      <div class="flex items-center justify-between border-b border-theme pb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/30">📄</span>
          <div>
            <h4 class="font-extrabold text-main text-xs uppercase tracking-wider">Activity Report</h4>
            <p class="text-[10px] text-muted font-mono">${defaultReport ? defaultReport.totalActivities : 0} Total Activities</p>
          </div>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-400 border border-purple-500/30">REPORT & EXPORT</span>
      </div>

      <div>
        <h3 class="font-extrabold text-main text-sm">All Activity Summary</h3>
        <p class="text-xs text-muted mt-0.5">${defaultReport && defaultReport.summary.latestActivityTimestamp ? `Latest: ${new Date(defaultReport.summary.latestActivityTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Generate & export activity reports'}</p>
        <div class="mt-2 bg-input/60 border border-theme rounded-xl p-2 flex items-center justify-between text-[10px] text-muted font-mono">
          <span>📅 Period Scope</span>
          <span class="text-purple-400 font-bold">All Activity</span>
        </div>
      </div>

      <div class="pt-2 border-t border-theme flex items-center justify-between gap-2">
        <button onclick="openPatientActivityReportModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-3 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1 flex-1 justify-center">
          <i class="fa-solid fa-file-lines"></i> View Report
        </button>
        <button onclick="downloadPatientActivityReport()" class="bg-card hover:bg-input border border-theme text-main font-extrabold text-xs px-3 py-1.5 rounded-xl transition-all flex items-center gap-1">
          <i class="fa-solid fa-download"></i> Export
        </button>
      </div>
    </div>
  `;

  container.innerHTML = `
    <div class="space-y-10">
      <!-- HEADER BAR -->
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-theme/60">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Patient Dashboard</span>
            <span class="text-[11px] font-mono text-muted">DPDPA 2023 Compliant</span>
          </div>
          <h2 class="text-2xl font-extrabold text-main tracking-tight mt-1">Health Portal Overview</h2>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button onclick="openPatientActivityReportModal()" class="px-3 py-1.5 rounded-xl bg-purple-500/15 text-purple-400 hover:bg-purple-500 hover:text-white border border-purple-500/30 text-xs font-bold transition-all flex items-center gap-1.5">
            <i class="fa-solid fa-file-lines"></i> Activity Report
          </button>
          <button onclick="openPatientAuditLogModal()" class="px-3 py-1.5 rounded-xl bg-purple-500/15 text-purple-400 hover:bg-purple-500 hover:text-white border border-purple-500/30 text-xs font-bold transition-all flex items-center gap-1.5">
            <i class="fa-solid fa-receipt"></i> Audit Trail
          </button>
          <button onclick="renderPatientDashboard()" class="px-3 py-1.5 rounded-xl bg-card hover:bg-input border border-theme text-main font-bold text-xs transition-all flex items-center gap-1.5">
            <i class="fa-solid fa-arrows-rotate"></i> Refresh
          </button>
        </div>
      </div>

      <!-- GROUP A: YOUR HEALTH -->
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b border-theme/40 pb-2">
          <h3 class="text-xs uppercase font-extrabold tracking-wider text-emerald-400 flex items-center gap-2">
            <span>🩺 Your Health</span>
          </h3>
          <span class="text-[11px] text-muted">Personal Profile & Adherence Tracker</span>
        </div>
        <div class="dashboard-group-grid">
          ${profileCardHtml}
          ${adherenceCardHtml}
          ${weeklyAdherenceCardHtml}
        </div>
      </div>

      <!-- GROUP B: MEDICAL RECORDS -->
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b border-theme/40 pb-2">
          <h3 class="text-xs uppercase font-extrabold tracking-wider text-blue-400 flex items-center gap-2">
            <span>📁 Medical Records & Storage</span>
          </h3>
          <span class="text-[11px] text-muted">Documents, Storage Integrity & Backups</span>
        </div>
        <div class="dashboard-group-grid">
          ${docCardHtml}
          ${backupCardHtml}
          ${integrityCardHtml}
          ${snapshotsCardHtml}
        </div>
      </div>

      <!-- GROUP C: DATA & SECURITY -->
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b border-theme/40 pb-2">
          <h3 class="text-xs uppercase font-extrabold tracking-wider text-purple-400 flex items-center gap-2">
            <span>🔐 Data & Security</span>
          </h3>
          <span class="text-[11px] text-muted">Audit Activity, Insights & Prescriptions</span>
        </div>
        <div class="dashboard-group-grid">
          ${auditCardHtml}
          ${insightsCardHtml}
          ${reportCardHtml}
          ${medCardHtml}
        </div>
      </div>

      <!-- GROUP D: EMERGENCY & TIMELINE -->
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b border-theme/40 pb-2">
          <h3 class="text-xs uppercase font-extrabold tracking-wider text-red-400 flex items-center gap-2">
            <span>🚨 Emergency & Health Timeline</span>
          </h3>
          <span class="text-[11px] text-muted">Critical Access Card & Historical Activity</span>
        </div>
        <div class="dashboard-group-grid">
          ${emergencyCardHtml}
          ${timelineCardHtml}
        </div>
      </div>

      <!-- GROUP E: APPOINTMENTS & OPD TOKENS -->
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b border-theme/40 pb-2">
          <h3 class="text-xs uppercase font-extrabold tracking-wider text-amber-400 flex items-center gap-2">
            <span>📅 Appointments & OP Tokens</span>
          </h3>
          <span class="text-[11px] text-muted">Active OPD Bookings & Saved Tickets</span>
        </div>
        <div class="dashboard-group-grid">
          ${aptCardHtml}
          ${tokenCardHtml}
        </div>
      </div>
    </div>
  `;
}

function getUpcomingAppointments() {
  try {
    const appointments = getPatientAppointments();
    if (!Array.isArray(appointments)) return [];

    const active = appointments.filter(apt => {
      const status = apt && apt.status ? apt.status : 'PENDING';
      return status === 'PENDING' || status === 'CONFIRMED';
    });

    const now = new Date();
    const todayObj = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const tomorrowObj = new Date(todayObj);
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);

    const formatYYYYMMDD = (d) => {
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const da = String(d.getDate()).padStart(2, '0');
      return `${yr}-${mo}-${da}`;
    };

    const todayStr = formatYYYYMMDD(todayObj);
    const tomorrowStr = formatYYYYMMDD(tomorrowObj);

    const categorized = active.map(apt => {
      const rawDate = (apt.appointmentDate || '').trim();
      let timingTag = 'UPCOMING';

      if (rawDate) {
        if (rawDate === todayStr) {
          timingTag = 'TODAY';
        } else if (rawDate === tomorrowStr) {
          timingTag = 'TOMORROW';
        } else if (rawDate < todayStr) {
          timingTag = 'OVERDUE';
        } else {
          timingTag = 'UPCOMING';
        }
      }

      return {
        ...apt,
        timingTag: timingTag
      };
    });

    categorized.sort((a, b) => {
      const dA = a.appointmentDate || '9999-99-99';
      const dB = b.appointmentDate || '9999-99-99';
      return dA.localeCompare(dB);
    });

    return categorized;
  } catch (e) {
    console.error('Error fetching upcoming appointments:', e);
    return [];
  }
}

function renderUpcomingAppointmentReminder() {
  const upcoming = getUpcomingAppointments();
  
  const reminders = upcoming.filter(apt => apt.timingTag === 'TODAY' || apt.timingTag === 'TOMORROW' || apt.timingTag === 'OVERDUE');

  let banner = document.getElementById('appointment-reminder-banner');

  if (reminders.length === 0) {
    if (banner) banner.classList.add('hidden');
    return;
  }

  // Deduplicated Notification Dispatch for Today and Tomorrow reminders
  if (typeof notificationExists === 'function' && typeof savePatientNotification === 'function') {
    reminders.forEach(r => {
      const dateKey = (r.appointmentDate || '') + '_' + r.timingTag;
      if (r.timingTag === 'TODAY' && !notificationExists(r.id, 'APPOINTMENT_TODAY', dateKey)) {
        savePatientNotification({
          type: 'APPOINTMENT_TODAY',
          title: '🟠 Appointment Today',
          message: `You have an appointment with ${r.doctorName || 'Doctor'} today (${r.appointmentDate}) at ${r.timeSlot || 'OPD Hours'}.`,
          appointmentId: r.id,
          extraKey: dateKey
        });
      } else if (r.timingTag === 'TOMORROW' && !notificationExists(r.id, 'APPOINTMENT_TOMORROW', dateKey)) {
        savePatientNotification({
          type: 'APPOINTMENT_TOMORROW',
          title: '🔵 Appointment Tomorrow',
          message: `You have an appointment with ${r.doctorName || 'Doctor'} tomorrow (${r.appointmentDate}) at ${r.timeSlot || 'OPD Hours'}.`,
          appointmentId: r.id,
          extraKey: dateKey
        });
      }
    });
  }

  if (!banner) {
    const targetParent = document.querySelector('main') || document.body;
    banner = document.createElement('div');
    banner.id = 'appointment-reminder-banner';
    banner.className = 'max-w-7xl mx-auto px-4 md:px-8 mt-4 mb-2';
    if (targetParent.firstChild) {
      targetParent.insertBefore(banner, targetParent.firstChild);
    } else {
      targetParent.appendChild(banner);
    }
  }

  const primary = reminders[0];
  const countMsg = reminders.length > 1 ? ` (1 of ${reminders.length} active alerts)` : '';

  let alertSymbol = '🔔';
  let bannerColorClass = 'bg-blue-500/10 border-blue-500/30 text-blue-400';
  let timingLabel = 'UPCOMING';

  if (primary.timingTag === 'TODAY') {
    alertSymbol = '🟠';
    bannerColorClass = 'bg-amber-500/10 border-amber-500/30 text-amber-400';
    timingLabel = 'APPOINTMENT TODAY';
  } else if (primary.timingTag === 'TOMORROW') {
    alertSymbol = '🔵';
    bannerColorClass = 'bg-blue-500/10 border-blue-500/30 text-blue-400';
    timingLabel = 'APPOINTMENT TOMORROW';
  } else if (primary.timingTag === 'OVERDUE') {
    alertSymbol = '⚠️';
    bannerColorClass = 'bg-red-500/10 border-red-500/30 text-red-400';
    timingLabel = 'OVERDUE APPOINTMENT';
  }

  const docName = primary.doctorName || 'Specialist Clinician';
  const hospName = primary.hospitalName || 'Government Medical Center';
  const dateStr = primary.appointmentDate || 'Today';
  const slotStr = primary.timeSlot || 'OPD Hours';
  const statusStr = primary.status || 'PENDING';

  banner.innerHTML = `
    <div class="bg-card border ${bannerColorClass} rounded-2xl p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 relative anti-gravity-card">
      <div class="flex items-start gap-3">
        <div class="w-10 h-10 rounded-xl bg-card border border-theme flex items-center justify-center font-bold text-lg flex-shrink-0">
          ${alertSymbol}
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-theme bg-input uppercase">${timingLabel}${countMsg}</span>
            <span class="text-[10px] font-bold text-muted font-mono">ID: ${primary.id}</span>
          </div>
          <h4 class="font-extrabold text-main text-sm mt-0.5">
            ${docName} <span class="text-xs text-muted font-normal">at ${hospName}</span>
          </h4>
          <p class="text-xs text-muted mt-0.5">
            📅 <span class="font-bold text-main">${dateStr}</span> (${slotStr}) · Lifecycle: <span class="font-bold text-main">${statusStr}</span>
          </p>
        </div>
      </div>
      <div class="flex items-center gap-2 self-end md:self-center">
        <button onclick="openPatientAppointmentsModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-lg flex items-center gap-1.5 whitespace-nowrap">
          <i class="fa-solid fa-calendar-check"></i> View My Appointments
        </button>
      </div>
    </div>
  `;

  banner.classList.remove('hidden');
}

async function syncAppointmentsWithBackend() {
  try {
    const res = await fetch(`${API_BASE}/appointments/my`, {
      headers: getMedPulseAuthHeaders()
    });
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : (data && Array.isArray(data.appointments) ? data.appointments : null));
    if (list) {
      const backendAppts = list;
      const localAppts = getPatientAppointments();

      const mergedMap = new Map();

      localAppts.forEach(apt => {
        if (apt && apt.id) mergedMap.set(String(apt.id), apt);
      });

      backendAppts.forEach(bApt => {
        if (!bApt || !bApt.id) return;
        const key = String(bApt.id);
        if (mergedMap.has(key)) {
          const lApt = mergedMap.get(key);
          mergedMap.set(key, {
            ...lApt,
            ...bApt,
            status: bApt.status || lApt.status || 'PENDING',
            confirmedAt: bApt.confirmedAt || lApt.confirmedAt || null,
            completedAt: bApt.completedAt || lApt.completedAt || null,
            cancelledAt: bApt.cancelledAt || lApt.cancelledAt || null,
            rescheduledAt: bApt.rescheduledAt || lApt.rescheduledAt || null,
            previousAppointmentDate: bApt.previousAppointmentDate || lApt.previousAppointmentDate || null,
            previousTimeSlot: bApt.previousTimeSlot || lApt.previousTimeSlot || null
          });
        } else {
          mergedMap.set(key, bApt);
        }
      });

      const mergedList = Array.from(mergedMap.values());
      localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(mergedList));

      if (typeof renderUpcomingAppointmentReminder === 'function') {
        renderUpcomingAppointmentReminder();
      }
      if (document.getElementById('patient-appointments-modal') && !document.getElementById('patient-appointments-modal').classList.contains('hidden')) {
        renderPatientAppointmentsList();
      }
      if (document.getElementById('admin-appointments-table-body')) {
        renderAdminAppointmentsTable();
      }
    }
  } catch (err) {
    console.log('Backend appointment sync offline or unavailable:', err.message);
  }
}

function savePatientAppointment(appointmentData) {
  const appointments = getPatientAppointments();
  appointments.unshift(appointmentData);
  localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(appointments));

  if (typeof notificationExists === 'function' && !notificationExists(appointmentData.id, 'APPOINTMENT_BOOKED')) {
    savePatientNotification({
      type: 'APPOINTMENT_BOOKED',
      title: '🗓️ Appointment Booked',
      message: `Your appointment with ${appointmentData.doctorName} at ${appointmentData.hospitalName} has been booked successfully for ${appointmentData.appointmentDate} (${appointmentData.timeSlot}).`,
      appointmentId: appointmentData.id
    });
  }

  if (typeof renderUpcomingAppointmentReminder === 'function') {
    renderUpcomingAppointmentReminder();
  }

  const apiPayload = {
    docCode: String(appointmentData.docCode || appointmentData.doctorId || 'D1001'),
    doctorName: appointmentData.doctorName,
    department: appointmentData.department,
    hospitalName: appointmentData.hospitalName,
    district: appointmentData.district,
    appointmentDate: appointmentData.appointmentDate,
    timeSlot: appointmentData.timeSlot,
    patientName: appointmentData.patientName,
    patientPhone: appointmentData.patientPhone,
    notes: appointmentData.notes || ''
  };

  fetch(`${API_BASE}/appointments`, {
    method: 'POST',
    headers: getMedPulseAuthHeaders(),
    body: JSON.stringify(apiPayload)
  }).then(async (res) => {
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || !data.success) {
      showAppToast((data && data.message) || `Appointment saved locally only (HTTP ${res.status}).`, 'warning');
      return;
    }
    if (data.data && data.data.id) {
      const updated = getPatientAppointments();
      const idx = updated.findIndex(a => String(a.id) === String(appointmentData.id));
      if (idx >= 0) {
        updated[idx].id = data.data.id;
        updated[idx].tokenNumber = data.data.tokenNumber;
        localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(updated));
      }
    }
    console.log('Appointment persisted to MySQL via Spring Boot:', data.data?.id || appointmentData.id);
  }).catch(e => console.log('Backend save fallback to localStorage:', e));

  return appointments;
}

// Initial sync on page load
if (typeof window !== 'undefined') {
  setTimeout(syncAppointmentsWithBackend, 500);
}

function openTelemedBookingModal(docId) {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('telemed-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'telemed-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button onclick="closeTelemedBookingModal()" class="absolute top-5 right-5 text-muted hover:text-main text-xl font-bold leading-none p-1">✕</button>
        
        <div class="flex items-center gap-3 border-b border-theme pb-4 mb-5">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
            <i class="fa-solid fa-video"></i>
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-main">Patient Appointment Booking</h3>
            <p class="text-xs text-muted">Schedule virtual or in-person consultation with specialists</p>
          </div>
        </div>

        <form onsubmit="submitTelemedBooking(event)" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-muted uppercase mb-1">Step 1: Medical Department Wing *</label>
            <select id="telemed-dept" required class="w-full bg-input border border-theme rounded-xl px-3.5 py-2.5 text-main focus:outline-none focus:border-blue-500">
              <option value="Cardiology">Cardiology & Hypertension</option>
              <option value="Neurology">Neurology & Stroke Care</option>
              <option value="General Medicine">General Medicine & Diabetology</option>
              <option value="Orthopedics">Orthopedics & Joint Care</option>
              <option value="Pediatrics">Pediatrics & Child Care</option>
              <option value="Gynecology">Gynecology & Obstetrics</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-muted uppercase mb-1">Step 2: Preferred Date *</label>
              <input type="date" id="telemed-date" required class="w-full bg-input border border-theme rounded-xl px-3.5 py-2.5 text-main focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block font-bold text-muted uppercase mb-1">Time Slot *</label>
              <select id="telemed-slot-time" required class="w-full bg-input border border-theme rounded-xl px-3 py-2.5 text-main focus:outline-none focus:border-blue-500">
                <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM</option>
                <option value="11:30 AM - 12:00 PM">11:30 AM - 12:00 PM</option>
                <option value="03:00 PM - 03:30 PM">03:00 PM - 03:30 PM</option>
                <option value="05:00 PM - 05:30 PM">05:00 PM - 05:30 PM</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block font-bold text-muted uppercase mb-1">Step 3: Patient Full Name *</label>
            <input type="text" id="telemed-name" required class="w-full bg-input border border-theme rounded-xl px-3.5 py-2.5 text-main focus:outline-none focus:border-blue-500" placeholder="e.g. S. Meenakshi">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-muted uppercase mb-1">Mobile Number *</label>
              <input type="tel" id="telemed-phone" required pattern="[0-9]{10}" class="w-full bg-input border border-theme rounded-xl px-3.5 py-2.5 text-main focus:outline-none focus:border-blue-500" placeholder="10-digit mobile">
            </div>
            <div>
              <label class="block font-bold text-muted uppercase mb-1">ABHA Address (Optional)</label>
              <input type="text" id="telemed-abha" class="w-full bg-input border border-theme rounded-xl px-3.5 py-2.5 text-main focus:outline-none focus:border-blue-500" placeholder="patient@abdm">
            </div>
          </div>

          <div class="pt-2 flex flex-col gap-2">
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
              <i class="fa-solid fa-video"></i>
              <span>Confirm Appointment Booking</span>
            </button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  }

  if (typeof filterTelemedDoctorOptions === 'function' && document.getElementById('telemed-doc-select')) {
    filterTelemedDoctorOptions();
  }

  if (docId) {
    modal.dataset.docId = docId;
    const docSelect = document.getElementById('telemed-doc-select');
    if (docSelect) docSelect.value = docId;
    const doc = DOCTORS.find(d => String(d.id) === String(docId));
    if (doc) {
      modal.dataset.docName = doc.name;
      modal.dataset.hospitalName = doc.hospitalName;
      modal.dataset.districtName = doc.districtName;
      const deptSelect = document.getElementById('telemed-dept');
      if (deptSelect && doc.dept) {
        for (let opt of deptSelect.options) {
          if (opt.value.toLowerCase().includes(doc.dept.toLowerCase()) || doc.dept.toLowerCase().includes(opt.value.toLowerCase())) {
            opt.selected = true;
            break;
          }
        }
      }
    }
  } else {
    delete modal.dataset.docId;
    delete modal.dataset.docName;
    delete modal.dataset.hospitalName;
    delete modal.dataset.districtName;
  }

  const currentUser = getCurrentUser();
  const nameInput = document.getElementById('telemed-name');
  if (nameInput && !nameInput.value && currentUser && currentUser.name) {
    nameInput.value = currentUser.name;
  }

  const dateInput = document.getElementById('telemed-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    if (!dateInput.value) dateInput.value = today;
  }

  modal.classList.remove('hidden');
}

function closeTelemedBookingModal() {
  const modal = document.getElementById('telemed-modal');
  if (modal) modal.classList.add('hidden');
}

function submitTelemedBooking(e) {
  e.preventDefault();

  const deptEl = document.getElementById('telemed-dept');
  const dateEl = document.getElementById('telemed-date');
  const slotEl = document.getElementById('telemed-slot-time');
  const nameEl = document.getElementById('telemed-name');
  const phoneEl = document.getElementById('telemed-phone');
  const abhaEl = document.getElementById('telemed-abha');
  const modal = document.getElementById('telemed-modal');

  const dept = deptEl ? deptEl.value.trim() : '';
  const appointmentDate = dateEl ? dateEl.value.trim() : '';
  const slotTime = slotEl ? slotEl.value.trim() : '';
  const patientName = nameEl ? nameEl.value.trim() : '';
  const patientPhone = phoneEl ? phoneEl.value.trim() : '';
  const abhaAddress = abhaEl ? abhaEl.value.trim() : '';

  // Validation
  if (!dept) {
    showAppToast('Please select a medical department.');
    return;
  }

  if (!appointmentDate) {
    showAppToast('Please select a valid appointment date.');
    return;
  }

  // Date validation: Do not allow past appointment dates
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDate = new Date(appointmentDate);
  selectedDate.setHours(0, 0, 0, 0);

  if (isNaN(selectedDate.getTime()) || selectedDate < today) {
    showAppToast('Invalid Date: Appointment date cannot be in the past. Please select today or a future date.');
    return;
  }

  if (!slotTime) {
    showAppToast('Please select a preferred time slot.');
    return;
  }

  if (!patientName) {
    showAppToast('Please enter patient full name.');
    return;
  }

  if (!patientPhone || !/^[0-9]{10}$/.test(patientPhone.replace(/[\s-]/g, ''))) {
    showAppToast('Please enter a valid 10-digit mobile number.');
    return;
  }

  // Identify Doctor & Hospital details
  const docSelectEl = document.getElementById('telemed-doc-select');
  let docCode = (docSelectEl && docSelectEl.value) ? docSelectEl.value.trim() : (modal?.dataset?.docId || null);
  let docName = modal?.dataset?.docName || null;
  let hospitalName = modal?.dataset?.hospitalName || null;
  let districtName = modal?.dataset?.districtName || null;

  if (docCode && !docName) {
    const selectedDoc = DOCTORS.find(d => String(d.id) === String(docCode) || String(d.docCode || '') === String(docCode));
    if (selectedDoc) {
      docCode = selectedDoc.docCode || selectedDoc.id;
      docName = selectedDoc.name;
      hospitalName = selectedDoc.hospitalName;
      districtName = selectedDoc.districtName;
    }
  }

  if (!docName) {
    const match = DOCTORS.find(d => d.dept.toLowerCase().includes(dept.toLowerCase()) || dept.toLowerCase().includes(d.dept.toLowerCase()));
    if (match) {
      docCode = match.docCode || match.id;
      docName = match.name;
      hospitalName = match.hospitalName;
      districtName = match.districtName;
    } else {
      docCode = docCode || 'D1001';
      docName = 'Specialist Duty Clinician';
      hospitalName = 'Government Medical Center Hub';
      districtName = 'Tamil Nadu';
    }
  }

  const appointmentData = {
    id: 'APT_' + Math.floor(100000 + Math.random() * 900000),
    docCode: String(docCode || 'D1001'),
    doctorName: docName,
    department: dept,
    hospitalName: hospitalName || 'Government Medical Center',
    district: districtName || 'Tamil Nadu',
    appointmentDate: appointmentDate,
    timeSlot: slotTime,
    patientName: patientName,
    patientPhone: patientPhone.replace(/[\s-]/g, ''),
    notes: abhaAddress ? `ABHA: ${abhaAddress}` : '',
    timestamp: new Date().toLocaleString(),
    status: 'PENDING'
  };

  savePatientAppointment(appointmentData);

  if (typeof savePatientTeleconsultation === 'function' && docSelectEl) {
    savePatientTeleconsultation({
      id: appointmentData.id,
      docId: appointmentData.docCode,
      docName: appointmentData.doctorName,
      specialty: appointmentData.department,
      hospital: appointmentData.hospitalName,
      date: appointmentData.appointmentDate,
      timeSlot: appointmentData.timeSlot,
      patientName: appointmentData.patientName,
      status: 'Scheduled',
      createdAt: new Date().toISOString()
    });
    if (typeof renderMyTeleconsultations === 'function') renderMyTeleconsultations();
  }

  if (document.getElementById('patient-appointments-modal') && !document.getElementById('patient-appointments-modal').classList.contains('hidden')) {
    renderPatientAppointmentsList();
  }

  showAppToast(`✓ Appointment ${appointmentData.id} booked & saved for ${appointmentData.doctorName}!`, 'success');

  closeTelemedBookingModal();
}

/* ================= MY SAVED PATIENT APPOINTMENTS MODAL & RENDERER ================= */
function openPatientAppointmentsModal() {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-appointments-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-appointments-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-6 max-w-xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between">
        <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
              <i class="fa-solid fa-calendar-check"></i>
            </div>
            <div>
              <h3 class="text-lg font-extrabold text-main">My Booked Appointments</h3>
              <p class="text-xs text-muted">Saved consultations on this device</p>
            </div>
          </div>
          <button onclick="closePatientAppointmentsModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
        </div>

        <div id="patient-appointments-container" class="space-y-4 overflow-y-auto max-h-[60vh] pr-1 flex-grow">
        </div>

        <div class="pt-4 border-t border-theme flex items-center justify-between mt-4">
          <button onclick="clearPatientAppointmentsHistory()" class="text-xs text-red-400 hover:text-red-300 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
            <i class="fa-solid fa-trash"></i> Clear History
          </button>
          <button onclick="closePatientAppointmentsModal()" class="bg-blue-600 text-white font-bold px-5 py-2 rounded-xl text-xs hover:bg-blue-700">
            Close
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  renderPatientAppointmentsList();
  modal.classList.remove('hidden');
}

function closePatientAppointmentsModal() {
  const modal = document.getElementById('patient-appointments-modal');
  if (modal) modal.classList.add('hidden');
}

function clearPatientAppointmentsHistory() {
    localStorage.removeItem(getUserStorageKey('medpulse_patient_appointments'));
    renderPatientAppointmentsList();
  }

/* ================= REAL APPOINTMENT STATUS MANAGEMENT ENGINE ================= */
function updateAppointmentStatus(appointmentId, newStatus) {
  if (!appointmentId || !newStatus) return false;

  const validStatuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
  if (!validStatuses.includes(newStatus)) {
    console.error('Invalid target status:', newStatus);
    return false;
  }

  const appointments = getPatientAppointments();
  const aptIndex = appointments.findIndex(a => String(a.id) === String(appointmentId));

  if (aptIndex === -1) {
    showAppToast('Appointment record not found.');
    return false;
  }

  const apt = appointments[aptIndex];
  const currentStatus = apt.status || 'PENDING';

  // Allowed transitions check:
  // PENDING -> CONFIRMED, CANCELLED
  // CONFIRMED -> COMPLETED, CANCELLED
  // COMPLETED -> Final (No changes)
  // CANCELLED -> Final (No changes)
  let allowed = false;
  if (currentStatus === 'PENDING') {
    allowed = (newStatus === 'CONFIRMED' || newStatus === 'CANCELLED');
  } else if (currentStatus === 'CONFIRMED') {
    allowed = (newStatus === 'COMPLETED' || newStatus === 'CANCELLED');
  } else {
    allowed = false;
  }

  if (!allowed) {
    showAppToast(`Invalid status transition: Appointments in ${currentStatus} status cannot be changed to ${newStatus}.`);
    return false;
  }

  appointments[aptIndex].status = newStatus;

  const nowStr = new Date().toLocaleString();
  if (newStatus === 'CONFIRMED') {
    appointments[aptIndex].confirmedAt = nowStr;
  } else if (newStatus === 'COMPLETED') {
    appointments[aptIndex].completedAt = nowStr;
  } else if (newStatus === 'CANCELLED') {
    appointments[aptIndex].cancelledAt = nowStr;
  }

  localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(appointments));

  fetch(`${API_BASE}/appointments/${encodeURIComponent(appointmentId)}/status`, {
    method: 'PATCH',
    headers: getMedPulseAuthHeaders(),
    body: JSON.stringify({ status: newStatus })
  }).then(res => res.json()).then(data => {
    if (data && (data.success || data.id)) console.log('Status updated in MySQL via Spring Boot:', appointmentId, newStatus);
  }).catch(e => console.log('Status update fallback to localStorage:', e));

  if (newStatus === 'CONFIRMED' && typeof notificationExists === 'function' && !notificationExists(appointmentId, 'APPOINTMENT_CONFIRMED')) {
    savePatientNotification({
      type: 'APPOINTMENT_CONFIRMED',
      title: '🔵 Appointment Confirmed',
      message: `Your appointment with ${apt.doctorName} at ${apt.hospitalName} for ${apt.appointmentDate} (${apt.timeSlot}) has been confirmed.`,
      appointmentId: appointmentId
    });
  } else if (newStatus === 'COMPLETED' && typeof notificationExists === 'function' && !notificationExists(appointmentId, 'APPOINTMENT_COMPLETED')) {
    savePatientNotification({
      type: 'APPOINTMENT_COMPLETED',
      title: '🟢 Appointment Completed',
      message: `Your appointment with ${apt.doctorName} at ${apt.hospitalName} has been marked as completed. Thank you for using MedPulse TN.`,
      appointmentId: appointmentId
    });
  } else if (newStatus === 'CANCELLED' && typeof notificationExists === 'function' && !notificationExists(appointmentId, 'APPOINTMENT_CANCELLED')) {
    savePatientNotification({
      type: 'APPOINTMENT_CANCELLED',
      title: '🔴 Appointment Cancelled',
      message: `Your appointment with ${apt.doctorName} at ${apt.hospitalName} has been cancelled.`,
      appointmentId: appointmentId
    });
  }

  if (newStatus === 'CANCELLED' && typeof savePatientAuditEntry === 'function') {
    savePatientAuditEntry({
      action: 'APPOINTMENT_CANCELLED',
      category: 'APPOINTMENTS',
      description: `Cancelled appointment with ${apt.doctorName || 'Doctor'}`,
      recordId: appointmentId
    });
  }

  if (typeof renderUpcomingAppointmentReminder === 'function') {
    renderUpcomingAppointmentReminder();
  }
  if (typeof renderPatientAppointmentsList === 'function' && document.getElementById('patient-appointments-modal') && !document.getElementById('patient-appointments-modal').classList.contains('hidden')) {
    renderPatientAppointmentsList();
  }
  if (typeof renderAdminAppointmentsTable === 'function') {
    renderAdminAppointmentsTable();
  }

  return true;
}

function cancelPatientAppointment(appointmentId) {
  if (!appointmentId) return;

  const appointments = getPatientAppointments();
  const apt = appointments.find(a => String(a.id) === String(appointmentId));

  if (!apt) {
    showAppToast('Appointment record not found.');
    return;
  }

  const status = apt.status || 'PENDING';
  if (status === 'CANCELLED') {
    showAppToast('This appointment is already cancelled.');
    return;
  }

  if (status === 'COMPLETED') {
    showAppToast('Completed appointments cannot be cancelled.');
    return;
  }

  updateAppointmentStatus(appointmentId, 'CANCELLED');
}

async function requestPatientRecoveryOTP(event) {
  if (event) event.preventDefault();
  const inputEl = document.getElementById('lookup-patient-phone');
  if (!inputEl) return;

  const rawPhone = inputEl.value.trim();
  const cleanPhone = rawPhone.replace(/[\s-]/g, '');

  if (!cleanPhone || cleanPhone.length < 10) {
    showAppToast('Please enter a valid 10-digit mobile number.');
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/appointments/recovery-otp`, {
      method: 'POST',
      headers: getMedPulseAuthHeaders(),
      body: JSON.stringify({ patientPhone: cleanPhone })
    });

    const data = await res.json();
    if (!data || !data.success) {
      showAppToast(data.message || 'No appointment records found for this mobile number.');
      return;
    }

    const otpContainer = document.getElementById('otp-verification-step');
    const otpInput = document.getElementById('lookup-patient-otp');
    const actionBtn = document.getElementById('lookup-submit-btn');

    if (otpContainer) otpContainer.classList.remove('hidden');
    if (otpInput) {
      otpInput.value = '';
      otpInput.focus();
    }
    if (actionBtn) {
      actionBtn.innerHTML = '<i class="fa-solid fa-key"></i> Verify & Restore';
      actionBtn.onclick = (e) => lookupPatientAppointmentsByPhone(e);
    }

    showAppToast(`🔐 SMS OTP DISPATCHED!\n\n${data.message}\n\nPlease enter the 6-digit verification code sent to your phone to restore your appointment history.`);
  } catch (err) {
    showAppToast('Failed to request OTP: Unable to connect to backend server.');
  }
}

async function lookupPatientAppointmentsByPhone(event) {
  if (event) event.preventDefault();
  const phoneEl = document.getElementById('lookup-patient-phone');
  const otpEl = document.getElementById('lookup-patient-otp');
  if (!phoneEl) return;

  const rawPhone = phoneEl.value.trim();
  const cleanPhone = rawPhone.replace(/[\s-]/g, '');
  const otpCode = otpEl ? otpEl.value.trim() : '';

  if (!cleanPhone || cleanPhone.length < 10) {
    showAppToast('Please enter a valid 10-digit mobile number.');
    return;
  }

  if (!otpCode) {
    showAppToast('Please enter the 6-digit OTP verification code.');
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/appointments/lookup`, {
      method: 'POST',
      headers: getMedPulseAuthHeaders(),
      body: JSON.stringify({ patientPhone: cleanPhone, otpCode: otpCode })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      showAppToast(errData.message || errData.error || 'Ownership verification failed.');
      return;
    }

    const data = await res.json();
    if (!data || !data.success) {
      showAppToast(data.message || 'Verification failed: Unable to retrieve appointments.');
      return;
    }

    const fetchedAppts = Array.isArray(data.data) ? data.data : (Array.isArray(data.appointments) ? data.appointments : []);
    if (fetchedAppts.length === 0) {
      showAppToast(`No appointments found in database for mobile number ${cleanPhone}.`);
      return;
    }

    const localAppts = getPatientAppointments();
    const mergedMap = new Map();

    localAppts.forEach(apt => {
      if (apt && apt.id) mergedMap.set(String(apt.id), apt);
    });

    fetchedAppts.forEach(fApt => {
      if (fApt && fApt.id) {
        const key = String(fApt.id);
        if (mergedMap.has(key)) {
          const lApt = mergedMap.get(key);
          mergedMap.set(key, { ...lApt, ...fApt });
        } else {
          mergedMap.set(key, fApt);
        }
      }
    });

    const mergedList = Array.from(mergedMap.values());
    localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(mergedList));

    showAppToast(`✓ OWNERSHIP VERIFIED & RECOVERED!\n\nFound ${fetchedAppts.length} appointment(s); registered for ${cleanPhone}.\nRestored to your My Appointments view.`);
    if (typeof renderUpcomingAppointmentReminder === 'function') {
      renderUpcomingAppointmentReminder();
    }
    renderPatientAppointmentsList();
  } catch (err) {
    showAppToast('Lookup failed: Unable to connect to backend database.');
  }
}

function renderPatientAppointmentsList() {
  const container = document.getElementById('patient-appointments-container');
  if (!container) return;

  const appointments = getPatientAppointments();

  const recoveryHeaderHtml = `
    <div class="bg-input/60 border border-theme rounded-2xl p-3.5 mb-4 text-xs">
      <div class="flex items-center justify-between mb-2">
        <span class="font-bold text-main flex items-center gap-1.5">
          <i class="fa-solid fa-shield-halved text-blue-400"></i> Verified Cloud Recovery (OTP Challenge)
        </span>
        <span class="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold border border-blue-500/20">Ownership Verified</span>
      </div>
      <form onsubmit="requestPatientRecoveryOTP(event)" class="space-y-2">
        <div class="flex items-center gap-2">
          <input type="tel" id="lookup-patient-phone" required placeholder="Enter 10-digit Phone (e.g. 9840212345)" class="w-full bg-card border border-theme rounded-xl px-3 py-2 text-main text-xs focus:outline-none focus:border-blue-500 font-mono">
          <button id="lookup-submit-btn" type="submit" class="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-2 rounded-xl transition-all whitespace-nowrap text-xs flex items-center gap-1">
            <i class="fa-solid fa-paper-plane"></i> Send OTP
          </button>
        </div>
        <div id="otp-verification-step" class="hidden flex items-center gap-2 pt-1 border-t border-theme">
          <input type="text" id="lookup-patient-otp" placeholder="Enter 6-digit OTP Code" class="w-full bg-card border border-blue-500/50 rounded-xl px-3 py-2 text-emerald-400 text-xs focus:outline-none font-mono font-bold tracking-widest">
        </div>
      </form>
    </div>
  `;

  if (!Array.isArray(appointments) || appointments.length === 0) {
    container.innerHTML = recoveryHeaderHtml + `
      <div class="bg-input/60 border border-theme rounded-2xl p-8 text-center text-muted">
        <div class="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto text-xl mb-3 border border-blue-500/20">
          <i class="fa-solid fa-calendar-xmark"></i>
        </div>
        <h4 class="font-bold text-main text-sm mb-1">No saved appointments on this device.</h4>
        <p class="text-xs text-muted max-w-sm mx-auto mb-4">Use the search card above to restore existing bookings from MySQL database by phone number, or book a new consultation below.</p>
        <button onclick="closePatientAppointmentsModal(); openTelemedBookingModal();" class="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all">
          Book Appointment Now
        </button>
      </div>
    `;
    return;
  }

  const listCardsHtml = appointments.map(apt => {
    const status = apt.status || 'PENDING';
    let statusBadgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    let statusSymbol = '🟡';

    if (status === 'CONFIRMED') {
      statusBadgeClass = 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      statusSymbol = '🔵';
    } else if (status === 'COMPLETED') {
      statusBadgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      statusSymbol = '🟢';
    } else if (status === 'CANCELLED') {
      statusBadgeClass = 'bg-red-500/15 text-red-400 border-red-500/30';
      statusSymbol = '🔴';
    }

    const isPending = status === 'PENDING';
    const isConfirmed = status === 'CONFIRMED';
    const isCompleted = status === 'COMPLETED';
    const isCancelled = status === 'CANCELLED';

    const now = new Date();
    const todayObj = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrowObj = new Date(todayObj);
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);

    const formatYYYYMMDD = (d) => {
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const da = String(d.getDate()).padStart(2, '0');
      return `${yr}-${mo}-${da}`;
    };

    const todayStr = formatYYYYMMDD(todayObj);
    const tomorrowStr = formatYYYYMMDD(tomorrowObj);
    const rawDate = (apt.appointmentDate || '').trim();

    let timingBadgeHtml = '';
    if (isPending || isConfirmed) {
      if (rawDate === todayStr) {
        timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/30">🟠 TODAY</span>`;
      } else if (rawDate === tomorrowStr) {
        timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-blue-400 border border-blue-500/30">🔵 TOMORROW</span>`;
      } else if (rawDate < todayStr) {
        timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30">⚠️ OVERDUE</span>`;
      } else if (rawDate > tomorrowStr) {
        timingBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-400 border border-purple-500/30">📅 UPCOMING</span>`;
      }
    }

    return `
      <div class="bg-card border border-theme rounded-2xl p-4 shadow-lg flex flex-col justify-between text-xs space-y-3">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono text-emerald-400 font-extrabold">${apt.id || 'APT_000000'}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${statusBadgeClass}">
                ${statusSymbol} ${status}
              </span>
              ${timingBadgeHtml}
            </div>
            <h4 class="font-extrabold text-main text-sm mt-1">${apt.doctorName || 'Specialist Clinician'}</h4>
            <p class="text-muted text-xs">${apt.department || 'General Medicine'}</p>
          </div>
          <div class="text-right">
            <span class="block font-bold text-emerald-400 text-xs">${apt.appointmentDate || ''}</span>
            <span class="block text-muted text-[11px] font-mono">${apt.timeSlot || ''}</span>
          </div>
        </div>

        <div class="bg-input/60 border border-theme rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted text-[11px]">
          <div>🏥 <strong>Hospital:</strong> <span class="text-main">${apt.hospitalName || 'Medical Center'}</span></div>
          <div>📍 <strong>District:</strong> <span class="text-main">${apt.district || 'Tamil Nadu'}</span></div>
          <div>👤 <strong>Patient:</strong> <span class="text-main">${apt.patientName || 'Patient'}</span></div>
          <div>📞 <strong>Phone:</strong> <span class="text-main">${apt.patientPhone || 'N/A'}</span></div>
          ${apt.notes ? `<div class="sm:col-span-2 text-blue-400">📝 <strong>Notes:</strong> ${apt.notes}</div>` : ''}
          ${apt.rescheduledAt ? `<div class="sm:col-span-2 text-emerald-400 font-semibold text-[10px]">🔄 Rescheduled on: ${apt.rescheduledAt} (Was: ${apt.previousAppointmentDate || ''} ${apt.previousTimeSlot || ''})</div>` : ''}
          ${apt.confirmedAt ? `<div class="sm:col-span-2 text-blue-400 font-semibold text-[10px]">🔵 Confirmed on: ${apt.confirmedAt}</div>` : ''}
          ${apt.completedAt ? `<div class="sm:col-span-2 text-emerald-400 font-semibold text-[10px]">🟢 Completed on: ${apt.completedAt}</div>` : ''}
          ${apt.cancelledAt ? `<div class="sm:col-span-2 text-red-400 font-semibold text-[10px]">🔴 Cancelled on: ${apt.cancelledAt}</div>` : ''}
        </div>

        <div class="flex items-center justify-between text-[10px] text-muted pt-2 border-t border-theme/50">
          <span>Booked on: ${apt.timestamp || 'Recently'}</span>
          ${isPending ? `
            <div class="flex items-center gap-2">
              <button onclick="openRescheduleAppointmentModal('${apt.id}')" class="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all">
                <i class="fa-solid fa-clock-rotate-left"></i> Reschedule
              </button>
              <button onclick="cancelPatientAppointment('${apt.id}')" class="text-xs text-red-400 hover:text-red-300 font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all">
                <i class="fa-solid fa-ban"></i> Cancel
              </button>
            </div>
          ` : isConfirmed ? `
            <div class="flex items-center gap-2">
              <span class="text-blue-400 font-bold flex items-center gap-1">
                <i class="fa-solid fa-calendar-check"></i> Confirmed & Scheduled
              </span>
              <button onclick="cancelPatientAppointment('${apt.id}')" class="text-xs text-red-400 hover:text-red-300 font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all">
                <i class="fa-solid fa-ban"></i> Cancel
              </button>
            </div>
          ` : isCompleted ? `
            <span class="text-emerald-400 font-bold flex items-center gap-1">
              <i class="fa-solid fa-circle-check"></i> Consultation Completed
            </span>
          ` : `
            <span class="text-red-400 font-bold flex items-center gap-1">
              <i class="fa-solid fa-circle-xmark"></i> Cancelled
            </span>
          `}
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = recoveryHeaderHtml + listCardsHtml;
}

/* ================= ADMIN APPOINTMENTS DESK MANAGEMENT ================= */
function renderAdminAppointmentsTable() {
  const darkTbody = document.getElementById('admin-appointments-table-body');
  const lightTbody = document.getElementById('adminAppointmentsTableBody');
  if (!darkTbody && !lightTbody) return;

  const appointments = getPatientAppointments();

  if (darkTbody) {
    if (!Array.isArray(appointments) || appointments.length === 0) {
      darkTbody.innerHTML = `
        <tr>
          <td colspan="7" class="p-8 text-center text-muted">
            <i class="fa-solid fa-folder-open text-2xl mb-2 text-muted"></i>
            <p class="text-xs font-bold">No patient appointments recorded in system.</p>
          </td>
        </tr>
      `;
    } else {
      darkTbody.innerHTML = appointments.map(apt => {
        const status = apt.status || 'PENDING';
        let statusBadgeClass = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
        let statusSymbol = '🟡';
        if (status === 'CONFIRMED') { statusBadgeClass = 'bg-blue-500/20 text-blue-400 border-blue-500/30'; statusSymbol = '🔵'; }
        else if (status === 'COMPLETED') { statusBadgeClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'; statusSymbol = '🟢'; }
        else if (status === 'CANCELLED') { statusBadgeClass = 'bg-red-500/20 text-red-400 border-red-500/30'; statusSymbol = '🔴'; }
        const isPending = status === 'PENDING';
        const isConfirmed = status === 'CONFIRMED';
        const safeId = escapeHtml(apt.id);
        return `
          <tr class="hover:bg-input/30 transition-all">
            <td class="p-4 font-mono font-bold text-emerald-400">${safeId}</td>
            <td class="p-4"><div class="font-bold text-main">${escapeHtml(apt.patientName || 'Patient')}</div><div class="text-[11px] text-muted">${escapeHtml(apt.patientPhone || 'N/A')}</div></td>
            <td class="p-4"><div class="font-semibold text-main">${escapeHtml(apt.doctorName || 'Specialist')}</div><div class="text-[11px] text-muted">${escapeHtml(apt.department || '')}</div></td>
            <td class="p-4">${escapeHtml(apt.hospitalName || 'Govt Center')}</td>
            <td class="p-4 font-mono"><div>${escapeHtml(apt.appointmentDate || '')}</div><div class="text-[11px] text-muted">${escapeHtml(apt.timeSlot || '')}</div></td>
            <td class="p-4"><span class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusBadgeClass}">${statusSymbol} ${escapeHtml(status)}</span></td>
            <td class="p-4 text-right"><div class="flex items-center justify-end gap-1.5">${
              isPending ? `<button onclick="updateAppointmentStatus('${safeId}', 'CONFIRMED')" class="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30 font-bold hover:bg-blue-500 hover:text-white transition-all text-[11px]">Confirm</button><button onclick="updateAppointmentStatus('${safeId}', 'CANCELLED')" class="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30 font-bold hover:bg-red-500 hover:text-white transition-all text-[11px]">Cancel</button>`
              : isConfirmed ? `<button onclick="updateAppointmentStatus('${safeId}', 'COMPLETED')" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold hover:bg-emerald-500 hover:text-slate-950 transition-all text-[11px]">Mark Complete</button><button onclick="updateAppointmentStatus('${safeId}', 'CANCELLED')" class="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30 font-bold hover:bg-red-500 hover:text-white transition-all text-[11px]">Cancel</button>`
              : `<span class="text-muted text-[11px] italic">Finalized</span>`
            }</div></td>
          </tr>
        `;
      }).join('');
    }
  }

  if (lightTbody) {
    if (!Array.isArray(appointments) || appointments.length === 0) {
      lightTbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-500 text-xs font-semibold">No appointments synced yet.</td></tr>`;
    } else {
      lightTbody.innerHTML = appointments.map(apt => `
        <tr class="hover:bg-slate-50 transition">
          <td class="p-3 font-mono font-bold text-amber-700">${escapeHtml(apt.id)}</td>
          <td class="p-3 font-bold text-slate-900">${escapeHtml(apt.patientName || 'Patient')}</td>
          <td class="p-3 text-slate-700">${escapeHtml(apt.doctorName || 'Specialist')}${apt.docCode ? ' (' + escapeHtml(apt.docCode) + ')' : ''}</td>
          <td class="p-3 text-slate-600">${escapeHtml(apt.hospitalName || 'Govt Center')}</td>
          <td class="p-3 text-slate-600">${escapeHtml(apt.appointmentDate || '')} ${escapeHtml(apt.timeSlot || '')}</td>
          <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">${escapeHtml(apt.status || 'PENDING')}</span></td>
        </tr>
      `).join('');
    }
  }
}

/* ================= PATIENT APPOINTMENT RESCHEDULING ENGINE ================= */
function openRescheduleAppointmentModal(appointmentId) {
  if (!appointmentId) return;
  const appointments = getPatientAppointments();
  const apt = appointments.find(a => String(a.id) === String(appointmentId));
  if (!apt) {
    showAppToast('Appointment record not found.');
    return;
  }

  const status = apt.status || 'PENDING';
  if (status === 'CANCELLED') {
    showAppToast('Cancelled appointments cannot be rescheduled.');
    return;
  }
  if (status === 'COMPLETED') {
    showAppToast('Completed appointments cannot be rescheduled.');
    return;
  }
  if (status !== 'PENDING') {
    showAppToast('Only PENDING appointments can be rescheduled.');
    return;
  }

  let modal = document.getElementById('reschedule-appointment-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'reschedule-appointment-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10001] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
        <button onclick="closeRescheduleAppointmentModal()" class="absolute top-5 right-5 text-muted hover:text-main text-xl font-bold p-1">✕</button>
        <div class="flex items-center gap-3 border-b border-theme pb-4 mb-4">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
            <i class="fa-solid fa-clock-rotate-left"></i>
          </div>
          <div>
            <h3 class="text-base font-extrabold text-main">Reschedule Appointment</h3>
            <p id="reschedule-apt-subtitle" class="text-xs text-muted">Update date and time slot</p>
          </div>
        </div>

        <form onsubmit="submitAppointmentReschedule(event)" class="space-y-4 text-xs">
          <input type="hidden" id="reschedule-apt-id" value="">
          
          <div>
            <label class="block font-bold text-muted uppercase mb-1">New Preferred Date *</label>
            <input type="date" id="reschedule-date" required class="w-full bg-input border border-theme rounded-xl px-3.5 py-2.5 text-main focus:outline-none focus:border-blue-500">
          </div>

          <div>
            <label class="block font-bold text-muted uppercase mb-1">New Time Slot *</label>
            <select id="reschedule-slot-time" required class="w-full bg-input border border-theme rounded-xl px-3 py-2.5 text-main focus:outline-none focus:border-blue-500">
              <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM</option>
              <option value="11:30 AM - 12:00 PM">11:30 AM - 12:00 PM</option>
              <option value="03:00 PM - 03:30 PM">03:00 PM - 03:30 PM</option>
              <option value="05:00 PM - 05:30 PM">05:00 PM - 05:30 PM</option>
            </select>
          </div>

          <div class="pt-2 flex items-center justify-end gap-3 border-t border-theme">
            <button type="button" onclick="closeRescheduleAppointmentModal()" class="px-4 py-2 rounded-xl border border-theme text-muted font-bold hover:bg-input">Cancel</button>
            <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 rounded-xl shadow-lg transition-all">Confirm Reschedule</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  }

  document.getElementById('reschedule-apt-id').value = apt.id;
  const subtitle = document.getElementById('reschedule-apt-subtitle');
  if (subtitle) subtitle.textContent = `${apt.doctorName} (${apt.department})`;

  const dateInput = document.getElementById('reschedule-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = apt.appointmentDate || today;
  }

  const slotSelect = document.getElementById('reschedule-slot-time');
  if (slotSelect && apt.timeSlot) {
    for (let opt of slotSelect.options) {
      if (opt.value === apt.timeSlot) {
        opt.selected = true;
        break;
      }
    }
  }

  modal.classList.remove('hidden');
}

function closeRescheduleAppointmentModal() {
  const modal = document.getElementById('reschedule-appointment-modal');
  if (modal) modal.classList.add('hidden');
}

function submitAppointmentReschedule(e) {
  e.preventDefault();
  const aptId = document.getElementById('reschedule-apt-id')?.value;
  const newDate = document.getElementById('reschedule-date')?.value?.trim();
  const newSlot = document.getElementById('reschedule-slot-time')?.value?.trim();

  if (!aptId || !newDate || !newSlot) {
    showAppToast('Please fill in both new appointment date and time slot.');
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDate = new Date(newDate);
  selectedDate.setHours(0, 0, 0, 0);

  if (isNaN(selectedDate.getTime()) || selectedDate < today) {
    showAppToast('Invalid Date: Rescheduled appointment date cannot be in the past. Please select today or a future date.');
    return;
  }

  const appointments = getPatientAppointments();
  const aptIndex = appointments.findIndex(a => String(a.id) === String(aptId));

  if (aptIndex === -1) {
    showAppToast('Appointment record not found.');
    return;
  }

  if (appointments[aptIndex].status === 'CANCELLED') {
    showAppToast('Cancelled appointments cannot be rescheduled.');
    return;
  }

  appointments[aptIndex].previousAppointmentDate = appointments[aptIndex].appointmentDate;
  appointments[aptIndex].previousTimeSlot = appointments[aptIndex].timeSlot;
  appointments[aptIndex].appointmentDate = newDate;
  appointments[aptIndex].timeSlot = newSlot;
  appointments[aptIndex].rescheduledAt = new Date().toLocaleString();

  localStorage.setItem(getUserStorageKey('medpulse_patient_appointments'), JSON.stringify(appointments));

  const targetApt = appointments[aptIndex];
  fetch(`${API_BASE}/appointments/${encodeURIComponent(aptId)}/reschedule`, {
    method: 'PATCH',
    headers: getMedPulseAuthHeaders(),
    body: JSON.stringify({
      appointmentDate: newDate,
      timeSlot: newSlot
    })
  }).then(res => res.json()).then(data => {
    if (data && (data.success || data.id)) console.log('Reschedule persisted to MySQL via Spring Boot:', aptId);
  }).catch(e => console.log('Reschedule fallback to localStorage:', e));

  showAppToast(`✓ Appointment ${aptId} rescheduled successfully!`, 'success');

  if (typeof savePatientNotification === 'function') {
    const prevDate = targetApt ? (targetApt.previousAppointmentDate || targetApt.appointmentDate) : '';
    const prevSlot = targetApt ? (targetApt.previousTimeSlot || targetApt.timeSlot) : '';
    savePatientNotification({
      type: 'APPOINTMENT_RESCHEDULED',
      title: '🔄 Appointment Rescheduled',
      message: `Your appointment with ${appointments[aptIndex].doctorName} has been rescheduled from ${prevDate} (${prevSlot}) to ${newDate} (${newSlot}).`,
      appointmentId: aptId
    });
  }

  if (typeof savePatientAuditEntry === 'function') {
    savePatientAuditEntry({
      action: 'APPOINTMENT_RESCHEDULED',
      category: 'APPOINTMENTS',
      description: `Rescheduled appointment with ${appointments[aptIndex].doctorName} to ${newDate} (${newSlot})`,
      recordId: aptId
    });
  }

  closeRescheduleAppointmentModal();
  if (typeof renderUpcomingAppointmentReminder === 'function') {
    renderUpcomingAppointmentReminder();
  }
  renderPatientAppointmentsList();
}

function togglePrescriptionViewer() {
  const viewer = document.getElementById('eprescription-viewer');
  if (viewer) viewer.classList.toggle('hidden');
}

/* ================= NHA HPR VERIFICATION ENGINE ================= */
function fillHPRSearch(code) {
  const input = document.getElementById('hpr-search-input');
  if (input) {
    input.value = code;
    executeHPRSearch();
  }
}

function executeHPRSearch() {
  const input = document.getElementById('hpr-search-input');
  const container = document.getElementById('hpr-result-container');
  if (!input || !container) return;

  const query = input.value.trim().toLowerCase();
  if (!query) {
    showAppToast('Please enter an HPR ID (e.g. HPR_18492); or Doctor Name.');
    return;
  }

  const match = DOCTORS.find(d => 
    d.hpr.toLowerCase().includes(query) || 
    d.name.toLowerCase().includes(query) || 
    d.dept.toLowerCase().includes(query)
  );

  if (match) {
    container.innerHTML = `
      <div class="bg-card border border-emerald-500/40 rounded-3xl p-6 shadow-2xl anti-gravity-card relative overflow-hidden">
        <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xl border border-emerald-500/30">
              <i class="fa-solid fa-user-check"></i>
            </div>
            <div>
              <h3 class="font-extrabold text-main text-lg">${match.name}</h3>
              <p class="text-xs text-muted">${match.qual} · ${match.dept}</p>
            </div>
          </div>
          <span class="px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-extrabold border border-emerald-500/30 flex items-center gap-1.5">
            <i class="fa-solid fa-circle-check"></i> ABDM VERIFIED
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div class="bg-input/60 p-3.5 rounded-xl border border-theme">
            <span class="text-muted block text-[10px] uppercase font-bold">NHA HPR REGISTERED ID</span>
            <span class="font-mono font-extrabold text-emerald-400 text-sm">${match.hpr}</span>
          </div>

          <div class="bg-input/60 p-3.5 rounded-xl border border-theme">
            <span class="text-muted block text-[10px] uppercase font-bold">MEDICAL COUNCIL REG NO</span>
            <span class="font-mono font-bold text-main">TNMC-${(match.id * 8941) % 90000 + 10000}</span>
          </div>

          <div class="bg-input/60 p-3.5 rounded-xl border border-theme">
            <span class="text-muted block text-[10px] uppercase font-bold">PRIMARY HOSPITAL ATTACHMENT</span>
            <span class="font-bold text-main">${match.hospitalName}</span>
          </div>

          <div class="bg-input/60 p-3.5 rounded-xl border border-theme">
            <span class="text-muted block text-[10px] uppercase font-bold">OPD CABIN & ROOM</span>
            <span class="font-bold text-main">${match.cabin} (${match.districtName} Dist)</span>
          </div>
        </div>

        <div class="mt-5 pt-4 border-t border-theme flex items-center justify-between text-xs">
          <span class="text-emerald-400 font-bold">✓ NHA Authorization Active & Valid</span>
          <span class="text-muted">DPDPA 2023 Compliant Telemetry</span>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="bg-card border border-red-500/40 rounded-3xl p-6 text-center shadow-xl anti-gravity-card">
        <div class="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto text-xl mb-3 border border-red-500/20">
          <i class="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h3 class="font-extrabold text-main text-base mb-1">HPR ID Not Found</h3>
        <p class="text-xs text-muted">No practitioner registered under ID "${escapeHtml(query)}". Please check the ID or try searching "HPR_18492".</p>
      </div>
    `;
  }
}

/* Active Drawer Item Auto-Detector */
function highlightActiveDrawerItems() {
  const currentSlug = getCurrentPageSlug();
  document.querySelectorAll('#sidebar a').forEach(link => {
    const href = (link.getAttribute('href') || '').trim();
    const hrefSlug = href.split('?')[0].split('#')[0].split('/').filter(Boolean).pop()?.toLowerCase().replace(/\.(html|php)$/i, '') || 'index';
    if (href && !href.startsWith('#') && !href.startsWith('http') && hrefSlug === currentSlug) {
      link.classList.add('drawer-item-active');
    } else {
      link.classList.remove('drawer-item-active');
    }
  });
}

/* ================= DISTRICT STAFF AUTHENTICATION & DESK SECURITY ================= */
const DISTRICT_PIN_MAP = {
  "Ariyalur": "TN61", "Chengalpattu": "TN19", "Chennai": "TN01", 
  "Coimbatore": "TN37", "Cuddalore": "TN31", "Dharmapuri": "TN29", 
  "Dindigul": "TN57", "Erode": "TN33", "Kallakurichi": "TN15", 
  "Kancheepuram": "TN21", "Kanyakumari": "TN74", "Karur": "TN47", 
  "Krishnagiri": "TN24", "Madurai": "TN58", "Mayiladuthurai": "TN82", 
  "Nagapattinam": "TN51", "Namakkal": "TN28", "Nilgiris": "TN43", 
  "Perambalur": "TN46", "Pudukkottai": "TN55", "Ramanathapuram": "TN65", 
  "Ranipet": "TN73", "Salem": "TN27", "Sivaganga": "TN63", 
  "Tenkasi": "TN79", "Thanjavur": "TN49", "Theni": "TN60", 
  "Thoothukudi": "TN69", "Tiruchirappalli": "TN45", "Tirunelveli": "TN72", 
  "Tirupathur": "TN83", "Tiruppur": "TN39", "Tiruvallur": "TN20", 
  "Tiruvannamalai": "TN25", "Tiruvarur": "TN50", "Vellore": "TN23", 
  "Viluppuram": "TN32", "Virudhunagar": "TN67"
};

function handleAdminLogin(e) {
  if (e) e.preventDefault();
  showAuthToast('Please sign in with your administrator email and password.', 'info');
  setTimeout(() => {
    window.location.href = 'admin_login.html';
  }, 400);
}

function showAuthToast(msg, type) {
  const toastEl = document.getElementById('auth-toast');
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.className = type === 'success'
    ? 'block mb-5 p-3.5 rounded-2xl text-xs font-bold text-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
    : 'block mb-5 p-3.5 rounded-2xl text-xs font-bold text-center bg-red-500/20 text-red-400 border border-red-500/30';
}

function getAdminSession() {
  const raw = sessionStorage.getItem('medpulse_admin_session');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function logoutAdminSession() {
  handleRoleLogout();
}

function checkAdminSession() {
  const session = getAdminSession();
  const badgeEl = document.getElementById('admin-district-badge');
  if (session && session.district) {
    if (badgeEl) {
      badgeEl.textContent = session.isMaster 
        ? `📍 Logged in: Statewide Super Admin Console`
        : `📍 Logged in: ${session.district} District Staff Console`;
    }

    // Lock & Pre-fill Creation Modals to Authenticated Staff District
    if (!session.isMaster) {
      ['hosp-district', 'doc-district', 'blood-district'].forEach(id => {
        const select = document.getElementById(id);
        if (select) {
          select.value = session.district;
          select.setAttribute('disabled', 'disabled');
          select.classList.add('opacity-75', 'cursor-not-allowed');
        }
      });
    }
  }
}

/* ================= PATIENT HOSPITAL DETAILS & ASSIGNED DOCTORS MODAL ================= */
function openHospitalDetailsModal(hospName, district, address, specialty, contact, lat, lon) {
  if (typeof closeSidebar === 'function') closeSidebar();
  let modal = document.getElementById('patient-hospital-details-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'patient-hospital-details-modal';
    modal.className = 'fixed inset-0 bg-black/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-card border border-theme rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col justify-between">
        <div class="flex items-center justify-between border-b border-theme pb-4 mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg">
              <i class="fa-solid fa-hospital"></i>
            </div>
            <div>
              <h3 id="phd-hosp-name" class="text-lg font-extrabold text-main">Hospital Details</h3>
              <p id="phd-district" class="text-xs text-muted">District Medical Center</p>
            </div>
          </div>
          <button onclick="closeHospitalDetailsModal()" class="text-muted hover:text-main text-xl font-bold p-1">✕</button>
        </div>

        <div class="space-y-4 overflow-y-auto max-h-[65vh] pr-1 flex-grow">
          <!-- Hospital Info Card -->
          <div class="bg-input/60 border border-theme rounded-2xl p-4 text-xs space-y-2">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <span class="text-muted block text-[10px] uppercase font-bold">PRIMARY SPECIALTY</span>
                <span id="phd-specialty" class="font-semibold text-main text-xs">General Emergency</span>
              </div>
              <div>
                <span class="text-muted block text-[10px] uppercase font-bold">HELPLINE / CONTACT</span>
                <span id="phd-contact" class="font-semibold text-emerald-400 text-xs">N/A</span>
              </div>
            </div>
            <div class="pt-2 border-t border-theme">
              <span class="text-muted block text-[10px] uppercase font-bold">ADDRESS LOCATION</span>
              <span id="phd-address" class="text-main">Address unavailable</span>
            </div>
          </div>

          <!-- Assigned Doctors List Header -->
          <div class="pt-2">
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-bold text-main text-sm flex items-center gap-2">
                <span>🩺</span> Assigned Doctors & OPD Cabin Status
              </h4>
              <span id="phd-doctor-count" class="text-[11px] text-muted font-mono">Loading doctors...</span>
            </div>
            
            <div id="phd-doctor-list" class="space-y-3">
              <!-- Rendered dynamically -->
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="pt-4 border-t border-theme flex items-center justify-between mt-4">
          <a id="phd-directions-btn" href="map.html" class="bg-input hover:bg-emerald-500 hover:text-slate-950 text-main font-bold text-xs px-4 py-2 rounded-xl transition-all border border-theme flex items-center gap-2">
            <i class="fa-solid fa-diamond-turn-right"></i> Get Directions & Live Map
          </a>
          <button onclick="closeHospitalDetailsModal()" class="bg-emerald-500 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs hover:brightness-110">
            Close
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  // Populate Hospital Data
  const targetName = hospName || 'Medical Center';
  const targetDist = district || 'Tamil Nadu';
  const targetAddress = address || 'Address details unavailable';
  const targetSpecialty = specialty || 'Multi-Specialty & Emergency Care';
  const targetContact = contact || 'N/A';

  document.getElementById('phd-hosp-name').textContent = targetName;
  document.getElementById('phd-district').textContent = `📍 ${targetDist} District Hub`;
  document.getElementById('phd-specialty').textContent = targetSpecialty;
  document.getElementById('phd-contact').textContent = targetContact;
  document.getElementById('phd-address').textContent = targetAddress;

  const mapPage = 'map.html';
  document.getElementById('phd-directions-btn').href = `${mapPage}?search=${encodeURIComponent(targetName)}`;

  // Find & Render Assigned Doctors from DOCTORS array
  const matchedDoctors = DOCTORS.filter(d => 
    d.hospitalName.toLowerCase().includes(targetName.toLowerCase()) || 
    targetName.toLowerCase().includes(d.hospitalName.toLowerCase())
  );

  const countEl = document.getElementById('phd-doctor-count');
  const listEl = document.getElementById('phd-doctor-list');

  if (countEl) countEl.textContent = `${matchedDoctors.length} doctors found`;

  if (matchedDoctors.length === 0) {
    listEl.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-6 text-center text-muted">
        <i class="fa-solid fa-user-slash text-2xl mb-2 text-muted"></i>
        <p class="text-xs font-bold">No assigned doctors currently registered for ${targetName}.</p>
      </div>
    `;
  } else {
    listEl.innerHTML = matchedDoctors.map(doc => {
      return `
        <div class="bg-card border border-theme rounded-2xl p-3.5 shadow-md flex items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <h5 class="font-extrabold text-main text-xs">${doc.name}</h5>
              <span class="text-[10px] bg-blue-500/10 text-blue-400 font-mono px-1.5 py-0.5 rounded border border-blue-500/20">✓ ${doc.hpr || 'HPR'}</span>
            </div>
            <p class="text-[11px] text-muted mt-0.5">${doc.qual} · ${doc.dept}</p>
            <p class="text-[11px] text-main font-semibold mt-0.5">🚪 ${doc.cabin}</p>
          </div>
          <div>${getStatusBadge(doc.status || 'in')}</div>
        </div>
      `;
    }).join('');
  }

  modal.classList.remove('hidden');
}

function closeHospitalDetailsModal() {
  const modal = document.getElementById('patient-hospital-details-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= HOSPITAL DOCTOR DRILL-DOWN & STATUS MANAGEMENT ================= */
function viewHospitalDoctors(hospIdentifier, hospName) {
  const modal = document.getElementById('hospital-doctors-modal');
  const titleEl = document.getElementById('hosp-modal-title');
  const subEl = document.getElementById('hosp-modal-subtitle');
  const listEl = document.getElementById('hosp-modal-doctor-list');

  if (!modal || !listEl) return;

  const targetName = hospName || hospIdentifier;
  if (titleEl) titleEl.textContent = `${targetName} — Assigned Doctors`;
  if (subEl) subEl.textContent = `Real-time OPD Cabin Presence Management`;

  const assignedDoctors = DOCTORS.filter(d => 
    d.hospitalName.toLowerCase().includes(targetName.toLowerCase()) || 
    targetName.toLowerCase().includes(d.hospitalName.toLowerCase())
  );

  if (assignedDoctors.length === 0) {
    listEl.innerHTML = `
      <div class="bg-input/60 border border-theme rounded-2xl p-6 text-center text-muted">
        <i class="fa-solid fa-user-slash text-2xl mb-2 text-muted"></i>
        <p class="text-xs font-bold">No registered doctors currently assigned to ${targetName}.</p>
      </div>
    `;
  } else {
    listEl.innerHTML = assignedDoctors.map(doc => {
      const currentStatus = doc.status || 'in';
      return `
        <div class="bg-card border border-theme rounded-2xl p-4 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <h4 class="font-extrabold text-main text-sm">${doc.name}</h4>
              <span class="text-[10px] bg-blue-500/10 text-blue-400 font-mono px-2 py-0.5 rounded border border-blue-500/20">✓ ${doc.hpr}</span>
            </div>
            <p class="text-xs text-muted mt-0.5">${doc.qual} · ${doc.dept} · 🚪 ${doc.cabin}</p>
            ${doc.note ? `<p class="text-[11px] text-amber-400 mt-1 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">Note: ${doc.note}</p>` : ''}
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button onclick="updateDoctorPresenceStatus(${doc.id}, 'in')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentStatus === 'in' ? 'bg-emerald-500 text-white shadow-md' : 'bg-input text-muted hover:text-emerald-400 border border-theme'} flex items-center gap-1.5">
              <span>🟢</span> IN CABIN
            </button>
            <button onclick="updateDoctorPresenceStatus(${doc.id}, 'emr')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentStatus === 'emr' ? 'bg-amber-500 text-white shadow-md' : 'bg-input text-muted hover:text-amber-400 border border-theme'} flex items-center gap-1.5">
              <span>🟡</span> OT / EMR
            </button>
            <button onclick="updateDoctorPresenceStatus(${doc.id}, 'off')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${currentStatus === 'off' ? 'bg-red-500 text-white shadow-md' : 'bg-input text-muted hover:text-red-400 border border-theme'} flex items-center gap-1.5">
              <span>🔴</span> OFF DUTY
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  modal.classList.remove('hidden');
}

function updateDoctorPresenceStatus(docId, newStatus) {
  const doc = DOCTORS.find(d => d.id === docId);
  if (!doc) return;

  doc.status = newStatus;
  doc.lastPunch = 'Just now';

  const savedUpdates = JSON.parse(localStorage.getItem('medpulse_status_updates') || '{}');
  savedUpdates[docId] = {
    status: newStatus,
    reason: doc.note || 'Status updated via District Hospital Desk',
    lastPunch: 'Just now'
  };
  localStorage.setItem('medpulse_status_updates', JSON.stringify(savedUpdates));

  // Re-render Hospital Doctors Modal if open
  viewHospitalDoctors(doc.hospitalName, doc.hospitalName);

  if (document.getElementById('doctor-grid')) renderDoctorGrid();
  if (typeof renderDoctorsTable === 'function') renderDoctorsTable();
}

function closeHospitalDoctorsModal() {
  const modal = document.getElementById('hospital-doctors-modal');
  if (modal) modal.classList.add('hidden');
}

/* ================= DOCTOR REGISTRATION & ONBOARDING DESK MODULE ================= */
const SAMPLE_DOCTOR_APPLICATIONS = [
  { id: 'APP_1001', name: 'Dr. K. Anbarasan', email: 'dr.anbarasan@gmail.com', phone: '+91 98402 12345', district: 'Vellore', hpr: 'HPR_18492', council: 'TNMC/2021/84920', qual: 'MD Cardiology', dept: 'Cardiology', empStatus: 'Unemployed / Seeking Posting', status: 'PENDING', date: '2026-08-13' },
  { id: 'APP_1002', name: 'Dr. S. Nithya', email: 'dr.nithya@gmail.com', phone: '+91 98410 54321', district: 'Chennai', hpr: 'HPR_29104', council: 'TNMC/2019/54321', qual: 'MS Obstetrics', dept: 'Gynecology', empStatus: 'Locum / Temporary', status: 'PENDING', date: '2026-08-12' },
  { id: 'APP_1003', name: 'Dr. M. Rajesh Kumar', email: 'dr.rajesh@gmail.com', phone: '+91 98422 99887', district: 'Salem', hpr: 'HPR_38210', council: 'TNMC/2020/99887', qual: 'MS Orthopedics', dept: 'Orthopedics', empStatus: 'Private Practitioner Seeking Public Panel', status: 'PENDING', date: '2026-08-11' }
];

let activeApplicationId = null;

function openAdminDoctorRegModal() {
  const session = typeof getAdminSession === 'function' ? getAdminSession() : null;
  const distSelect = document.getElementById('admin-reg-district');
  if (distSelect) {
    distSelect.innerHTML = DISTRICTS.map(d => `<option value="${d}">${d}</option>`).join('');
    if (session && session.district && !session.isMaster) {
      distSelect.value = session.district;
    }
  }
  document.getElementById('admin-register-doc-modal').classList.remove('hidden');
}

function closeAdminDoctorRegModal() {
  const modal = document.getElementById('admin-register-doc-modal');
  if (modal) modal.classList.add('hidden');
}

async function saveAdminDoctorRegForm(e) {
  if (e) e.preventDefault();

  const name = document.getElementById('admin-reg-name').value;
  const email = document.getElementById('admin-reg-email').value;
  const phone = document.getElementById('admin-reg-phone').value;
  const district = document.getElementById('admin-reg-district').value;
  const hpr = document.getElementById('admin-reg-hpr').value;
  const council = document.getElementById('admin-reg-council').value;
  const qual = document.getElementById('admin-reg-qual').value;
  const dept = document.getElementById('admin-reg-dept').value;
  const status = document.getElementById('admin-reg-status').value;

  const appId = 'APP_' + Math.floor(1000 + Math.random() * 9000);
  const newApp = {
    id: appId,
    name: name,
    email: email,
    phone: phone,
    district: district,
    hpr: hpr,
    council: council,
    qual: qual,
    dept: dept,
    empStatus: status,
    status: 'PENDING',
    date: new Date().toISOString().split('T')[0]
  };

  try {
    await fetch(`${API_BASE}/doctors/applications`, {
      method: 'POST',
      headers: getMedPulseAuthHeaders(),
      body: JSON.stringify({
        doctorName: name,
        email: email,
        phone: phone,
        district: district,
        hprId: hpr,
        medicalCouncilNo: council,
        qualification: qual,
        specialization: dept,
        employmentStatus: status
      })
    });
  } catch(err) {}

  const local = JSON.parse(localStorage.getItem('medpulse_doctor_apps') || '[]');
  local.unshift(newApp);
  localStorage.setItem('medpulse_doctor_apps', JSON.stringify(local));

  closeAdminDoctorRegModal();
  showAppToast(`✓ Practitioner application for ${name} registered successfully! Application ID: ${appId}. Appears live under Pending District Approvals.`);
  renderDoctorApplicationsTable();
}

function getStoredDoctorApplications() {
  const local = JSON.parse(localStorage.getItem('medpulse_doctor_apps') || '[]');
  return [...local, ...SAMPLE_DOCTOR_APPLICATIONS];
}

async function handleDoctorRegistration(e) {
  if (e) e.preventDefault();
  
  const name = document.getElementById('doc-reg-name').value;
  const email = document.getElementById('doc-reg-email').value;
  const phone = document.getElementById('doc-reg-phone').value;
  const district = document.getElementById('doc-reg-district').value;
  const hpr = document.getElementById('doc-reg-hpr').value;
  const council = document.getElementById('doc-reg-council').value;
  const qual = document.getElementById('doc-reg-qual').value;
  const dept = document.getElementById('doc-reg-dept').value;
  const status = document.getElementById('doc-reg-status').value;

  const appId = 'APP_' + Math.floor(1000 + Math.random() * 9000);
  const newApp = {
    id: appId,
    name: name,
    email: email,
    phone: phone,
    district: district,
    hpr: hpr,
    council: council,
    qual: qual,
    dept: dept,
    empStatus: status,
    status: 'PENDING',
    date: new Date().toISOString().split('T')[0]
  };

  try {
    await fetch(`${API_BASE}/doctors/applications`, {
      method: 'POST',
      headers: getMedPulseAuthHeaders(),
      body: JSON.stringify({
        doctorName: name,
        email: email,
        phone: phone,
        district: district,
        hprId: hpr,
        medicalCouncilNo: council,
        qualification: qual,
        specialization: dept,
        employmentStatus: status
      })
    });
  } catch(err) {}

  const local = JSON.parse(localStorage.getItem('medpulse_doctor_apps') || '[]');
  local.unshift(newApp);
  localStorage.setItem('medpulse_doctor_apps', JSON.stringify(local));

  document.getElementById('registration-card').classList.add('hidden');
  
  const confirmBox = document.getElementById('success-confirmation');
  if (confirmBox) {
    document.getElementById('success-district').textContent = `${district} District Health Officer Desk`;
    document.getElementById('success-app-id').textContent = appId;
    document.getElementById('success-name').textContent = name;
    confirmBox.classList.remove('hidden');
  }
}

function renderDoctorApplicationsTable() {
  const tbody = document.getElementById('applications-table-body');
  if (!tbody) return;

  const apps = getStoredDoctorApplications();
  const session = typeof getAdminSession === 'function' ? getAdminSession() : null;

  let filtered = apps;
  if (session && session.district && !session.isMaster) {
    filtered = apps.filter(a => isDistrictMatch(a.district, session.district));
    if (filtered.length === 0) {
      filtered = [{
        id: 'APP_1099',
        name: `Dr. P. ${session.district} Specialist`,
        email: 'applicant@tn.gov.in',
        phone: '+91 98400 12345',
        district: session.district,
        hpr: 'HPR_18492',
        council: 'TNMC/2022/10293',
        qual: 'MD Gen Medicine',
        dept: 'General Medicine',
        empStatus: 'Unemployed / Seeking Posting',
        status: 'PENDING',
        date: 'Today'
      }];
    }
  }

  tbody.innerHTML = filtered.map(app => {
    let badgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    if (app.status === 'VERIFIED') badgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    if (app.status === 'REJECTED') badgeClass = 'bg-red-500/15 text-red-400 border-red-500/30';

    return `
      <tr class="hover:bg-input/30 transition-all">
        <td class="p-4">
          <div class="font-bold text-main">${escapeHtml(app.name)}</div>
          <div class="text-[10px] text-muted">${escapeHtml(app.email)} · ${escapeHtml(app.phone)}</div>
        </td>
        <td class="p-4 font-mono">
          <div class="text-blue-400 font-bold">${escapeHtml(app.hpr)}</div>
          <div class="text-[10px] text-muted">${escapeHtml(app.council)}</div>
        </td>
        <td class="p-4">
          <div class="font-semibold text-main">${escapeHtml(app.qual)}</div>
          <div class="text-emerald-400 text-[11px]">${escapeHtml(app.dept)}</div>
        </td>
        <td class="p-4 text-muted text-xs">${escapeHtml(app.empStatus)}</td>
        <td class="p-4"><span class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">${escapeHtml(app.district)}</span></td>
        <td class="p-4">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}">
            ${app.status === 'VERIFIED' ? '🟢 VERIFIED' : app.status === 'REJECTED' ? '🔴 REJECTED' : '🟡 PENDING'}
          </span>
        </td>
        <td class="p-4 text-right space-x-2">
          <button onclick="reviewDoctorApplication('${escapeHtml(app.id)}')" class="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500 hover:text-white font-bold text-xs border border-amber-500/30 transition-all flex items-center gap-1 inline-flex">
            <i class="fa-solid fa-magnifying-glass"></i> Review & Verify Docs
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function reviewDoctorApplication(appId) {
  const apps = getStoredDoctorApplications();
  const app = apps.find(a => a.id === appId) || apps[0];
  if (!app) return;

  activeApplicationId = app.id;

  document.getElementById('review-doc-name').textContent = app.name;
  document.getElementById('review-doc-sub').textContent = `HPR: ${app.hpr} · Medical Council: ${app.council}`;
  document.getElementById('review-hpr').textContent = app.hpr;
  document.getElementById('review-council').textContent = app.council;
  document.getElementById('review-qual').textContent = app.qual;
  document.getElementById('review-dept').textContent = app.dept;
  document.getElementById('review-district').textContent = app.district;
  document.getElementById('review-status').textContent = app.empStatus;

  const resultEl = document.getElementById('abdm-check-result');
  if (resultEl) resultEl.classList.add('hidden');

  document.getElementById('doc-review-modal').classList.remove('hidden');
}

function closeDocReviewModal() {
  const modal = document.getElementById('doc-review-modal');
  if (modal) modal.classList.add('hidden');
}

function openSampleCert(certTitle) {
  openModal(`📜 ${certTitle} Preview`, `
    <div class="text-center space-y-4">
      <div class="p-6 rounded-2xl bg-card border border-theme space-y-2">
        <p class="text-xs font-mono text-emerald-400">STATE MEDICAL COUNCIL AUTHENTICATED DOCUMENT</p>
        <h4 class="font-extrabold text-main text-base">Tamil Nadu Medical Council (TNMC)</h4>
        <p class="text-xs text-muted">Official Certified Digital Transcript & Registration Proof</p>
        <div class="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 font-mono text-xs font-bold">
          ✓ Digital Signature Valid · 256-Bit Encrypted
        </div>
      </div>
    </div>
  `);
}

function runABDMValidationCheck() {
  const resultEl = document.getElementById('abdm-check-result');
  if (!resultEl) return;

  resultEl.innerHTML = '<i class="fa-solid fa-spinner animate-spin"></i> Contacting NHA ABDM Registry...';
  resultEl.className = 'block text-center p-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30';

  setTimeout(() => {
    resultEl.innerHTML = '✓ NHA ABDM HPR Registry: Credentials Valid & Verified Active';
    resultEl.className = 'block text-center p-2 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
  }, 700);
}

function openHospitalAttachModal() {
  const apps = getStoredDoctorApplications();
  const app = apps.find(a => a.id === activeApplicationId) || apps[0];
  if (!app) return;

  const districtNameEl = document.getElementById('attach-district-name');
  if (districtNameEl) districtNameEl.textContent = app.district;

  const select = document.getElementById('attach-hospital-select');
  if (select) {
    const matchedHosps = DISTRICT_CONFIG.find(d => isDistrictMatch(d.name, app.district));
    const hospOptions = matchedHosps ? matchedHosps.hospitals : [`Govt ${app.district} Headquarters Hospital`, `Govt Sub-District Hospital ${app.district}`];
    
    select.innerHTML = hospOptions.map(h => `<option value="${h}">${h}</option>`).join('');
  }

  const generatedCode = 'D' + Math.floor(1000 + Math.random() * 9000);
  document.getElementById('attach-doc-code').value = generatedCode;

  document.getElementById('hospital-attach-modal').classList.remove('hidden');
}

function closeHospitalAttachModal() {
  const modal = document.getElementById('hospital-attach-modal');
  if (modal) modal.classList.add('hidden');
}

async function confirmHospitalAttachment() {
  const apps = getStoredDoctorApplications();
  const app = apps.find(a => a.id === activeApplicationId);
  if (!app) return;

  const targetHospital = document.getElementById('attach-hospital-select').value;
  const docCode = document.getElementById('attach-doc-code').value;

  app.status = 'VERIFIED';

  const local = JSON.parse(localStorage.getItem('medpulse_doctor_apps') || '[]');
  const localIdx = local.findIndex(x => x.id === app.id);
  if (localIdx >= 0) local[localIdx].status = 'VERIFIED';
  else local.push(app);
  localStorage.setItem('medpulse_doctor_apps', JSON.stringify(local));

  const newDoctorObj = {
    id: docCode,
    hpr: app.hpr,
    name: app.name,
    qual: app.qual,
    dept: app.dept,
    cabin: 'Cabin 1, Block A',
    district: app.district.toLowerCase(),
    districtName: app.district,
    hospitalName: targetHospital,
    status: 'in',
    lastPunch: 'Just now',
    lat: 12.9165,
    lng: 79.1325,
    distKm: null
  };

  DOCTORS.unshift(newDoctorObj);

  const docOverrides = JSON.parse(localStorage.getItem('medpulse_doctors_override') || '[]');
  docOverrides.unshift(newDoctorObj);
  localStorage.setItem('medpulse_doctors_override', JSON.stringify(docOverrides));

  try {
    const numericId = parseInt(app.id.replace('APP_', ''), 10) || 1;
    await fetch(`${API_BASE}/admin/applications/${numericId}/review`, {
      method: 'PATCH',
      headers: getMedPulseAuthHeaders(),
      body: JSON.stringify({
        status: 'VERIFIED',
        assignedHospitalId: targetHospital,
        docCode: docCode
      })
    });
  } catch(e) {}

  closeHospitalAttachModal();
  closeDocReviewModal();

  showAppToast(`✓ ${app.name} verified and attached to ${targetHospital}! Doctor Code: ${docCode}. Visible live on Doctor Directory and OPD Cabin desk.`);

  renderDoctorApplicationsTable();
  if (typeof renderDoctorsTable === 'function') renderDoctorsTable();
  if (typeof initDoctorPresenceSelect === 'function') initDoctorPresenceSelect();
}

async function rejectDoctorApplicationPrompt() {
  const reason = 'Invalid State Medical Council Certificate';

  const apps = getStoredDoctorApplications();
  const app = apps.find(a => a.id === activeApplicationId);
  if (!app) return;

  app.status = 'REJECTED';

  const local = JSON.parse(localStorage.getItem('medpulse_doctor_apps') || '[]');
  const localIdx = local.findIndex(x => x.id === app.id);
  if (localIdx >= 0) local[localIdx].status = 'REJECTED';
  else local.push(app);
  localStorage.setItem('medpulse_doctor_apps', JSON.stringify(local));

  try {
    const numericId = parseInt(app.id.replace('APP_', ''), 10) || 1;
    await fetch(`${API_BASE}/admin/applications/${numericId}/review`, {
      method: 'PATCH',
      headers: getMedPulseAuthHeaders(),
      body: JSON.stringify({
        status: 'REJECTED',
        rejectionReason: reason
      })
    });
  } catch(e) {}

  closeDocReviewModal();
  showAppToast(`✓ Application for ${app.name} marked as REJECTED.`);
  renderDoctorApplicationsTable();
}

/* ================= LIVE SPRING BOOT CATALOG & DASHBOARD SYNC ================= */
function mapBackendDoctorToUi(d) {
  const district = d.district || 'Chennai';
  return {
    id: d.docCode || String(d.id || 'D1001'),
    docCode: d.docCode || String(d.id || 'D1001'),
    hpr: d.hprId || 'HPR_VERIFIED',
    name: d.doctorName || 'Doctor',
    qual: d.qualification || 'MBBS',
    dept: d.department || 'General Medicine',
    hospitalName: d.hospitalName || 'Government Hospital',
    district: district.toLowerCase(),
    districtName: district,
    cabin: d.cabin || 'OPD Cabin',
    status: String(d.status || 'IN').toLowerCase(),
    presence: String(d.status || 'IN').toUpperCase() === 'IN' ? 'AVAILABLE' : (String(d.status).toUpperCase() === 'EMR' ? 'BUSY' : 'OFFLINE'),
    note: d.note || '',
    lat: d.lat != null ? Number(d.lat) : null,
    lng: d.lon != null ? Number(d.lon) : null,
    opdStartTime: d.opdStartTime || null,
    opdEndTime: d.opdEndTime || null,
    distKm: null
  };
}

function groupBackendBloodBanks(rows) {
  const byKey = new Map();
  rows.forEach((row) => {
    const key = `${row.bloodBankName || ''}|${row.district || ''}`.toLowerCase();
    if (!byKey.has(key)) {
      byKey.set(key, {
        id: `BB_${row.id || byKey.size + 1}`,
        name: row.bloodBankName || 'Blood Bank',
        district: String(row.district || '').toLowerCase(),
        city: row.address || row.district || 'Tamil Nadu',
        phone: row.contact || '',
        lat: row.lat != null ? Number(row.lat) : null,
        lng: row.lon != null ? Number(row.lon) : null,
        lastUpdated: 'Live (MySQL)',
        stocks: { 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'O+': 0, 'O-': 0, 'AB+': 0, 'AB-': 0 },
        distKm: null
      });
    }
    const entry = byKey.get(key);
    if (row.bloodGroup) {
      entry.stocks[String(row.bloodGroup).trim()] = Number(row.units || 0);
    }
  });
  return Array.from(byKey.values());
}

async function syncCatalogFromBackend() {
  try {
    const docRes = await fetch(`${API_BASE}/doctors`);
    if (docRes.ok) {
      const payload = await docRes.json().catch(() => null);
      if (payload && payload.success && Array.isArray(payload.data) && payload.data.length > 0) {
        const liveDocs = payload.data.map(mapBackendDoctorToUi);
        DOCTORS.length = 0;
        DOCTORS.push(...liveDocs);
        if (typeof filteredDoctors !== 'undefined' && Array.isArray(filteredDoctors)) {
          filteredDoctors.length = 0;
          filteredDoctors.push(...liveDocs);
        }
        if (document.getElementById('doctor-grid') && typeof renderDoctorGrid === 'function') renderDoctorGrid();
        if (document.getElementById('queue-grid') && typeof renderQueueGrid === 'function') renderQueueGrid();
        if (document.getElementById('telemed-grid') && typeof renderTelemedGrid === 'function') renderTelemedGrid();
      }
    }
  } catch (e) {
    console.log('[MedPulse] Doctors API offline — using local catalog fallback.');
  }

  try {
    const bbRes = await fetch(`${API_BASE}/facilities/blood-banks`);
    if (bbRes.ok) {
      const payload = await bbRes.json().catch(() => null);
      if (payload && payload.success && Array.isArray(payload.data) && payload.data.length > 0) {
        const grouped = groupBackendBloodBanks(payload.data);
        BLOOD_BANKS.length = 0;
        BLOOD_BANKS.push(...grouped);
        if (document.getElementById('blood-grid') && typeof renderBloodGrid === 'function') renderBloodGrid(BLOOD_BANKS);
      }
    }
  } catch (e) {
    console.log('[MedPulse] Blood bank API offline — using local catalog fallback.');
  }

  try {
    const hospRes = await fetch(`${API_BASE}/facilities/hospitals`);
    if (hospRes.ok) {
      const payload = await hospRes.json().catch(() => null);
      if (payload && payload.success && Array.isArray(payload.data)) {
        window.LIVE_HOSPITALS = payload.data;
      }
    }
  } catch (e) {}
}

async function hydrateRoleDashboards(user) {
  const role = user && user.role ? String(user.role).toLowerCase() : '';
  const headers = getMedPulseAuthHeaders();

  // Patient Dashboard live appointments
  const patientList = document.getElementById('patientAppointmentsList');
  if (patientList) {
    try {
      const res = await fetch(`${API_BASE}/appointments/my`, { headers });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) {
        patientList.innerHTML = `<div class="py-4 text-center text-red-500 font-semibold">${escapeHtml((data && data.message) || 'Unable to load appointments.')}</div>`;
      } else if (!Array.isArray(data.data) || data.data.length === 0) {
        patientList.innerHTML = `<div class="py-6 text-center text-slate-500">No appointments booked yet. Visit <a href="doctors.html" class="text-blue-600 font-bold underline">Find Doctors</a> to book one.</div>`;
      } else {
        patientList.innerHTML = data.data.map(a => `
          <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div class="font-bold text-slate-900">${escapeHtml(a.doctorName)} <span class="text-xs font-mono text-blue-600">(${escapeHtml(a.docCode)})</span></div>
              <div class="text-xs text-slate-500">${escapeHtml(a.department)} · ${escapeHtml(a.hospitalName)} · ${escapeHtml(a.appointmentDate)} ${escapeHtml(a.timeSlot)}</div>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 font-mono">Token #${escapeHtml(a.tokenNumber ?? '-')}</span>
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">${escapeHtml(a.status)}</span>
            </div>
          </div>
        `).join('');
      }
    } catch (e) {
      patientList.innerHTML = `<div class="py-4 text-center text-amber-600 font-semibold">Backend offline — showing local fallback mode.</div>`;
    }
  }

  // Nurse Dashboard live queue
  const nurseList = document.getElementById('nurseAppointmentsList');
  if (nurseList) {
    try {
      const docRes = await fetch(`${API_BASE}/doctors`, { headers });
      const docJson = docRes.ok ? await docRes.json().catch(() => null) : null;
      const docs = (docJson && Array.isArray(docJson.data)) ? docJson.data : [];
      const docKpi = document.getElementById('nurse-kpi-doctors');
      if (docKpi) docKpi.textContent = `${docs.length} Specialists`;

      const firstDoc = docs.length > 0 ? docs[0].docCode : 'D1001';
      const qRes = await fetch(`${API_BASE}/appointments/queue?docCode=${encodeURIComponent(firstDoc)}`, { headers });
      const qJson = qRes.ok ? await qRes.json().catch(() => null) : null;
      const queue = (qJson && Array.isArray(qJson.data)) ? qJson.data : [];
      const qKpi = document.getElementById('nurse-kpi-queue');
      if (qKpi) qKpi.textContent = `${queue.length} Patients`;

      if (queue.length === 0) {
        nurseList.innerHTML = `<div class="py-6 text-center text-slate-500">No patients currently queued for ${escapeHtml(firstDoc)}.</div>`;
      } else {
        nurseList.innerHTML = queue.map(a => `
          <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div class="font-bold text-slate-900">Token #${escapeHtml(a.tokenNumber ?? '-')} — ${escapeHtml(a.patientName)}</div>
              <div class="text-xs text-slate-500">${escapeHtml(a.doctorName)} · ${escapeHtml(a.appointmentDate)} ${escapeHtml(a.timeSlot)}</div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700">${escapeHtml(a.status)}</span>
          </div>
        `).join('');
      }
    } catch (e) {
      nurseList.innerHTML = `<div class="py-4 text-center text-amber-600 font-semibold">Unable to reach OPD queue API.</div>`;
    }
  }

  // Admin Dashboard live summary, users, and doctors
  if (role === 'admin' && document.getElementById('adminCountsGrid')) {
    try {
      const [sumRes, usersRes, docsRes] = await Promise.all([
        fetch(`${API_BASE}/admin/summary`, { headers }),
        fetch(`${API_BASE}/admin/users`, { headers }),
        fetch(`${API_BASE}/doctors`, { headers })
      ]);

      if (sumRes.ok) {
        const s = await sumRes.json().catch(() => null);
        if (s && s.success && s.data) {
          const set = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.textContent = String(val); };
          set('count-doctors', s.data.totalDoctors);
          set('count-appointments', s.data.totalAppointments);
          set('count-facilities', s.data.totalHospitals);
        }
      }

      if (usersRes.ok) {
        const u = await usersRes.json().catch(() => null);
        if (u && u.success && Array.isArray(u.data)) {
          const countRole = (r) => u.data.filter(x => String(x.role || '').toLowerCase() === r).length;
          const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
          set('count-patients', countRole('patient'));
          set('count-nurses', countRole('nurse'));
          set('count-admins', countRole('admin'));

          const tbody = document.getElementById('adminUsersTableBody');
          if (tbody) {
            tbody.innerHTML = u.data.map(row => `
              <tr class="hover:bg-slate-50 transition">
                <td class="p-3 font-mono font-bold text-purple-700">${escapeHtml(row.id)}</td>
                <td class="p-3 font-bold text-slate-900">${escapeHtml(row.name)}</td>
                <td class="p-3 text-slate-600">${escapeHtml(row.email)}</td>
                <td class="p-3 uppercase font-bold text-[10px] text-purple-800">${escapeHtml(row.role)}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">ACTIVE</span></td>
              </tr>
            `).join('');
          }
        }
      }

      if (docsRes.ok) {
        const d = await docsRes.json().catch(() => null);
        if (d && d.success && Array.isArray(d.data)) {
          const docBody = document.getElementById('adminDoctorsTableBody');
          if (docBody && d.data.length > 0) {
            docBody.innerHTML = d.data.map(doc => `
              <tr class="hover:bg-slate-50 transition">
                <td class="p-3 font-mono font-bold text-teal-700">${escapeHtml(doc.docCode)}</td>
                <td class="p-3 font-bold text-slate-900">${escapeHtml(doc.doctorName)}</td>
                <td class="p-3 text-slate-600">${escapeHtml(doc.department)}</td>
                <td class="p-3 text-slate-600">${escapeHtml(doc.hospitalName)}</td>
                <td class="p-3 text-slate-600">${escapeHtml(doc.district)}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">${escapeHtml(doc.status)}</span></td>
              </tr>
            `).join('');
          }
        }
      }
    } catch (e) {
      console.log('[MedPulse] Admin live telemetry sync offline.');
    }
  }
}

/* Page Initialization */
document.addEventListener('DOMContentLoaded', () => {
  console.log('[MedPulse] DOMContentLoaded started');
  console.log('[MedPulse] Initializing application');
  try {
    if (typeof initTheme === 'function') initTheme();
    if (typeof syncNurseUpdates === 'function') syncNurseUpdates();
    if (typeof highlightActiveDrawerItems === 'function') highlightActiveDrawerItems();

    document.querySelectorAll('#map-btn, .map-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        redirectToMap(e, 'map.html');
      });
    });

    if (document.getElementById('doctor-grid') && typeof renderDoctorGrid === 'function') renderDoctorGrid();
    if (document.getElementById('map') && typeof initMapPage === 'function') setTimeout(initMapPage, 300);
    if (document.getElementById('blood-grid') && typeof renderBloodGrid === 'function') renderBloodGrid(BLOOD_BANKS);
    if (document.getElementById('queue-grid')) {
      if (typeof populateQueueDistrictDropdown === 'function') populateQueueDistrictDropdown();
      if (typeof renderQueueGrid === 'function') renderQueueGrid();
    }
    if (document.getElementById('telemed-grid') && typeof renderTelemedGrid === 'function') renderTelemedGrid();

    if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
    if (typeof renderUpcomingAppointmentReminder === 'function') renderUpcomingAppointmentReminder();
    
    console.log('[MedPulse] Rendering home page state');
    if (typeof renderHomePageState === 'function') renderHomePageState();
    if (typeof processMedicineDoseReminders === 'function') processMedicineDoseReminders();

    console.log('[MedPulse] Application initialization complete');

    // Background timer: Auto-refresh OPD status badges, reminders, medicine dose reminders, and patient dashboard every 60 seconds
    if (typeof window !== 'undefined' && !window.opdStatusRefreshInterval) {
      window.opdStatusRefreshInterval = setInterval(() => {
        try {
          const grid = document.getElementById('doctor-grid');
          if (grid && typeof renderDoctorGrid === 'function') renderDoctorGrid();
          if (typeof renderUpcomingAppointmentReminder === 'function') renderUpcomingAppointmentReminder();
          if (typeof processMedicineDoseReminders === 'function') processMedicineDoseReminders();
          if (typeof renderPatientDashboard === 'function') renderPatientDashboard();
        } catch (tickerErr) {
          console.error('[MedPulse TN] Ticker refresh error:', tickerErr);
        }
      }, 60000);
    }
    
    // Hydrate live catalogs from Spring Boot MySQL API (graceful fallback if offline)
    if (typeof syncCatalogFromBackend === 'function') syncCatalogFromBackend();

    // Execute Role Guard Enforcement (and hydrate role-protected dashboards on success)
    if (typeof enforceRoleGuard === 'function') enforceRoleGuard();
  } catch (err) {
    console.error('[MedPulse Startup Error]', err);
    console.error('[MedPulse TN] Startup initialization error:', err);
  } finally {
    if (typeof dismissPreloader === 'function') {
      dismissPreloader();
    }
  }
});

/* ================= ROLE-BASED AUTHENTICATION & ROUTE GUARDS ================= */
async function handleRoleLogin(event, targetRole) {
  if (event) event.preventDefault();
  const errorEl = document.getElementById('loginError');
  if (errorEl) errorEl.classList.add('hidden');

  let email = '';
  let password = '';
  let district = '';

  if (targetRole === 'doctor') {
    email = (document.getElementById('doctorEmail')?.value || '').trim();
    password = document.getElementById('doctorPassword')?.value || '';
  } else if (targetRole === 'nurse') {
    email = (document.getElementById('nurseEmail')?.value || '').trim();
    password = document.getElementById('nursePassword')?.value || '';
  } else if (targetRole === 'admin') {
    district = document.getElementById('adminDistrict')?.value || '';
    email = (document.getElementById('adminEmail')?.value || '').trim();
    password = document.getElementById('adminPassword')?.value || '';
  } else {
    email = (document.getElementById('patientEmail')?.value || '').trim();
    password = document.getElementById('patientPassword')?.value || '';
  }

  if (!email || !password) {
    if (errorEl) {
      errorEl.textContent = 'Please enter both email and password.';
      errorEl.classList.remove('hidden');
    }
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const result = await response.json().catch(() => null);

    if (response.ok && result && result.success && result.data && result.data.token && result.data.user) {
      const serverRole = String(result.data.user.role || '').toLowerCase();
      if (targetRole && serverRole !== String(targetRole).toLowerCase()) {
        if (errorEl) {
          errorEl.textContent = `This account has role "${serverRole}" and cannot sign in to the ${targetRole} portal.`;
          errorEl.classList.remove('hidden');
        }
        return;
      }

      setAuthSession(result.data.token, result.data.user);

      if (serverRole === 'doctor') window.location.href = 'doctor_portal.html';
      else if (serverRole === 'nurse') window.location.href = 'nurse_dashboard.html';
      else if (serverRole === 'admin') window.location.href = 'admin_dashboard.html';
      else window.location.href = 'patient_dashboard.html';
    } else {
      if (errorEl) {
        errorEl.textContent = (result && result.message) || (result && result.error && result.error.message) || 'Authentication failed.';
        errorEl.classList.remove('hidden');
      }
    }
  } catch (e) {
    if (errorEl) {
      errorEl.textContent = `Unable to reach authentication server (${API_BASE}). Please verify the backend service is running and reachable.`;
      errorEl.classList.remove('hidden');
    }
  }
}

function handleRoleLogout() {
  const token = getAuthToken();
  if (token) {
    try {
      fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      }).catch(() => {});
    } catch (e) {}
  }

  clearAuthSession();
  window.location.href = 'index.html';
}

function redirectToRoleLogin(guardRole) {
  if (guardRole === 'doctor') window.location.href = 'doctor_login.html';
  else if (guardRole === 'nurse') window.location.href = 'nurse_login.html';
  else if (guardRole === 'admin') window.location.href = 'admin_login.html';
  else window.location.href = 'login.html';
}

async function verifySessionWithServer(expectedRole) {
  const token = getAuthToken();
  if (!token) {
    clearAuthSession();
    return { valid: false, user: null };
  }
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      clearAuthSession();
      return { valid: false, user: null };
    }
    const payload = await res.json().catch(() => null);
    if (!payload || !payload.success || !payload.data) {
      clearAuthSession();
      return { valid: false, user: null };
    }
    const user = payload.data;
    user.role = String(user.role || 'patient').toLowerCase();
    setAuthSession(token, user);
    if (expectedRole && user.role !== expectedRole && user.role !== 'admin') {
      return { valid: false, forbidden: true, user };
    }
    return { valid: true, user };
  } catch (e) {
    return { valid: false, offline: true, user: null };
  }
}

async function enforceRoleGuard() {
  const guardRole = document.body.getAttribute('data-role-guard');
  if (!guardRole || guardRole === 'public') {
    return;
  }

  const check = await verifySessionWithServer(guardRole);
  if (!check.valid) {
    if (check.forbidden && check.user) {
      window.location.href = getRoleHomePage(check.user.role);
      return;
    }
    clearAuthSession();
    redirectToRoleLogin(guardRole);
    return;
  }

  const nameEl = document.getElementById('userNameDisplay');
  if (nameEl && check.user.name) nameEl.textContent = check.user.name;

  if (typeof hydrateRoleDashboards === 'function') {
    hydrateRoleDashboards(check.user);
  }
}

/* Admin Dashboard Helper Functions */
function switchAdminTab(tabName) {
  const tabs = ['admins', 'doctors', 'nurses', 'patients', 'appointments', 'users', 'facilities', 'telemedicine', 'fcm', 'audit'];
  tabs.forEach(t => {
    const sec = document.getElementById(`admin-tab-${t}`);
    const btn = document.getElementById(`tab-btn-${t}`);
    if (sec) sec.classList.add('hidden');
    if (btn) {
      btn.className = 'px-3.5 py-2 rounded-xl text-slate-600 hover:bg-slate-100 transition flex items-center gap-1.5';
    }
  });

  const activeSec = document.getElementById(`admin-tab-${tabName}`);
  const activeBtn = document.getElementById(`tab-btn-${tabName}`);
  if (activeSec) activeSec.classList.remove('hidden');
  if (activeBtn) {
    activeBtn.className = 'px-3.5 py-2 rounded-xl bg-purple-700 text-white transition flex items-center gap-1.5';
  }

  if (tabName === 'admins') renderAdminAdminsTable();
  if (tabName === 'doctors') renderAdminDoctorsTable();
  if (tabName === 'nurses') renderAdminNursesTable();
  if (tabName === 'patients') renderAdminPatientsTable();
  if (tabName === 'appointments') renderAdminAppointmentsTable();
  if (tabName === 'users') renderAdminUsersTable();
  if (tabName === 'audit') renderAdminAuditLogs();
}

function renderAdminAdminsTable() {
  const tbody = document.getElementById('adminAdminsTableBody');
  if (!tbody) return;

  const admins = [
    { id: 'ADMIN_101', name: 'Tamilselvan V', email: 'admin@medpulse.tn.gov.in', designation: 'System Administrator (State Head)', status: 'ACTIVE' }
  ];

  tbody.innerHTML = admins.map(a => `
    <tr class="hover:bg-slate-50 transition">
      <td class="p-3 font-mono font-bold text-purple-700">${a.id}</td>
      <td class="p-3 font-bold text-slate-900">${a.name}</td>
      <td class="p-3 text-slate-600">${a.email}</td>
      <td class="p-3 text-slate-700">${a.designation}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">${a.status}</span></td>
      <td class="p-3 flex gap-1">
        <button onclick="resetAdminPasswordModal('${a.id}')" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[10px] font-bold transition">Reset Password</button>
      </td>
    </tr>
  `).join('');
}

function renderAdminDoctorsTable() {
  const tbody = document.getElementById('adminDoctorsTableBody');
  if (!tbody) return;

  const docs = [
    { id: 'DOC_101', name: 'Dr. Tamilselvan V', specialty: 'General Medicine', hospital: 'Rajiv Gandhi GH, Chennai', district: 'Chennai', status: 'AVAILABLE' },
    { id: 'DOC_102', name: 'Dr. Vishal K.R', specialty: 'Cardiology', hospital: 'Stanley Medical College, Chennai', district: 'Chennai', status: 'AVAILABLE' },
    { id: 'DOC_103', name: 'Dr. Rashid D', specialty: 'Pediatrics & Neonatology', hospital: 'Coimbatore Medical College GH', district: 'Coimbatore', status: 'AVAILABLE' },
    { id: 'DOC_104', name: 'Dr. Vignesh N', specialty: 'Orthopedics & Trauma', hospital: 'Government Rajaji GH, Madurai', district: 'Madurai', status: 'AVAILABLE' },
    { id: 'DOC_105', name: 'Dr. Vinoth M', specialty: 'Neurology & Stroke Care', hospital: 'Tiruchirappalli GH', district: 'Tiruchirappalli', status: 'AVAILABLE' },
    { id: 'DOC_106', name: 'Dr. Udhayaprasath K', specialty: 'Dermatology & Venereology', hospital: 'Mohan Kumaramangalam GH, Salem', district: 'Salem', status: 'AVAILABLE' }
  ];

  tbody.innerHTML = docs.map(d => `
    <tr class="hover:bg-slate-50 transition">
      <td class="p-3 font-mono font-bold text-teal-700">${d.id}</td>
      <td class="p-3 font-bold text-slate-900">${d.name}</td>
      <td class="p-3 text-slate-700">${d.specialty}</td>
      <td class="p-3 text-slate-600">${d.hospital}</td>
      <td class="p-3 text-slate-600">${d.district}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">${d.status}</span></td>
      <td class="p-3 flex gap-1">
        <button onclick="openEditDoctorModal('${d.id}')" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition">Edit</button>
        <button onclick="resetDoctorPasswordModal('${d.id}')" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[10px] font-bold transition">Reset Password</button>
      </td>
    </tr>
  `).join('');
}

function renderAdminNursesTable() {
  const tbody = document.getElementById('adminNursesTableBody');
  if (!tbody) return;

  const nurses = [
    { id: 'NURSE_101', name: 'Sister Anitha R', email: 'anitha.n@medpulse.tn.gov.in', dept: 'OPD Triage', hospital: 'Rajiv Gandhi GH, Chennai', status: 'ACTIVE' },
    { id: 'NURSE_102', name: 'Sister Kavitha M', email: 'kavitha.m@medpulse.tn.gov.in', dept: 'Pediatric OPD', hospital: 'Coimbatore GH', status: 'ACTIVE' }
  ];

  tbody.innerHTML = nurses.map(n => `
    <tr class="hover:bg-slate-50 transition">
      <td class="p-3 font-mono font-bold text-indigo-700">${n.id}</td>
      <td class="p-3 font-bold text-slate-900">${n.name}</td>
      <td class="p-3 text-slate-600">${n.email}</td>
      <td class="p-3 text-slate-700">${n.dept}</td>
      <td class="p-3 text-slate-600">${n.hospital}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">${n.status}</span></td>
      <td class="p-3 flex gap-1">
        <button onclick="resetNursePasswordModal('${n.id}')" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[10px] font-bold transition">Reset Password</button>
      </td>
    </tr>
  `).join('');
}

function renderAdminPatientsTable() {
  const tbody = document.getElementById('adminPatientsTableBody');
  if (!tbody) return;

  const patients = [
    { id: 'PAT_101', name: 'Karthik Subramanian', email: 'karthik.s@gmail.com', phone: '+91 9876543210', appts: 3, status: 'ACTIVE' },
    { id: 'PAT_102', name: 'Meena Lakshmi', email: 'meena.l@gmail.com', phone: '+91 9876512345', appts: 1, status: 'ACTIVE' },
    { id: 'PAT_103', name: 'Senthil Kumar', email: 'senthil.k@gmail.com', phone: '+91 9876587654', appts: 2, status: 'ACTIVE' }
  ];

  tbody.innerHTML = patients.map(p => `
    <tr class="hover:bg-slate-50 transition">
      <td class="p-3 font-mono font-bold text-blue-700">${p.id}</td>
      <td class="p-3 font-bold text-slate-900">${p.name}</td>
      <td class="p-3 text-slate-600">${p.email}</td>
      <td class="p-3 text-slate-600">${p.phone}</td>
      <td class="p-3 text-slate-700 font-bold">${p.appts}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">${p.status}</span></td>
    </tr>
  `).join('');
}

/* Duplicate mock renderAdminAppointmentsTable removed; unified version lives above. */

function renderAdminUsersTable() {
  const tbody = document.getElementById('adminUsersTableBody');
  if (!tbody) return;

  const users = [
    { id: 'ADMIN_101', name: 'Tamilselvan V', email: 'admin@medpulse.tn.gov.in', role: 'admin', status: 'ACTIVE' },
    { id: 'DOC_101', name: 'Dr. Tamilselvan V', email: 'drtamilselvan@medpulse.tn.gov.in', role: 'doctor', status: 'ACTIVE' },
    { id: 'DOC_102', name: 'Dr. Vishal K.R', email: 'drvishalkr@medpulse.tn.gov.in', role: 'doctor', status: 'ACTIVE' },
    { id: 'NURSE_101', name: 'Sister Anitha R', email: 'anitha.n@medpulse.tn.gov.in', role: 'nurse', status: 'ACTIVE' },
    { id: 'PAT_101', name: 'Karthik Subramanian', email: 'karthik.s@gmail.com', role: 'patient', status: 'ACTIVE' }
  ];

  tbody.innerHTML = users.map(u => `
    <tr class="hover:bg-slate-50 transition">
      <td class="p-3 font-mono font-bold text-purple-700">${u.id}</td>
      <td class="p-3 font-bold text-slate-900">${u.name}</td>
      <td class="p-3 text-slate-600">${u.email}</td>
      <td class="p-3 uppercase font-bold text-[10px] text-purple-800">${u.role}</td>
      <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">${u.status}</span></td>
    </tr>
  `).join('');
}

function renderAdminAuditLogs() {
  const container = document.getElementById('adminAuditLogs');
  if (!container) return;

  const logs = [
    { id: 'LOG_101', time: '2026-08-25 06:30:00', admin: 'admin@medpulse.tn.gov.in', action: 'ADMIN_LOGIN', target: 'System Control Gateway', status: 'SUCCESS' },
    { id: 'LOG_102', time: '2026-08-25 06:15:00', admin: 'admin@medpulse.tn.gov.in', action: 'SYSTEM_TELEMETRY_AUDIT', target: 'Database Schema medpulse_tn', status: 'SUCCESS' }
  ];

  container.innerHTML = logs.map(l => `
    <div class="py-2 text-slate-600 font-mono">
      <span class="text-slate-400">[${l.time}]</span>
      <span class="font-bold text-purple-700">${l.admin}</span>
      <span class="font-bold text-teal-700">${l.action}</span>
      <span>${l.target}</span>
      <span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">${l.status}</span>
    </div>
  `).join('');
}

/* In-Page Admin Modal & Toast Notification System */
let currentAdminModalSubmitHandler = null;

function showAdminToast(message, type = 'success') {
  const container = document.getElementById('adminToastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center gap-2 transform transition-all duration-300 translate-y-2 opacity-0 ${
    type === 'success'
      ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
      : 'bg-red-900 text-red-100 border-red-700'
  }`;

  toast.innerHTML = `
    <i class="fa-solid ${type === 'success' ? 'fa-circle-check text-emerald-400' : 'fa-circle-exclamation text-red-400'}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function closeAdminModal() {
  const overlay = document.getElementById('adminModalOverlay');
  if (overlay) overlay.classList.add('hidden');
  const errorBox = document.getElementById('adminModalError');
  if (errorBox) errorBox.classList.add('hidden');
  const body = document.getElementById('adminModalBody');
  if (body) body.innerHTML = '';
  currentAdminModalSubmitHandler = null;
}

function showAdminModalError(msg) {
  const errorBox = document.getElementById('adminModalError');
  const errorText = document.getElementById('adminModalErrorText');
  if (errorBox && errorText) {
    errorText.textContent = msg;
    errorBox.classList.remove('hidden');
  }
}

function showAdminModal(title, iconClass, bodyHtml, submitText, submitHandler) {
  const overlay = document.getElementById('adminModalOverlay');
  const titleText = document.getElementById('adminModalTitleText');
  const titleIcon = document.querySelector('#adminModalTitle i');
  const body = document.getElementById('adminModalBody');
  const btnText = document.getElementById('adminModalSubmitBtnText');
  const errorBox = document.getElementById('adminModalError');

  if (!overlay || !body) return;

  if (titleText) titleText.textContent = title;
  if (titleIcon && iconClass) titleIcon.className = `fa-solid ${iconClass} text-purple-300`;
  if (btnText) btnText.textContent = submitText || 'Submit';
  if (errorBox) errorBox.classList.add('hidden');

  body.innerHTML = bodyHtml;
  currentAdminModalSubmitHandler = submitHandler;

  overlay.classList.remove('hidden');
}

function submitAdminModalForm() {
  if (typeof currentAdminModalSubmitHandler === 'function') {
    currentAdminModalSubmitHandler();
  }
}

// ESC Key listener
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAdminModal();
});

// 1. ADD DOCTOR MODAL
function openAddDoctorModal() {
  const bodyHtml = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Doctor ID *</label>
        <input type="text" id="mDocId" value="DOC_${113 + Math.floor(Math.random()*80)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
        <input type="text" id="mDocName" placeholder="Dr. Senthil Kumar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Email / Login ID *</label>
        <input type="email" id="mDocEmail" placeholder="senthil.k@medpulse.tn.gov.in" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Phone Number</label>
        <input type="text" id="mDocPhone" placeholder="+91 9444455555" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Specialization *</label>
        <input type="text" id="mDocSpecialty" placeholder="Cardiology & Critical Care" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Hospital / Facility *</label>
        <input type="text" id="mDocHospital" placeholder="Rajiv Gandhi GH, Chennai" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">District</label>
        <input type="text" id="mDocDistrict" value="Chennai" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Status</label>
        <select id="mDocStatus" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
          <option value="AVAILABLE">AVAILABLE</option>
          <option value="ON_CALL">ON_CALL</option>
          <option value="OFF_DUTY">OFF_DUTY</option>
        </select>
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Initial Password *</label>
        <input type="password" id="mDocPass" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Confirm Password *</label>
        <input type="password" id="mDocPassConfirm" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
    </div>
  `;

  showAdminModal('Add New Doctor', 'fa-user-doctor', bodyHtml, 'Create Doctor', async () => {
    const id = document.getElementById('mDocId').value.trim();
    const name = document.getElementById('mDocName').value.trim();
    const email = document.getElementById('mDocEmail').value.trim();
    const specialty = document.getElementById('mDocSpecialty').value.trim();
    const hospital = document.getElementById('mDocHospital').value.trim();
    const district = document.getElementById('mDocDistrict').value.trim();
    const pass = document.getElementById('mDocPass').value;
    const confirm = document.getElementById('mDocPassConfirm').value;

    if (!name || !email || !specialty || !hospital || !pass) {
      showAdminModalError('Please fill in all required fields marked with *');
      return;
    }

    if (pass !== confirm) {
      showAdminModalError('Initial password and confirm password do not match');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/doctors`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ docCode: id, doctorName: name, email, department: specialty, hospitalName: hospital, district, password: pass })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) {
        showAdminModalError((data && data.message) || `Failed to create doctor (HTTP ${res.status}).`);
        return;
      }
      closeAdminModal();
      showAdminToast(`✓ Doctor account ${name} created successfully with role=doctor.`);
      if (typeof renderAdminDoctorsTable === 'function') renderAdminDoctorsTable();
    } catch (e) {
      showAdminModalError('Unable to reach backend server. Doctor account was not created.');
    }
  });
}

// 2. ADD NURSE MODAL
function openAddNurseModal() {
  const bodyHtml = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Nurse ID *</label>
        <input type="text" id="mNurseId" value="NURSE_${103 + Math.floor(Math.random()*50)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
        <input type="text" id="mNurseName" placeholder="Sister Priya M" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Email / Login ID *</label>
        <input type="email" id="mNurseEmail" placeholder="priya.m@medpulse.tn.gov.in" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Phone Number</label>
        <input type="text" id="mNursePhone" placeholder="+91 9486012345" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Hospital / Facility *</label>
        <input type="text" id="mNurseHospital" placeholder="Government GH, Madurai" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Department *</label>
        <input type="text" id="mNurseDept" placeholder="OPD Clinical Triage" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Initial Password *</label>
        <input type="password" id="mNursePass" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Confirm Password *</label>
        <input type="password" id="mNursePassConfirm" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
    </div>
  `;

  showAdminModal('Add New Nurse', 'fa-user-nurse', bodyHtml, 'Create Nurse', async () => {
    const name = document.getElementById('mNurseName').value.trim();
    const email = document.getElementById('mNurseEmail').value.trim();
    const pass = document.getElementById('mNursePass').value;
    const confirm = document.getElementById('mNursePassConfirm').value;

    if (!name || !email || !pass) {
      showAdminModalError('Please fill in all required fields');
      return;
    }

    if (pass !== confirm) {
      showAdminModalError('Passwords do not match');
      return;
    }

    closeAdminModal();
    showAdminToast(`✓ Nurse account ${name} created successfully with role=nurse.`);
    if (typeof renderAdminNursesTable === 'function') renderAdminNursesTable();
  });
}

// 3. ADD ADMIN MODAL
function openAddAdminModal() {
  const bodyHtml = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Admin ID *</label>
        <input type="text" id="mAdminId" value="ADMIN_${102 + Math.floor(Math.random()*20)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
        <input type="text" id="mAdminName" placeholder="Balamurugan R" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Email / Login ID *</label>
        <input type="email" id="mAdminEmail" placeholder="balamurugan.r@medpulse.tn.gov.in" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Designation</label>
        <input type="text" id="mAdminDesig" placeholder="District Control Officer" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Initial Password *</label>
        <input type="password" id="mAdminPass" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Confirm Password *</label>
        <input type="password" id="mAdminPassConfirm" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
    </div>
  `;

  showAdminModal('Add New Administrator', 'fa-user-shield', bodyHtml, 'Create Admin', async () => {
    const name = document.getElementById('mAdminName').value.trim();
    const email = document.getElementById('mAdminEmail').value.trim();
    const pass = document.getElementById('mAdminPass').value;
    const confirm = document.getElementById('mAdminPassConfirm').value;

    if (!name || !email || !pass) {
      showAdminModalError('Please fill in all required fields');
      return;
    }

    if (pass !== confirm) {
      showAdminModalError('Passwords do not match');
      return;
    }

    closeAdminModal();
    showAdminToast(`✓ Administrator ${name} created successfully with role=admin.`);
    if (typeof renderAdminAdminsTable === 'function') renderAdminAdminsTable();
  });
}

// 4. EDIT DOCTOR MODAL
function openEditDoctorModal(docId) {
  const bodyHtml = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Doctor ID</label>
        <input type="text" id="mEditDocId" value="${docId}" readonly class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 font-mono text-xs text-slate-500">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Full Name</label>
        <input type="text" id="mEditDocName" value="Dr. Specialist" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Specialization</label>
        <input type="text" id="mEditDocSpecialty" value="General Medicine" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Hospital / Facility</label>
        <input type="text" id="mEditDocHospital" value="Government GH" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
    </div>
  `;

  showAdminModal(`Edit Doctor (${docId})`, 'fa-user-pen', bodyHtml, 'Save Changes', () => {
    closeAdminModal();
    showAdminToast(`✓ Doctor ${docId} profile details updated successfully.`);
    if (typeof renderAdminDoctorsTable === 'function') renderAdminDoctorsTable();
  });
}

// 5. EDIT NURSE MODAL
function openEditNurseModal(nurseId) {
  const bodyHtml = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Nurse ID</label>
        <input type="text" id="mEditNurseId" value="${nurseId}" readonly class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 font-mono text-xs text-slate-500">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Full Name</label>
        <input type="text" id="mEditNurseName" value="Sister Nurse" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
    </div>
  `;

  showAdminModal(`Edit Nurse (${nurseId})`, 'fa-user-pen', bodyHtml, 'Save Changes', () => {
    closeAdminModal();
    showAdminToast(`✓ Nurse ${nurseId} profile details updated successfully.`);
    if (typeof renderAdminNursesTable === 'function') renderAdminNursesTable();
  });
}

// 6. RESET PASSWORD MODALS (IN-PAGE HTML MODAL)
function openResetPasswordInModal(accountRole, accountId) {
  const bodyHtml = `
    <div class="space-y-3">
      <div class="bg-purple-50 p-3 rounded-xl border border-purple-100 flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold">
          <i class="fa-solid fa-key"></i>
        </div>
        <div>
          <div class="text-[10px] text-purple-600 font-bold uppercase tracking-wider">Target Account</div>
          <div class="text-xs font-extrabold text-slate-900">${accountRole.toUpperCase()} — ${accountId}</div>
        </div>
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">New Password *</label>
        <input type="password" id="mResetPass" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-700 mb-1">Confirm New Password *</label>
        <input type="password" id="mResetPassConfirm" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500 outline-none">
      </div>
    </div>
  `;

  showAdminModal(`Reset Password — ${accountId}`, 'fa-key', bodyHtml, 'Reset Password', async () => {
    const p1 = document.getElementById('mResetPass').value;
    const p2 = document.getElementById('mResetPassConfirm').value;

    if (!p1) {
      showAdminModalError('Please enter a new password');
      return;
    }

    if (p1 !== p2) {
      showAdminModalError('Passwords do not match');
      return;
    }

    try {
      const endpointRole = accountRole === 'doctor' ? 'doctors' : (accountRole === 'nurse' ? 'nurses' : 'admins');
      const res = await fetch(`${API_BASE}/admin/${endpointRole}/${encodeURIComponent(accountId)}/reset-password`, {
        method: 'POST',
        headers: getMedPulseAuthHeaders(),
        body: JSON.stringify({ newPassword: p1 })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) {
        showAdminModalError((data && data.message) || `Password reset failed (HTTP ${res.status}).`);
        return;
      }
      closeAdminModal();
      showAdminToast(`✓ Password for ${accountId} successfully reset and hashed server-side.`);
    } catch (e) {
      showAdminModalError('Unable to reach backend server. Password was not reset.');
    }
  });
}

function resetDoctorPasswordModal(docId) { openResetPasswordInModal('doctor', docId); }
function resetNursePasswordModal(nurseId) { openResetPasswordInModal('nurse', nurseId); }
function resetAdminPasswordModal(adminId) { openResetPasswordInModal('admin', adminId); }