import * as api from '../api.js';
import * as store from '../store.js';
import { t } from '../i18n.js';
import {
  esc, icon, avatar, fmtAmount, fmtDate, fmtNumber, statusPill, pager,
  skeletonTable, emptyState, toast, errorState
} from '../ui.js';

function historyRow(payment) {
  const href = '/paiements/' + encodeURIComponent(payment.reference);
  return '<tr>' +
    '<td data-label="' + esc(t('common.reference')) + '">' +
      '<a class="ref cell-link" href="' + href + '" data-link>' + esc(payment.reference) + '</a>' +
      (payment.description ? '<span class="sub">' + esc(payment.description) + '</span>' : '') +
    '</td>' +
    '<td class="num cell-amount" data-label="' + esc(t('common.amount')) + '">' + esc(fmtAmount(payment.amount)) + '</td>' +
    '<td data-label="' + esc(t('common.status')) + '">' + statusPill(payment.status) + '</td>' +
    '<td data-label="' + esc(t('common.date')) + '"><span class="muted">' + esc(fmtDate(payment.createdAt)) + '</span></td>' +
    '<td class="chev"><a href="' + href + '" data-link aria-label="' + esc(t('common.view')) + '">' + icon('chevronRight') + '</a></td>' +
  '</tr>';
}

export default async function userDetail(params) {
  const id = params.id;
  const [user, history] = await Promise.all([
    api.getUser(id),
    api.getUserPayments(id, { page: 0, size: 10 })
  ]);

  const isCurrent = store.getCurrentUserId() === user.id;

  const historyBlock = history.content && history.content.length
    ? '<table class="table"><thead><tr>' +
        '<th>' + esc(t('common.reference')) + '</th>' +
        '<th class="num">' + esc(t('common.amount')) + '</th>' +
        '<th>' + esc(t('common.status')) + '</th>' +
        '<th>' + esc(t('common.date')) + '</th>' +
        '<th></th>' +
      '</tr></thead><tbody>' + history.content.map(historyRow).join('') + '</tbody></table>'
    : emptyState({
        icon: 'statement',
        title: t('user.historyEmpty'),
        text: t('user.historyEmptyText'),
        action: '<a class="btn btn-outline btn-sm" href="/paiements/nouveau?user=' + encodeURIComponent(user.id) + '" data-link>' +
          esc(t('dash.firstPayment')) + '</a>'
      });

  const html = '<section data-rise>' +
    '<a class="back-link" href="/utilisateurs" data-link>' + icon('arrowLeft') + esc(t('common.back')) + '</a>' +

    '<div class="card" data-rise>' +
      '<div class="detail-hero">' +
        '<div class="left" style="gap:12px">' +
          '<div style="display:flex;align-items:center;gap:14px;min-width:0">' +
            avatar(user.name, 'lg') +
            '<div style="min-width:0">' +
              '<h1 style="font-size:24px;font-weight:600;letter-spacing:-.03em;line-height:1.2;overflow:hidden;text-overflow:ellipsis">' + esc(user.name) + '</h1>' +
              '<div class="ref muted" style="margin-top:3px">' + esc(user.id) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="amount" style="margin-top:10px">' + esc(fmtNumber(user.balance)) +
            '<span class="cur">' + esc(t('common.currency')) + '</span>' +
            '<span class="muted" style="font-family:var(--font-sans);font-size:11px;font-weight:500;letter-spacing:0;margin-left:8px">' +
              esc(t('user.balance')) + '</span>' +
          '</div>' +
          '<div class="meta">' + esc(t('dash.since', { date: fmtDate(user.createdAt) })) + '</div>' +
        '</div>' +
        '<div class="side">' +
          '<a class="btn btn-primary btn-sm" href="/paiements/nouveau?user=' + encodeURIComponent(user.id) + '" data-link>' +
            icon('card') + esc(t('user.pay')) +
          '</a>' +
          (isCurrent
            ? '<span class="chip">' + icon('checkCircle') + esc(t('user.isCurrent')) + '</span>'
            : '<button class="btn btn-outline btn-sm" type="button" id="set-current">' + esc(t('user.setCurrent')) + '</button>') +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="card table-card" style="margin-top:12px" data-rise>' +
      '<div class="card-head">' +
        '<h2>' + esc(t('user.history')) + '</h2>' +
        '<span class="chip">' + esc(t('user.paymentsCount', { count: history.totalElements })) + '</span>' +
      '</div>' +
      '<div id="history-body">' + historyBlock + '</div>' +
      '<div id="history-pager">' + pager(history) + '</div>' +
    '</div>' +
    '</section>';

  function mount(container) {
    const currentBtn = container.querySelector('#set-current');
    if (currentBtn) {
      currentBtn.addEventListener('click', () => {
        store.setCurrentUserId(user.id);
        toast('ok', t('user.currentToast', { name: user.name }));
      });
    }

    const body = container.querySelector('#history-body');
    const pagerEl = container.querySelector('#history-pager');
    let page = 0;

    function bindPager(data) {
      pagerEl.innerHTML = data ? pager(data) : '';
      pagerEl.querySelectorAll('[data-page]').forEach((button) => {
        button.addEventListener('click', () => {
          if (button.disabled) return;
          page += button.dataset.page === 'next' ? 1 : -1;
          loadHistory();
        });
      });
    }

    async function loadHistory() {
      body.innerHTML = skeletonTable(4);
      pagerEl.innerHTML = '';
      try {
        const data = await api.getUserPayments(user.id, { page, size: 10 });
        body.innerHTML = data.content.length
          ? '<table class="table"><thead><tr>' +
              '<th>' + esc(t('common.reference')) + '</th>' +
              '<th class="num">' + esc(t('common.amount')) + '</th>' +
              '<th>' + esc(t('common.status')) + '</th>' +
              '<th>' + esc(t('common.date')) + '</th><th></th>' +
            '</tr></thead><tbody>' + data.content.map(historyRow).join('') + '</tbody></table>'
          : emptyState({ icon: 'statement', title: t('user.historyEmpty'), text: t('user.historyEmptyText') });
        bindPager(data);
      } catch (error) {
        body.innerHTML = '<div class="card-pad">' + errorState(error) + '</div>';
        pagerEl.innerHTML = '';
      }
    }

    bindPager(history);
  }

  return {
    title: user.name,
    crumbs: [{ label: t('nav.users'), href: '/utilisateurs' }, { label: user.name }],
    html,
    mount
  };
}
