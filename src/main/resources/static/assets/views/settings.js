import * as store from '../store.js';
import { getLang, setLang, t } from '../i18n.js';
import { esc, icon, toast } from '../ui.js';

const LINKS = [
  { href: '/swagger-ui.html', icon: 'code', titleKey: 'settings.swagger', descKey: 'settings.swaggerDesc' },
  { href: '/v3/api-docs', icon: 'external', titleKey: 'settings.api', descKey: 'settings.apiDesc' },
  { href: '/h2-console', icon: 'database', titleKey: 'settings.h2', descKey: 'settings.h2Desc' }
];

export default async function settings() {
  await store.loadUsers();
  const users = store.peekUsers();
  const current = store.getCurrentUserId();
  const theme = store.getTheme();
  const lang = getLang();

  const options = users.length
    ? users.map((user) =>
        '<option value="' + esc(user.id) + '"' + (user.id === current ? ' selected' : '') + '>' +
          esc(user.name) + '</option>'
      ).join('')
    : '<option value="">' + esc(t('dash.noUserTitle')) + '</option>';

  const links = LINKS.map((link) =>
    '<a class="shortcut" href="' + link.href + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="ico">' + icon(link.icon) + '</span>' +
      '<span class="txt"><strong>' + esc(t(link.titleKey)) + '</strong><span>' + esc(t(link.descKey)) + '</span></span>' +
      '<span class="chev">' + icon('external') + '</span>' +
    '</a>'
  ).join('');

  const html = '<section data-rise>' +
    '<div class="section-head"><span class="hairline"></span>' +
    '<span class="pill-head">' + esc(t('settings.title')) + '</span><span class="hairline"></span></div>' +
    '<p class="section-sub">' + esc(t('settings.sub')) + '</p>' +

    '<div class="stack narrow" style="margin:0 auto">' +

      '<div class="card" data-rise>' +
        '<div class="card-head"><h2>' + esc(t('settings.currentUser')) + '</h2></div>' +
        '<div class="card-pad">' +
          '<select id="settings-user"' + (users.length ? '' : ' disabled') + '>' + options + '</select>' +
          '<p class="help" style="margin-top:8px">' + esc(t('settings.currentUserHint')) + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="card" data-rise>' +
        '<div class="card-head"><h2>' + esc(t('settings.appearance')) + '</h2></div>' +
        '<div class="card-pad">' +
          '<div class="segmented" role="group" aria-label="' + esc(t('settings.appearance')) + '">' +
            '<button type="button" data-theme-value="light" class="' + (theme === 'light' ? 'active' : '') + '">' +
              icon('sun') + ' ' + esc(t('settings.light')) + '</button>' +
            '<button type="button" data-theme-value="dark" class="' + (theme === 'dark' ? 'active' : '') + '">' +
              icon('moon') + ' ' + esc(t('settings.dark')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card" data-rise>' +
        '<div class="card-head"><h2>' + esc(t('settings.language')) + '</h2></div>' +
        '<div class="card-pad">' +
          '<div class="segmented" role="group" aria-label="' + esc(t('settings.language')) + '">' +
            '<button type="button" data-lang-value="fr" class="' + (lang === 'fr' ? 'active' : '') + '">Français</button>' +
            '<button type="button" data-lang-value="en" class="' + (lang === 'en' ? 'active' : '') + '">English</button>' +
          '</div>' +
          '<p class="help" style="margin-top:8px">' + esc(t('settings.languageHint')) + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="card" data-rise>' +
        '<div class="card-head"><h2>' + esc(t('settings.links')) + '</h2>' +
          '<span class="hint">' + esc(t('settings.linksHint')) + '</span></div>' +
        links +
      '</div>' +

    '</div>' +
    '</section>';

  function mount(container) {
    const userSelect = container.querySelector('#settings-user');
    if (userSelect && !userSelect.disabled) {
      userSelect.addEventListener('change', () => {
        store.setCurrentUserId(userSelect.value);
        toast('ok', t('common.saved'));
      });
    }

    const themeButtons = container.querySelectorAll('[data-theme-value]');
    themeButtons.forEach((button) => {
      button.addEventListener('click', () => {
        store.setTheme(button.dataset.themeValue);
        themeButtons.forEach((other) => other.classList.toggle('active', other === button));
        toast('ok', t('common.saved'));
      });
    });

    container.querySelectorAll('[data-lang-value]').forEach((button) => {
      button.addEventListener('click', () => {
        setLang(button.dataset.langValue);
      });
    });
  }

  return {
    title: t('settings.title'),
    crumbs: [{ label: t('nav.settings') }],
    html,
    mount
  };
}
