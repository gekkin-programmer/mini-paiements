import * as api from '../api.js';
import * as store from '../store.js';
import { t } from '../i18n.js';
import { navigate } from '../router.js';
import {
  esc, icon, identity, fmtAmount, fmtDate, debounce, skeletonTable, pager,
  emptyState, toast, problemBody, errorState
} from '../ui.js';

export default async function users() {
  await store.loadUsers();

  const html = '<section data-rise>' +
    '<div class="section-head"><span class="hairline"></span>' +
    '<span class="pill-head">' + esc(t('users.title')) + '</span><span class="hairline"></span></div>' +
    '<p class="section-sub">' + esc(t('users.sub')) + '</p>' +

    '<details class="card create-card" id="user-create">' +
      '<summary><span>' + esc(t('users.create')) + '</span>' +
        '<span class="spacer"></span>' + icon('chevronDown', 'chev') +
      '</summary>' +
      '<div class="card-pad">' +
        '<form id="user-form" novalidate>' +
          '<div class="field">' +
            '<label for="user-name">' + esc(t('users.name')) + '</label>' +
            '<input id="user-name" name="name" maxlength="120" autocomplete="off" placeholder="brayan harry">' +
          '</div>' +
          '<div class="field">' +
            '<label for="user-balance">' + esc(t('users.initialBalance')) + '</label>' +
            '<div class="input-wrap">' +
              '<span class="input-suffix">' + esc(t('common.currency')) + '</span>' +
              '<input id="user-balance" inputmode="numeric" autocomplete="off" placeholder="100000" class="mono">' +
            '</div>' +
          '</div>' +
          '<div id="user-form-error"></div>' +
          '<div class="form-actions">' +
            '<button class="btn btn-primary" type="submit">' + icon('plus') + '<span>' + esc(t('users.createCta')) + '</span></button>' +
          '</div>' +
        '</form>' +
      '</div>' +
    '</details>' +

    '<div class="toolbar">' +
      '<div class="input-wrap search">' +
        '<span class="input-icon">' + icon('search') + '</span>' +
        '<input id="users-search" autocomplete="off" placeholder="' + esc(t('users.searchPlaceholder')) + '" aria-label="' + esc(t('common.search')) + '">' +
      '</div>' +
      '<span class="count" id="users-count"></span>' +
    '</div>' +

    '<div class="card table-card">' +
      '<div id="users-table">' + skeletonTable(5) + '</div>' +
      '<div id="users-pager"></div>' +
    '</div>' +
    '</section>';

  function mount(container) {
    const tableEl = container.querySelector('#users-table');
    const pagerEl = container.querySelector('#users-pager');
    const countEl = container.querySelector('#users-count');
    const searchEl = container.querySelector('#users-search');
    const form = container.querySelector('#user-form');
    const nameEl = container.querySelector('#user-name');
    const balanceEl = container.querySelector('#user-balance');
    const formError = container.querySelector('#user-form-error');
    const submitBtn = form.querySelector('button[type="submit"]');

    let page = 0;
    let query = '';

    function paint(data) {
      countEl.textContent = t('users.count', { count: data.totalElements });
      if (!data.content || !data.content.length) {
        tableEl.innerHTML = emptyState({
          icon: 'users',
          title: t('users.empty'),
          text: t('users.emptyText'),
          action: '<button class="btn btn-outline btn-sm" type="button" data-open-create>' + esc(t('users.create')) + '</button>'
        });
        pagerEl.innerHTML = '';
        const opener = tableEl.querySelector('[data-open-create]');
        if (opener) {
          opener.addEventListener('click', () => {
            const details = container.querySelector('#user-create');
            details.open = true;
            nameEl.focus();
          });
        }
        return;
      }

      const rows = data.content.map((user) => {
        const href = '/utilisateurs/' + encodeURIComponent(user.id);
        return '<tr>' +
          '<td data-label="' + esc(t('common.user')) + '">' +
            '<a class="cell-link" href="' + href + '" data-link>' + identity(user.name, user.id) + '</a>' +
          '</td>' +
          '<td class="num cell-amount" data-label="' + esc(t('users.balance')) + '">' +
            esc(fmtAmount(user.balance)) +
          '</td>' +
          '<td data-label="' + esc(t('users.created')) + '">' +
            '<span class="muted">' + esc(fmtDate(user.createdAt)) + '</span>' +
          '</td>' +
          '<td class="chev"><a href="' + href + '" data-link aria-label="' + esc(t('users.open')) + '">' + icon('chevronRight') + '</a></td>' +
        '</tr>';
      }).join('');

      tableEl.innerHTML = '<table class="table">' +
        '<thead><tr>' +
          '<th>' + esc(t('common.user')) + '</th>' +
          '<th class="num">' + esc(t('users.balance')) + '</th>' +
          '<th>' + esc(t('users.created')) + '</th>' +
          '<th></th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody></table>';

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
        const data = await api.getUsers({ page, size: 10, q: query });
        paint(data);
      } catch (error) {
        tableEl.innerHTML = '<div class="card-pad">' + errorState(error) + '</div>';
      }
    }

    searchEl.addEventListener('input', debounce(() => {
      query = searchEl.value.trim();
      page = 0;
      load();
    }, 250));

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      formError.innerHTML = '';
      nameEl.classList.remove('invalid');
      balanceEl.classList.remove('invalid');

      const name = nameEl.value.trim();
      const rawBalance = balanceEl.value.trim();

      if (!name) {
        nameEl.classList.add('invalid');
        formError.innerHTML = '<div class="error-text" style="margin-bottom:12px">' + esc(t('common.required')) + '</div>';
        nameEl.focus();
        return;
      }
      if (!/^\d+$/.test(rawBalance)) {
        balanceEl.classList.add('invalid');
        formError.innerHTML = '<div class="error-text" style="margin-bottom:12px">' + esc(t('new.invalidAmount')) + '</div>';
        balanceEl.focus();
        return;
      }

      submitBtn.disabled = true;
      try {
        const created = await api.createUser({ name, initialBalance: Number(rawBalance) });
        store.invalidateUsers();
        await store.loadUsers(true);
        toast('ok', t('users.createdToast', { name: created.name }));
        navigate('/utilisateurs/' + encodeURIComponent(created.id));
      } catch (error) {
        formError.innerHTML = '<div class="alert error" style="margin-bottom:12px">' + icon('alertTriangle') +
          '<div class="grow"><strong>' + esc(t('errors.title')) + '</strong>' +
          '<div>' + esc((error.data && (error.data.detail || error.data.title)) || t('errors.generic')) + '</div>' +
          problemBody(error.data) + '</div></div>';
        submitBtn.disabled = false;
      }
    });

    load();
  }

  return {
    title: t('users.title'),
    crumbs: [{ label: t('nav.users') }],
    html,
    mount
  };
}
