import * as api from '../api.js';
import * as store from '../store.js';
import { t } from '../i18n.js';
import { esc, fmtDate, fmtNumber, icon, statusPill, emptyState } from '../ui.js';

function recentRow(payment) {
  return '<a class="list-row" href="/paiements/' + encodeURIComponent(payment.reference) + '" data-link>' +
    '<span class="grow">' +
      '<span class="ref">' + esc(payment.reference) + '</span>' +
      '<span class="when" style="display:block">' + esc(fmtDate(payment.createdAt)) + '</span>' +
    '</span>' +
    '<span class="right">' +
      '<span class="amount">' + esc(fmtNumber(payment.amount)) + ' <span class="muted" style="font-family:var(--font-sans);font-size:10px">' + esc(t('common.currency')) + '</span></span>' +
      statusPill(payment.status) +
    '</span>' +
    '<span class="chev">' + icon('chevronRight') + '</span>' +
    '</a>';
}

function noUser() {
  return '<section data-rise>' +
    '<div class="section-head"><span class="hairline"></span>' +
    '<span class="pill-head">' + esc(t('nav.dashboard')) + '</span><span class="hairline"></span></div>' +
    '<p class="section-sub">' + esc(t('dash.lede')) + '</p>' +
    '<div class="card">' + emptyState({
      icon: 'users',
      title: t('dash.noUserTitle'),
      text: t('dash.noUserText'),
      action: '<a class="btn btn-primary btn-sm" href="/utilisateurs" data-link>' + esc(t('dash.noUserCta')) + '</a>'
    }) + '</div>' +
    '</section>';
}

export default async function dashboard() {
  await store.loadUsers();
  const crumbs = [{ label: t('nav.dashboard') }];
  const userId = store.getCurrentUserId();

  if (!userId) {
    return { title: t('dash.title'), crumbs, html: noUser() };
  }

  const user = store.findUser(userId);
  const name = user ? user.name : userId.slice(0, 8);
  const firstName = name.split(/\s+/)[0];

  const [balance, history] = await Promise.all([
    api.getBalance(userId),
    api.getUserPayments(userId, { page: 0, size: 5 })
  ]);

  const last = history.content && history.content.length ? history.content[0] : null;
  const recent = history.content || [];
  const greeting = esc(t('dash.greeting', { name: '@@' }))
    .replace('@@', '<em>' + esc(firstName) + '</em>');

  const hero = '<section class="hero" data-rise>' +
    '<h1>' + greeting + '</h1>' +
    '<p class="lede">' + esc(t('dash.lede')) + '</p>' +
    '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="/paiements/nouveau" data-link>' + esc(t('nav.newPayment')) + '</a>' +
      '<a class="btn btn-outline" href="/utilisateurs/' + encodeURIComponent(userId) + '" data-link>' + esc(t('dash.seeUser')) + '</a>' +
    '</div>' +
  '</section>';

  const stats = '<div class="stats" data-rise>' +
    '<div class="stat">' +
      '<span class="label">' + esc(t('dash.statBalance')) + '</span>' +
      '<span class="value">' + esc(fmtNumber(balance.balance)) + '<span class="cur">' + esc(t('common.currency')) + '</span></span>' +
      '<span class="foot">' + esc(t('dash.since', { date: user ? fmtDate(user.createdAt) : '—' })) + '</span>' +
    '</div>' +
    '<div class="stat">' +
      '<span class="label">' + esc(t('dash.statPayments')) + '</span>' +
      '<span class="value">' + esc(fmtNumber(history.totalElements)) + '</span>' +
      '<span class="foot">' + esc(t('user.paymentsCount', { count: history.totalElements })) + '</span>' +
    '</div>' +
    '<div class="stat">' +
      '<span class="label">' + esc(t('dash.statLast')) + '</span>' +
      '<span class="value" style="font-family:var(--font-sans);font-size:16px;line-height:1.6">' +
        (last ? statusPill(last.status) : '<span class="muted">—</span>') +
      '</span>' +
      '<span class="foot">' + (last
        ? '<span class="ref">' + esc(last.reference) + '</span> · ' + esc(fmtDate(last.createdAt))
        : esc(t('dash.emptyRecent'))) + '</span>' +
    '</div>' +
  '</div>';

  const recentCard = '<div class="card" data-rise>' +
    '<div class="card-head">' +
      '<h2>' + esc(t('dash.recent')) + '</h2>' +
      '<a class="hint" href="/utilisateurs/' + encodeURIComponent(userId) + '" data-link>' + esc(t('dash.recentLink')) + '</a>' +
    '</div>' +
    (recent.length
      ? recent.map(recentRow).join('')
      : emptyState({
          icon: 'statement',
          title: t('dash.emptyRecent'),
          action: '<a class="btn btn-outline btn-sm" href="/paiements/nouveau" data-link>' + esc(t('dash.firstPayment')) + '</a>'
        })) +
  '</div>';

  const shortcuts = '<div class="card" data-rise>' +
    '<div class="card-head"><h2>' + esc(t('dash.shortcuts')) + '</h2></div>' +
    '<a class="shortcut" href="/paiements/nouveau" data-link>' +
      '<span class="ico">' + icon('walletCard') + '</span>' +
      '<span class="txt"><strong>' + esc(t('dash.shortcutPayTitle')) + '</strong><span>' + esc(t('dash.shortcutPayDesc')) + '</span></span>' +
      '<span class="chev">' + icon('chevronRight') + '</span>' +
    '</a>' +
    '<a class="shortcut" href="/utilisateurs/' + encodeURIComponent(userId) + '" data-link>' +
      '<span class="ico">' + icon('statement') + '</span>' +
      '<span class="txt"><strong>' + esc(t('dash.shortcutHistoryTitle')) + '</strong><span>' + esc(t('dash.shortcutHistoryDesc')) + '</span></span>' +
      '<span class="chev">' + icon('chevronRight') + '</span>' +
    '</a>' +
    '<a class="shortcut" href="/utilisateurs" data-link>' +
      '<span class="ico">' + icon('users') + '</span>' +
      '<span class="txt"><strong>' + esc(t('dash.shortcutUsersTitle')) + '</strong><span>' + esc(t('dash.shortcutUsersDesc')) + '</span></span>' +
      '<span class="chev">' + icon('chevronRight') + '</span>' +
    '</a>' +
  '</div>';

  return {
    title: t('dash.title'),
    crumbs,
    html: hero + stats + '<div class="dash-grid">' + recentCard + shortcuts + '</div>'
  };
}
