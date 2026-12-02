import { t } from './i18n.js';
import { stagger, errorState, esc, icon } from './ui.js';
import dashboard from './views/dashboard.js';
import users from './views/users.js';
import userDetail from './views/user-detail.js';
import payments from './views/payments.js';
import paymentNew from './views/payment-new.js';
import paymentDetail from './views/payment-detail.js';
import settings from './views/settings.js';

const ROUTES = [
  { pattern: '/', view: dashboard, navKey: 'dashboard' },
  { pattern: '/utilisateurs', view: users, navKey: 'users' },
  { pattern: '/utilisateurs/:id', view: userDetail, navKey: 'users' },
  { pattern: '/paiements', view: payments, navKey: 'payments' },
  { pattern: '/paiements/nouveau', view: paymentNew, navKey: 'new' },
  { pattern: '/paiements/:reference', view: paymentDetail, navKey: 'payments' },
  { pattern: '/parametres', view: settings, navKey: 'settings' }
];

let activePath = null;

function normalizePath(path) {
  if (!path || path === '/') return '/';
  return path.replace(/\/+$/, '') || '/';
}

function matchRoute(path) {
  const target = normalizePath(path).split('/').filter(Boolean);
  for (const route of ROUTES) {
    const segments = route.pattern.split('/').filter(Boolean);
    if (segments.length !== target.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < segments.length; i += 1) {
      const segment = segments[i];
      if (segment.startsWith(':')) {
        params[segment.slice(1)] = decodeURIComponent(target[i]);
      } else if (segment !== target[i]) {
        ok = false;
        break;
      }
    }
    if (ok) return { route, params };
  }
  return null;
}

function notFoundView() {
  return {
    title: t('errors.notFoundTitle'),
    crumbs: [{ label: t('errors.notFoundTitle') }],
    html: '<section data-rise>' +
      '<div class="section-head"><span class="hairline"></span>' +
      '<span class="pill-head">404</span><span class="hairline"></span></div>' +
      '<p class="section-sub">' + esc(t('errors.notFoundText')) + '</p>' +
      '<div class="empty"><span class="ico">' + icon('search') + '</span>' +
      '<strong>' + esc(t('errors.notFoundTitle')) + '</strong>' +
      '<p>' + esc(t('errors.notFoundText')) + '</p>' +
      '<a class="btn btn-outline btn-sm" href="/" data-link>' + esc(t('nav.dashboard')) + '</a></div>' +
      '</section>'
  };
}

async function render() {
  const path = normalizePath(window.location.pathname);
  const container = document.getElementById('view-inner');
  const match = matchRoute(path);
  const route = match ? match.route : null;

  container.innerHTML = '<div class="stack">' +
    '<div class="skeleton block" style="height:110px"></div>' +
    '<div class="skeleton block" style="height:220px"></div>' +
    '</div>';

  let result;
  try {
    result = route ? await route.view(match.params) : notFoundView();
  } catch (error) {
    console.error('[router] render failed', error);
    result = {
      title: t('errors.title'),
      crumbs: [{ label: t('errors.title') }],
      html: errorState(error)
    };
  }

  container.innerHTML = result.html;
  stagger(container);
  if (typeof result.mount === 'function') {
    try { result.mount(container); } catch (error) { console.error('[router] mount failed', error); }
  }

  container.setAttribute('data-route', path);
  document.title = (result.title ? result.title + ' · ' : '') + t('common.appName');

  window.dispatchEvent(new CustomEvent('mp:route', {
    detail: {
      path,
      title: result.title,
      crumbs: result.crumbs || [],
      navKey: route ? route.navKey : null
    }
  }));

  activePath = path;
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function navigate(path, options) {
  const opts = options || {};
  const target = path || '/';
  const url = new URL(target, window.location.origin);
  if (url.pathname === window.location.pathname &&
      url.search === window.location.search &&
      !opts.force) {
    return;
  }
  if (opts.replace) window.history.replaceState({}, '', target);
  else window.history.pushState({}, '', target);
  render();
}

export function rerender() {
  render();
}

export function currentPath() {
  return activePath;
}

export function start() {
  window.addEventListener('popstate', render);

  document.addEventListener('click', (event) => {
    const retry = event.target.closest('[data-retry]');
    if (retry) {
      render();
      return;
    }
    const anchor = event.target.closest('a[data-link]');
    if (!anchor) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
    event.preventDefault();
    navigate(href);
  });

  if (!matchRoute(window.location.pathname)) {
    window.history.replaceState({}, '', window.location.pathname);
  }
  render();
}
