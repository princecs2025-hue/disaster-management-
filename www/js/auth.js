/**
 * DisasterGuard Authentication & Portal Switcher Module
 */

const AuthManager = {
  currentRole: null, // 'CITIZEN' | 'RESCUE'
  currentUser: null,

  init() {
    this.bindEvents();
    this.checkSavedSession();
  },

  bindEvents() {
    const btnLoginSubmit = document.getElementById('btnLoginSubmit');
    const btnEmergencyBypass = document.getElementById('btnEmergencyBypass');
    const logoutBtn = document.getElementById('logoutBtn');

    if (btnLoginSubmit) {
      btnLoginSubmit.addEventListener('click', () => this.handleSecureLogin());
    }

    if (btnEmergencyBypass) {
      btnEmergencyBypass.addEventListener('click', () => this.login('CITIZEN', 'Emergency User'));
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        if (this.currentRole) {
          this.logout();
        } else {
          // If on authView, toggle role between CITIZEN and RESCUE
          const roleSelect = document.getElementById('loginRole');
          if (roleSelect) {
            roleSelect.value = roleSelect.value === 'CITIZEN' ? 'RESCUE' : 'CITIZEN';
            const badge = document.getElementById('headerRoleBadge');
            if (badge) badge.textContent = roleSelect.value === 'CITIZEN' ? 'Citizen 🔄' : 'Rescue 🔄';
            roleSelect.focus();
          }
        }
      });
    }
  },

  async handleSecureLogin() {
    const nameInput = document.getElementById('loginUserName');
    const roleSelect = document.getElementById('loginRole');
    const passwordInput = document.getElementById('loginPassword');

    const username = nameInput ? nameInput.value.trim() : '';
    const role = roleSelect ? roleSelect.value : 'CITIZEN';
    
    if (!username) {
      alert('Please enter your name.');
      return;
    }

    // Attempt to log to SQLite backend (ignore errors if backend isn't running)
    try {
      if (window.ApiClient) {
        await window.ApiClient.login({
          username,
          role,
          phone: StorageManager.getUserPhone ? StorageManager.getUserPhone() : 'Not specified',
          password: passwordInput ? passwordInput.value : ''
        });
      } else {
        await fetch('http://localhost:3000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, role, password: passwordInput ? passwordInput.value : '' })
        });
      }
      console.log('Login successfully recorded in backend database.');
    } catch (e) {
      console.warn('Backend not reachable, logging in locally.', e);
    }

    // Proceed with local login
    this.login(role, username);
  },

  checkSavedSession() {
    const saved = StorageManager.getItem(StorageManager.KEYS.USER_PROFILE, null);
    if (saved && saved.role) {
      this.login(saved.role, saved.name);
    } else {
      this.showAuthView();
    }
  },

  login(role, customName = null) {
    const nameInput = document.getElementById('loginUserName');
    const userName = customName || (nameInput && nameInput.value.trim() ? nameInput.value.trim() : (role === 'CITIZEN' ? 'Alex Traveler' : 'Captain Davis (Rescue)'));

    this.currentRole = role;
    this.currentUser = { name: userName, role };

    StorageManager.setItem(StorageManager.KEYS.USER_PROFILE, this.currentUser);

    // Save permanently in database logins history
    StorageManager.saveLoginRecord({
      username: userName,
      role: role,
      status: (userName === 'Emergency User') ? 'BYPASS_LOGIN' : 'AUTHENTICATED'
    });

    // Update Header UI
    const headerProfile = document.getElementById('userProfileHeader');
    const headerName = document.getElementById('headerUserName');
    const headerRole = document.getElementById('headerUserRole');
    const headerRoleBadge = document.getElementById('headerRoleBadge');
    const mobileTitle = document.getElementById('activePortalTitleMobile');

    if (headerProfile) headerProfile.classList.remove('hidden');
    if (headerName) headerName.textContent = userName;
    if (headerRole) {
      headerRole.textContent = role === 'CITIZEN' ? 'Citizen' : 'Rescue';
      headerRole.className = role === 'CITIZEN' ? 'text-[10px] text-red-500 uppercase font-semibold' : 'text-[10px] text-amber-500 uppercase font-semibold';
    }
    if (headerRoleBadge) {
      headerRoleBadge.textContent = role === 'CITIZEN' ? 'Citizen 🔄' : 'Rescue 🔄';
    }
    if (mobileTitle) {
      mobileTitle.textContent = role === 'CITIZEN' ? 'Citizen & Traveler Safety Portal' : 'Hero Rescue Command Portal';
    }

    // Hide Auth View & Show Dashboard
    document.getElementById('authView').classList.add('hidden');
    document.getElementById('mainDashboardView').classList.remove('hidden');

    // Render Portal Tabs based on role
    if (window.App) window.App.renderPortalTabs(role);
  },

  logout() {
    this.currentRole = null;
    this.currentUser = null;
    StorageManager.setItem(StorageManager.KEYS.USER_PROFILE, null);

    const headerName = document.getElementById('headerUserName');
    const headerRole = document.getElementById('headerUserRole');
    const headerRoleBadge = document.getElementById('headerRoleBadge');
    if (headerName) headerName.textContent = 'Guest';
    if (headerRole) headerRole.textContent = 'Select Role';
    if (headerRoleBadge) headerRoleBadge.textContent = 'Switch Role';

    this.showAuthView();
  },

  showAuthView() {
    document.getElementById('authView').classList.remove('hidden');
    document.getElementById('mainDashboardView').classList.add('hidden');

    const headerName = document.getElementById('headerUserName');
    const headerRole = document.getElementById('headerUserRole');
    const headerRoleBadge = document.getElementById('headerRoleBadge');
    if (headerName) headerName.textContent = 'Guest';
    if (headerRole) headerRole.textContent = 'Select Role';
    if (headerRoleBadge) headerRoleBadge.textContent = 'Switch Role';
  }
};

window.AuthManager = AuthManager;
