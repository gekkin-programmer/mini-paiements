import * as api from '../api.js';
import * as store from '../store.js';
import { t } from '../i18n.js';
import {
  esc, icon, fmtAmount, statusPill, toast, emptyState
} from '../ui.js';

function newKey() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'pay-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function successBlock(payment, replayed) {
  const user = store.findUser(payment.userId);
  const href = '/paiements/' + encodeURIComponent(payment.reference);
  return '<div class="card" data-rise>' +
    '<div class="card-head">' +
      '<h2>' + esc(t('new.successTitle')) + '</h2>' + statusPill(payment.status) +
    '</div>' +
    '<div class="card-pad">' +
      '<div class="alert success">' + icon('checkCircle') +
        '<div class="grow"><strong>' + esc(t('new.successText')) + '</strong></div>' +
      '</div>' +
      (replayed ? '<div class="alert info" style="margin-top:10px">' + icon('info') +
        '<div class="grow"><strong>' + esc(t('new.replayTitle')) + '</strong><div class="muted">' +
        esc(t('new.replayText')) + '</div></div></div>' : '') +
      '<div class="kv" style="margin-top:14px">' +
        '<div><div class="k">' + esc(t('common.reference')) + '</div><div class="v mono">' +
          '<a class="ref" href="' + href + '" data-link>' + esc(payment.reference) + '</a></div></div>' +
        '<div><div class="k">' + esc(t('common.amount')) + '</div><div class="v mono">' +
          esc(fmtAmount(payment.amount)) + '</div></div>' +
        '<div><div class="k">' + esc(t('common.user')) + '</div><div class="v">' +
          esc(user ? user.name : payment.userId.slice(0, 8)) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:14px">' +
        '<a class="btn btn-outline btn-sm" href="' + href + '" data-link>' +
          esc(t('new.viewDetail')) + icon('arrowUpRight') +
        '</a>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function errorBlock(error) {
  const data = error.data || {};
  const isRejected = error.status === 422 || data.code === 'INSUFFICIENT_FUNDS';
  const isConflict = error.status === 409 || data.code === 'IDEMPOTENCY_CONFLICT';
  const title = isRejected ? t('new.rejectedTitle')
    : (error.status >= 500 ? t('new.failedTitle') : t('errors.title'));
  const detail = data.detail || data.title || (error.status === 0 ? t('errors.network') : t('errors.generic'));
  const link = data.reference
    ? '<div style="margin-top:10px"><a class="btn btn-outline btn-xs" href="/paiements/' +
      encodeURIComponent(data.reference) + '" data-link>' + esc(t('new.viewDetail')) + '</a></div>'
    : '';
  return '<div class="card" data-rise><div class="card-pad">' +
    '<div class="alert ' + (isRejected ? 'info' : 'error') + '">' +
      icon(isRejected ? 'info' : 'alertTriangle') +
      '<div class="grow"><strong>' + esc(title) + '</strong>' +
        '<div>' + esc(detail) + '</div>' +
        link +
      '</div>' +
    '</div>' +
  '</div></div>';
}

export default async function paymentNew() {
  await store.loadUsers();
  const users = store.peekUsers();

  const head = '<div class="section-head"><span class="hairline"></span>' +
    '<span class="pill-head">' + esc(t('new.title')) + '</span><span class="hairline"></span></div>' +
    '<p class="section-sub">' + esc(t('new.sub')) + '</p>';

  if (!users.length) {
    return {
      title: t('new.title'),
      crumbs: [{ label: t('nav.payments'), href: '/paiements' }, { label: t('new.title') }],
      html: '<section data-rise>' + head + '<div class="card">' + emptyState({
        icon: 'users',
        title: t('dash.noUserTitle'),
        text: t('dash.noUserText'),
        action: '<a class="btn btn-primary btn-sm" href="/utilisateurs" data-link>' + esc(t('dash.noUserCta')) + '</a>'
      }) + '</div></section>'
    };
  }

  const requested = new URLSearchParams(window.location.search).get('user');
  const current = store.getCurrentUserId();
  const selected = users.find((user) => user.id === requested) ? requested
    : (users.find((user) => user.id === current) ? current : users[0].id);

  const html = '<section data-rise>' + head +
    '<div class="card narrow" data-rise><div class="card-pad">' +
      '<form id="pay-form" novalidate>' +
        '<div class="field">' +
          '<label for="pay-amount">' + esc(t('new.amountLabel')) + '</label>' +
          '<div class="input-wrap">' +
            '<span class="input-suffix">' + esc(t('common.currency')) + '</span>' +
            '<input id="pay-amount" class="mono" inputmode="numeric" autocomplete="off" placeholder="30000">' +
          '</div>' +
          '<span class="error-text hidden" id="pay-amount-error">' + esc(t('new.invalidAmount')) + '</span>' +
        '</div>' +
        '<div class="field">' +
          '<label for="pay-description">' + esc(t('new.description')) + ' <span class="muted">(' + esc(t('common.optional')) + ')</span></label>' +
          '<input id="pay-description" maxlength="255" autocomplete="off">' +
        '</div>' +
        '<div class="form-actions">' +
          '<button class="btn btn-primary" type="submit" id="pay-submit">' + icon('card') + '<span>' + esc(t('new.pay')) + '</span></button>' +
          '<button class="btn btn-outline" type="button" id="pay-replay" disabled>' + icon('refresh') + esc(t('new.replay')) + '</button>' +
        '</div>' +
      '</form>' +
    '</div></div>' +
    '<div id="pay-result" class="stack narrow" style="margin-top:12px"></div>' +
    '</section>';

  function mount(container) {
    const form = container.querySelector('#pay-form');
    const amountEl = container.querySelector('#pay-amount');
    const descEl = container.querySelector('#pay-description');
    const amountError = container.querySelector('#pay-amount-error');
    const submitBtn = container.querySelector('#pay-submit');
    const replayBtn = container.querySelector('#pay-replay');
    const resultEl = container.querySelector('#pay-result');
    const submitLabel = submitBtn.querySelector('span');

    let lastSent = null;
    let key = newKey();
    let busy = false;



    function setBusy(next) {
      busy = next;
      submitBtn.disabled = next;
      submitLabel.textContent = next ? t('new.paying') : t('new.pay');
      replayBtn.disabled = next || !lastSent;
      form.setAttribute('aria-busy', next ? 'true' : 'false');
    }

    async function send(payload, key, replayed) {
      if (busy) return;
      setBusy(true);
      try {
        const payment = await api.createPayment(payload, key);
        lastSent = { payload, key };
        key = newKey();
        resultEl.innerHTML = successBlock(payment, replayed);
        toast('ok', t('new.successTitle'));
        store.invalidateUsers();
        store.loadUsers(true).catch(() => {});
      } catch (error) {
        resultEl.innerHTML = errorBlock(error);
        toast('err', t('errors.title'));
      } finally {
        setBusy(false);
      }
    }

    amountEl.addEventListener('input', () => {
      amountEl.classList.remove('invalid');
      amountError.classList.add('hidden');
    });

    replayBtn.addEventListener('click', () => {
      if (!lastSent) return;
      send(lastSent.payload, lastSent.key, true);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amountRaw = amountEl.value.trim();
      amountEl.classList.remove('invalid');
      amountError.classList.add('hidden');

      if (!/^\d+$/.test(amountRaw) || Number(amountRaw) <= 0) {
        amountEl.classList.add('invalid');
        amountError.classList.remove('hidden');
        amountEl.focus();
        return;
      }

      const payload = {
        userId: selected,
        amount: Number(amountRaw),
        description: descEl.value.trim() || null
      };
      send(payload, key, false);
    });
  }

  return {
    title: t('new.title'),
    crumbs: [{ label: t('nav.payments'), href: '/paiements' }, { label: t('new.title') }],
    html,
    mount
  };
}
