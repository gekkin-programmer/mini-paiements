import { t, locale } from './i18n.js';
import { initials } from './store.js';

/* --------------------------------- icons ---------------------------------- */

const PATHS = {
  home: '<path d="m3 10.5 9-7.5 9 7.5V20a1 1 0 0 1-1 1h-5v-6.5H9V21H4a1 1 0 0 1-1-1z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h0a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55h0a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v0a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  arrowUpRight: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  xCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  alertTriangle: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
  wallet: '<path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 7V5a2 2 0 0 0-2-2H4"/><path d="M18 13h.01"/>',
  walletCard: '<path d="M3 9V8.2C3 7.08 3 6.52 3.218 6.092a2 2 0 0 1 .874-.874C4.52 5 5.08 5 6.2 5h11.6c1.12 0 1.68 0 2.107.218a2 2 0 0 1 .875.874C21 6.52 21 7.079 21 8.197V9M3 9h18M3 9v6.8c0 1.12 0 1.68.218 2.108a2 2 0 0 0 .874.874C4.52 19 5.079 19 6.197 19h11.606c1.118 0 1.677 0 2.104-.218a2 2 0 0 0 .875-.874C21 17.48 21 16.922 21 15.804V9"/><path d="M6 15h4"/>',
  statement: '<path d="M21 21H9.4C7.16 21 6.04 21 5.184 20.564a4 4 0 0 1-1.748-1.748C3 17.96 3 16.84 3 14.6V3"/><path d="M8.5 13h9a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 7 15.5v-1A1.5 1.5 0 0 1 8.5 13Z"/><path d="M8.5 6h5a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 7 8.5v-1A1.5 1.5 0 0 1 8.5 6Z"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>'
};

export function icon(name, className) {
  const body = PATHS[name] || '';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
    (className ? ' class="' + className + '"' : '') + '>' + body + '</svg>';
}

/* -------------------------------- escape ---------------------------------- */

export function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ------------------------------- formatting ------------------------------- */

const numberFormat = new Map();
function formatter(kind) {
  const key = locale() + ':' + kind;
  if (!numberFormat.has(key)) {
    const opts = kind === 'date'
      ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : {};
    numberFormat.set(key, new Intl.DateTimeFormat(locale(), opts));
  }
  return numberFormat.get(key);
}

let amountFormatter = null;
let amountLocale = null;

export function fmtNumber(value) {
  if (amountLocale !== locale()) {
    amountLocale = locale();
    amountFormatter = new Intl.NumberFormat(locale());
  }
  return amountFormatter.format(Number(value || 0));
}

export function fmtAmount(minor) {
  return fmtNumber(minor) + ' ' + t('common.currency');
}

export function fmtDate(iso) {
  if (!iso) return t('common.none');
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return t('common.none');
  return formatter('date').format(date);
}

export function shortId(id) {
  return String(id || '').slice(0, 8);
}

export function debounce(fn, delay) {
  let timer = null;
  return function debounced() {
    const args = arguments;
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(null, args), delay);
  };
}

/* --------------------------------- markup --------------------------------- */

export function avatar(name, size) {
  return '<span class="avatar ' + (size || 'sm') + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
}

export function identity(name, id) {
  return '<span class="identity">' + avatar(name, 'sm') +
    '<span class="who"><strong>' + esc(name) + '</strong><span>' + esc(shortId(id)) + '</span></span></span>';
}

const STATUS_ICON = {
  COMPLETED: 'dot',
  PENDING: 'clock',
  REJECTED: 'xCircle',
  FAILED: 'alertTriangle'
};

export function statusPill(status) {
  const kind = STATUS_ICON[status] ? status : 'PENDING';
  const mark = STATUS_ICON[kind] === 'dot'
    ? '<span class="dot" aria-hidden="true"></span>'
    : icon(STATUS_ICON[kind]);
  return '<span class="status ' + kind + '">' + mark + esc(t('status.' + kind)) + '</span>';
}

export function emptyState(opts) {
  return '<div class="empty">' +
    '<span class="ico">' + icon(opts.icon || 'info') + '</span>' +
    '<strong>' + esc(opts.title || '') + '</strong>' +
    (opts.text ? '<p>' + esc(opts.text) + '</p>' : '') +
    (opts.action || '') +
    '</div>';
}

export function skeletonTable(rows) {
  let html = '';
  const count = rows || 4;
  for (let i = 0; i < count; i += 1) {
    html += '<div class="skeleton-row">' +
      '<span class="skeleton avatar-sk"></span>' +
      '<span class="grow"><span class="skeleton line w40"></span><span class="skeleton line w60"></span></span>' +
      '<span class="skeleton line" style="width:70px"></span>' +
      '</div>';
  }
  return html;
}

export function pager(pageData, label) {
  if (!pageData) return '';
  const total = Math.max(pageData.totalPages || 0, 1);
  const current = (pageData.page || 0) + 1;
  const hasPrev = (pageData.page || 0) > 0;
  const hasNext = !!pageData.hasNext;
  return '<div class="pager">' +
    '<span>' + esc(label || t('common.page', { page: current, total: total })) + '</span>' +
    '<span class="btns">' +
      '<button class="btn btn-outline btn-sm" type="button" data-page="prev"' + (hasPrev ? '' : ' disabled') + '>' +
        esc(t('common.prev')) + '</button>' +
      '<button class="btn btn-outline btn-sm" type="button" data-page="next"' + (hasNext ? '' : ' disabled') + '>' +
        esc(t('common.next')) + '</button>' +
    '</span></div>';
}

export function problemBody(data) {
  if (!data) return '';
  const bits = [];
  if (data.code) bits.push('<span>' + esc(t('errors.code')) + ' : <span class="mono">' + esc(data.code) + '</span></span>');
  if (data.reference) bits.push('<span>' + esc(t('common.reference')) + ' : <span class="mono">' + esc(data.reference) + '</span></span>');
  if (data.availableBalance != null) {
    bits.push('<span>' + esc(t('errors.available')) + ' : <span class="mono">' + esc(fmtAmount(data.availableBalance)) + '</span></span>');
  }
  if (data.requestedAmount != null) {
    bits.push('<span>' + esc(t('errors.requested')) + ' : <span class="mono">' + esc(fmtAmount(data.requestedAmount)) + '</span></span>');
  }
  if (data.fields && Object.keys(data.fields).length) {
    const fields = Object.entries(data.fields).map(([key, value]) => key + ' (' + value + ')').join(', ');
    bits.push('<span>' + esc(t('errors.fields')) + ' : <span class="mono">' + esc(fields) + '</span></span>');
  }
  return bits.length ? '<div class="meta">' + bits.join('') + '</div>' : '';
}

export function errorState(error, options) {
  const opts = options || {};
  const isNotFound = error && error.status === 404;
  const title = opts.title || (isNotFound ? t('errors.notFoundTitle') : t('errors.title'));
  const detail = error && error.status === 0
    ? t('errors.network')
    : (error && error.data && (error.data.detail || error.data.title)) || t('errors.generic');
  const code = error && (error.code || (error.data && error.data.code));
  return '<div class="error-state">' +
    '<span class="ico">' + icon(isNotFound ? 'search' : 'alertTriangle') + '</span>' +
    '<h2>' + esc(title) + '</h2>' +
    '<p>' + esc(detail) + (code ? ' · <span class="mono">' + esc(code) + '</span>' : '') + '</p>' +
    '<button class="btn btn-outline btn-sm" type="button" data-retry>' + esc(t('common.retry')) + '</button>' +
    '</div>';
}

/* --------------------------------- toasts --------------------------------- */

export function toast(kind, message) {
  const root = document.getElementById('toasts');
  if (!root) return;
  const node = document.createElement('div');
  node.className = 'toast ' + (kind === 'err' ? 'err' : 'ok');
  node.innerHTML = icon(kind === 'err' ? 'alertTriangle' : 'checkCircle') +
    '<span class="grow">' + esc(message) + '</span>' +
    '<button type="button" aria-label="Fermer">' + icon('x') + '</button>';
  node.querySelector('button').addEventListener('click', () => node.remove());
  root.appendChild(node);
  setTimeout(() => node.remove(), 4600);
}

/* --------------------------------- motion --------------------------------- */

export function stagger(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-rise]').forEach((node, index) => {
    node.style.setProperty('--i', String(index));
  });
}

export function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try { document.execCommand('copy'); } finally { area.remove(); }
  return Promise.resolve();
}
