import * as store from './store.js';
import { getLang, setLang, t } from './i18n.js';
import { esc, icon, shortId, toast } from './ui.js';
import { start, rerender } from './router.js';

const NAV = [
  { key: 'dashboard', href: '/', icon: 'home', labelKey: 'nav.dashboard', mobileKey: 'nav.home' },
  { key: 'users', href: '/utilisateurs', icon: 'users', labelKey: 'nav.users' },
  { key: 'payments', href: '/paiements', icon: 'card', labelKey: 'nav.payments' },
  { key: 'new', href: '/paiements/nouveau', icon: 'plus', labelKey: 'nav.newPayment', mobileKey: 'new.pay' },
  { key: 'settings', href: '/parametres', icon: 'settings', labelKey: 'nav.settings' }
];

let booted = false;

function buildNav() {
  const desktop = document.getElementById('nav-desktop');
  const mobile = document.getElementById('nav-mobile');

  if (desktop) {
    desktop.innerHTML = NAV.map((item) =>
      '<a href="' + item.href + '" data-link data-nav="' + item.key + '">' +
        icon(item.icon) + '<span>' + esc(t(item.labelKey)) + '</span>' +
      '</a>'
    ).join('');
  }
  if (mobile) {
    mobile.innerHTML = NAV.map((item) =>
      '<a href="' + item.href + '" data-link data-nav="' + item.key + '">' +
        icon(item.icon) + '<span>' + esc(t(item.mobileKey || item.labelKey)) + '</span>' +
      '</a>'
    ).join('');
  }
}

function updateActive(navKey) {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const active = link.dataset.nav === navKey;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function renderCrumbs(crumbs) {
  const root = document.getElementById('crumbs');
  if (!root) return;
  let html = '<a href="/" data-link aria-label="' + esc(t('nav.home')) + '">' + icon('home') + '</a>';
  (crumbs || []).forEach((crumb) => {
    html += '<span class="sep">/</span>';
    html += crumb.href
      ? '<a href="' + crumb.href + '" data-link>' + esc(crumb.label) + '</a>'
      : '<span class="current">' + esc(crumb.label) + '</span>';
  });
  root.innerHTML = html;
}

function applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
}

function syncLangControls() {
  const lang = getLang();
  document.querySelectorAll('[data-set-lang]').forEach((button) => {
    button.classList.toggle('active', button.dataset.setLang === lang);
  });
  document.querySelectorAll('[data-lang-toggle]').forEach((button) => {
    button.textContent = lang === 'fr' ? 'EN' : 'FR';
    button.setAttribute('aria-label', t('settings.language'));
    button.setAttribute('title', t('settings.language'));
  });
}

function syncThemeControls() {
  const dark = store.getTheme() === 'dark';
  document.querySelectorAll('[data-theme-toggle] .icon-slot').forEach((slot) => {
    slot.innerHTML = icon(dark ? 'sun' : 'moon');
  });
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.setAttribute('aria-label', t('shell.theme'));
    button.setAttribute('title', t('shell.theme'));
  });
}

function userMenu() {
  return document.getElementById('global-user-menu');
}

function isUserMenuOpen() {
  const menu = userMenu();
  return Boolean(menu && !menu.hidden);
}

function closeUserMenu(focusTrigger) {
  const trigger = document.getElementById('global-user-trigger');
  const menu = userMenu();
  if (!trigger || !menu) return;
  menu.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  if (focusTrigger) trigger.focus();
}

function openUserMenu() {
  const trigger = document.getElementById('global-user-trigger');
  const menu = userMenu();
  if (!trigger || !menu || trigger.disabled) return;
  menu.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');
  const target = menu.querySelector('[aria-selected="true"]') || menu.querySelector('[role="option"]');
  if (target) target.focus();
}

function selectUser(id) {
  closeUserMenu(true);
  const user = store.findUser(id);
  if (!user) return;
  store.setCurrentUserId(id);
  toast('ok', t('user.currentToast', { name: user.name }));
}

function renderUserPicker() {
  const trigger = document.getElementById('global-user-trigger');
  const menu = userMenu();
  const nameEl = document.getElementById('global-user-name');
  const subEl = document.getElementById('global-user-sub');
  const initialsEl = document.getElementById('global-user-initials');
  if (!trigger || !menu || !nameEl) return;

  const users = store.peekUsers();
  const current = users.find((user) => user.id === store.getCurrentUserId()) || users[0] || null;

  if (!current) {
    trigger.disabled = true;
    nameEl.textContent = t('dash.noUserTitle');
    if (subEl) subEl.textContent = '';
    if (initialsEl) initialsEl.textContent = '—';
    menu.innerHTML = '';
    closeUserMenu(false);
    return;
  }

  trigger.disabled = false;
  nameEl.textContent = current.name;
  if (subEl) subEl.textContent = shortId(current.id);
  if (initialsEl) initialsEl.textContent = store.initials(current.name);

  menu.innerHTML = users.map((user) =>
    '<li class="user-picker-item" role="option" tabindex="-1" data-user-id="' + esc(user.id) + '"' +
      ' aria-selected="' + (user.id === current.id ? 'true' : 'false') + '">' +
      '<span class="up-avatar" aria-hidden="true">' + esc(store.initials(user.name)) + '</span>' +
      '<span class="up-text"><span class="up-name">' + esc(user.name) + '</span>' +
        '<span class="up-sub">' + esc(shortId(user.id)) + '</span></span>' +
    '</li>'
  ).join('');
}

function bindUserPicker() {
  const trigger = document.getElementById('global-user-trigger');
  const menu = userMenu();
  if (!trigger || !menu) return;

  trigger.addEventListener('click', () => {
    if (isUserMenuOpen()) closeUserMenu(false);
    else {
      renderUserPicker();
      openUserMenu();
    }
  });

  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      renderUserPicker();
      openUserMenu();
    }
  });

  menu.addEventListener('click', (event) => {
    const item = event.target.closest('[data-user-id]');
    if (item) selectUser(item.dataset.userId);
  });

  menu.addEventListener('keydown', (event) => {
    const items = Array.from(menu.querySelectorAll('[role="option"]'));
    const index = items.indexOf(document.activeElement);

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!items.length) return;
      const next = event.key === 'ArrowDown'
        ? Math.min(index + 1, items.length - 1)
        : Math.max(index - 1, 0);
      items[next].focus();
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      if (items.length) items[event.key === 'Home' ? 0 : items.length - 1].focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const item = document.activeElement.closest('[data-user-id]');
      if (item) selectUser(item.dataset.userId);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeUserMenu(true);
    } else if (event.key === 'Tab') {
      closeUserMenu(false);
    }
  });

  document.addEventListener('click', (event) => {
    if (!isUserMenuOpen() || event.target.closest('.user-picker')) return;
    closeUserMenu(false);
  });
}

function bindGlobalControls() {
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => store.toggleTheme());
  });

  document.querySelectorAll('[data-set-lang]').forEach((button) => {
    button.addEventListener('click', () => setLang(button.dataset.setLang));
  });

  document.querySelectorAll('[data-lang-toggle]').forEach((button) => {
    button.addEventListener('click', () => setLang(getLang() === 'fr' ? 'en' : 'fr'));
  });

  bindUserPicker();

  window.addEventListener('mp:route', (event) => {
    updateActive(event.detail.navKey);
    renderCrumbs(event.detail.crumbs);
  });

  window.addEventListener('mp:theme', syncThemeControls);

  window.addEventListener('mp:lang', () => {
    applyStaticI18n();
    buildNav();
    syncLangControls();
    syncThemeControls();
    renderUserPicker();
    if (booted) rerender();
  });

  window.addEventListener('mp:user', () => {
    renderUserPicker();
    if (booted) rerender();
  });

  window.addEventListener('mp:users', renderUserPicker);
}

async function boot() {
  bindGlobalControls();
  buildNav();
  applyStaticI18n();
  syncLangControls();
  syncThemeControls();

  try {
    await store.loadUsers();
  } catch (error) {
    console.error('[app] initial users load failed', error);
  }

  renderUserPicker();
  booted = true;
  start();
}

boot();
