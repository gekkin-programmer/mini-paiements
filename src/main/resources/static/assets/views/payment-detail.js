import * as api from '../api.js';
import * as store from '../store.js';
import { t } from '../i18n.js';
import {
  esc, icon, fmtNumber, fmtDate, statusPill, toast, copyText
} from '../ui.js';

export default async function paymentDetail(params) {
  const payment = await api.getPayment(params.reference);
  await store.loadUsers();

  const user = store.findUser(payment.userId);
  const userName = user ? user.name : payment.userId.slice(0, 8);
  const isPending = payment.status === 'PENDING';
  const isOk = payment.status === 'COMPLETED';
  const isBad = payment.status === 'REJECTED' || payment.status === 'FAILED';
  const userHref = '/utilisateurs/' + encodeURIComponent(payment.userId);

  const failure = (payment.failureCode || payment.failureMessage)
    ? '<div class="alert error">' + icon('alertTriangle') +
        '<div class="grow"><strong>' + esc(t('detail.failure')) + '</strong>' +
        '<div>' + esc(payment.failureMessage || '—') + '</div>' +
        (payment.failureCode ? '<div class="meta"><span class="mono">' + esc(payment.failureCode) + '</span></div>' : '') +
        '</div></div>'
    : '';

  const timeline = '<div class="card" style="margin-top:12px" data-rise>' +
    '<div class="card-head"><h2>' + esc(t('detail.timeline')) + '</h2>' + statusPill(payment.status) + '</div>' +
    '<ul class="timeline">' +
      '<li class="done"><span class="dot"></span>' +
        '<div class="t">' + esc(t('detail.stepCreated')) + '</div>' +
        '<div class="d">' + esc(fmtDate(payment.createdAt)) + ' · ' + esc(t('detail.stepCreatedDesc')) + '</div>' +
      '</li>' +
      '<li class="' + (isPending ? 'current' : (isOk ? 'done' : 'bad')) + '"><span class="dot"></span>' +
        '<div class="t">' + esc(isPending ? t('detail.stepProcessing') : t('detail.stepDone')) + '</div>' +
        '<div class="d">' +
          (isPending
            ? esc(t('detail.stepProcessingDesc'))
            : esc(t('detail.stepDoneDesc', { status: t('status.' + payment.status) }))) +
          (isPending ? '' : ' · ' + esc(fmtDate(payment.updatedAt))) +
        '</div>' +
      '</li>' +
    '</ul>' +
  '</div>';

  const html = '<section data-rise>' +
    '<a class="back-link" href="/paiements" data-link>' + icon('arrowLeft') + esc(t('common.back')) + '</a>' +

    '<div class="card" data-rise>' +
      '<div class="detail-hero">' +
        '<div class="left">' +
          '<div class="topline">' +
            '<span class="ref muted">' + esc(payment.reference) + '</span>' +
          '</div>' +
          '<div class="amount">' + esc(fmtNumber(payment.amount)) +
            '<span class="cur">' + esc(t('common.currency')) + '</span>' +
          '</div>' +
          '<div class="meta">' +
            '<span>' + esc(t('common.user')) + ' : <a href="' + userHref + '" data-link>' + esc(userName) + '</a></span>' +
            '<span>' + esc(t('detail.created')) + ' : ' + esc(fmtDate(payment.createdAt)) + '</span>' +
            '<span>' + esc(t('detail.updated')) + ' : ' + esc(fmtDate(payment.updatedAt)) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="side">' +
          '<button class="btn btn-outline btn-sm" type="button" id="copy-ref">' + icon('copy') + esc(t('detail.copyRef')) + '</button>' +
          '<a class="btn btn-primary btn-sm" href="/paiements/nouveau" data-link>' + icon('card') + esc(t('nav.newPayment')) + '</a>' +
        '</div>' +
      '</div>' +
      '<div class="kv" style="border-top:1px solid var(--border)">' +
        '<div><div class="k">' + esc(t('detail.description')) + '</div><div class="v">' +
          esc(payment.description || t('detail.noDescription')) + '</div></div>' +
        '<div><div class="k">' + esc(t('common.id')) + '</div><div class="v mono" style="font-size:11.5px">' +
          esc(payment.id) + '</div></div>' +
        '<div><div class="k">' + esc(t('common.status')) + '</div><div class="v">' + statusPill(payment.status) + '</div></div>' +
      '</div>' +
      '<details class="raw">' +
        '<summary>' + icon('code') + esc(t('detail.raw')) + '</summary>' +
        '<pre>' + esc(JSON.stringify(payment, null, 2)) + '</pre>' +
      '</details>' +
    '</div>' +

    (isBad && failure ? '<div style="margin-top:12px" data-rise>' + failure + '</div>' : '') +
    timeline +
    '</section>';

  function mount(container) {
    const copyBtn = container.querySelector('#copy-ref');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyText(payment.reference)
          .then(() => toast('ok', t('detail.copiedToast')))
          .catch(() => {});
      });
    }
  }

  return {
    title: payment.reference,
    crumbs: [{ label: t('nav.payments'), href: '/paiements' }, { label: payment.reference }],
    html,
    mount
  };
}
