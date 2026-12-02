import * as api from '../api.js';
import * as store from '../store.js';
import { t } from '../i18n.js';
import {
  esc, icon, identity, fmtAmount, fmtDate, debounce, skeletonTable, pager,
  emptyState, statusPill, errorState, shortId
} from '../ui.js';

const STATUSES = ['COMPLETED', 'PENDING', 'REJECTED', 'FAILED'];

export default async function payments() {
  await store.loadUsers();

  const options = '<option value="">' + esc(t('common.all')) + '</option>' +
    STATUSES.map((status) =>
      '<option value="' + status + '">' + esc(t('status.' + status)) + '</option>'
    ).join('');

  const html = '<section data-rise>' +
    '<div class="section-head"><span class="hairline"></span>' +
    '<span class="pill-head">' + esc(t('payments.title')) + '</span><span class="hairline"></span></div>' +
    '<p class="section-sub">' + esc(t('payments.sub')) + '</p>' +

    '<div class="toolbar">' +
      '<select id="payments-status" aria-label="' + esc(t('payments.filterStatus')) + '">' + options + '</select>' +
      '<div class="input-wrap search">' +
        '<span class="input-icon">' + icon('search') + '</span>' +
        '<input id="payments-search" autocomplete="off" placeholder="' + esc(t('payments.searchPlaceholder')) + '" aria-label="' + esc(t('common.search')) + '">' +
      '</div>' +
      '<span class="count" id="payments-count"></span>' +
    '</div>' +

    '<div class="card table-card">' +
      '<div id="payments-table">' + skeletonTable(6) + '</div>' +
      '<div id="payments-pager"></div>' +
    '</div>' +
    '</section>';

  function mount(container) {
    const tableEl = container.querySelector('#payments-table');
    const pagerEl = container.querySelector('#payments-pager');
    const countEl = container.querySelector('#payments-count');
    const statusEl = container.querySelector('#payments-status');
    const searchEl = container.querySelector('#payments-search');

    let page = 0;
    let status = '';
    let query = '';

    function row(payment) {
      const user = store.findUser(payment.userId);
      const name = user ? user.name : shortId(payment.userId);
      const href = '/paiements/' + encodeURIComponent(payment.reference);
      const userHref = '/utilisateurs/' + encodeURIComponent(payment.userId);
      return '<tr>' +
        '<td data-label="' + esc(t('common.reference')) + '">' +
          '<a class="ref cell-link" href="' + href + '" data-link>' + esc(payment.reference) + '</a>' +
          (payment.description ? '<span class="sub">' + esc(payment.description) + '</span>' : '') +
        '</td>' +
        '<td data-label="' + esc(t('payments.userColumn')) + '">' +
          '<a class="cell-link" href="' + userHref + '" data-link>' + identity(name, payment.userId) + '</a>' +
        '</td>' +
        '<td class="num cell-amount" data-label="' + esc(t('common.amount')) + '">' + esc(fmtAmount(payment.amount)) + '</td>' +
        '<td data-label="' + esc(t('common.status')) + '">' + statusPill(payment.status) + '</td>' +
        '<td data-label="' + esc(t('common.date')) + '"><span class="muted">' + esc(fmtDate(payment.createdAt)) + '</span></td>' +
        '<td class="chev"><a href="' + href + '" data-link aria-label="' + esc(t('common.view')) + '">' + icon('chevronRight') + '</a></td>' +
      '</tr>';
    }

    function paint(data) {
      countEl.textContent = t('payments.count', { count: data.totalElements });
      if (!data.content || !data.content.length) {
        tableEl.innerHTML = emptyState({
          icon: 'statement',
          title: t('payments.empty'),
          text: t('payments.emptyText')
        });
        pagerEl.innerHTML = '';
        return;
      }
      tableEl.innerHTML = '<table class="table">' +
        '<thead><tr>' +
          '<th>' + esc(t('common.reference')) + '</th>' +
          '<th>' + esc(t('payments.userColumn')) + '</th>' +
          '<th class="num">' + esc(t('common.amount')) + '</th>' +
          '<th>' + esc(t('common.status')) + '</th>' +
          '<th>' + esc(t('common.date')) + '</th>' +
          '<th></th>' +
        '</tr></thead>' +
        '<tbody>' + data.content.map(row).join('') + '</tbody></table>';

      pagerEl.innerHTML = pager(data);
      pagerEl.querySelectorAll('[data-page]').forEach((button) => {
        button.addEventListener('click', () => {
          if (button.disabled) return;
          page += button.dataset.page === 'next' ? 1 : -1;
          load();
        });
      });
    }

    async function load() {
      tableEl.innerHTML = skeletonTable(6);
      pagerEl.innerHTML = '';
      try {
        const data = await api.getPayments({ status, q: query, page, size: 10 });
        paint(data);
      } catch (error) {
        tableEl.innerHTML = '<div class="card-pad">' + errorState(error) + '</div>';
      }
    }

    statusEl.addEventListener('change', () => {
      status = statusEl.value;
      page = 0;
      load();
    });

    searchEl.addEventListener('input', debounce(() => {
      query = searchEl.value.trim();
      page = 0;
      load();
    }, 250));

    load();
  }

  return {
    title: t('payments.title'),
    crumbs: [{ label: t('nav.payments') }],
    html,
    mount
  };
}
