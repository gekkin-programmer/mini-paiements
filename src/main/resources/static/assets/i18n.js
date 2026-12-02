const DICT = {
  fr: {
    common: {
      appName: 'Mini Paiements',
      balance: 'Solde disponible',
      amount: 'Montant',
      currency: 'FCFA',
      date: 'Date',
      status: 'Statut',
      reference: 'Référence',
      user: 'Utilisateur',
      page: 'Page {{page}} sur {{total}}',
      prev: 'Précédent',
      next: 'Suivant',
      loading: 'Chargement…',
      retry: 'Réessayer',
      copy: 'Copier',
      copied: 'Copié',
      back: 'Retour',
      details: 'Détails',
      all: 'Tous',
      search: 'Rechercher',
      view: 'Voir',
      create: 'Créer',
      optional: 'facultatif',
      id: 'Identifiant',
      none: '—',
      saved: 'Préférences enregistrées.',
      required: 'Champ obligatoire.'
    },
    nav: {
      home: 'Accueil',
      dashboard: 'Tableau de bord',
      users: 'Utilisateurs',
      payments: 'Paiements',
      newPayment: 'Nouveau paiement',
      settings: 'Paramètres'
    },
    shell: {
      currentUser: 'Compte courant',
      language: 'Langue',
      theme: 'Apparence'
    },
    status: {
      COMPLETED: 'Réussi',
      PENDING: 'En cours',
      REJECTED: 'Rejeté',
      FAILED: 'Échec'
    },
    dash: {
      title: 'Tableau de bord',
      greeting: 'Bonjour, {{name}}.',
      greetingAnon: 'Bienvenue.',
      lede: 'Voici l’état de votre compte en temps réel.',
      statBalance: 'Solde disponible',
      statPayments: 'Paiements émis',
      statLast: 'Dernier paiement',
      recent: 'Dernières opérations',
      recentLink: 'Tout voir',
      shortcuts: 'Raccourcis',
      shortcutPayTitle: 'Effectuer un paiement',
      shortcutPayDesc: 'Débit idempotent, solde protégé.',
      shortcutHistoryTitle: 'Historique complet',
      shortcutHistoryDesc: 'Tous les paiements du compte.',
      shortcutUsersTitle: 'Changer d’utilisateur',
      shortcutUsersDesc: 'Basculer de compte en un clic.',
      noUserTitle: 'Aucun compte sélectionné',
      noUserText: 'Choisissez un utilisateur pour afficher son tableau de bord.',
      noUserCta: 'Choisir un utilisateur',
      emptyRecent: 'Aucun paiement pour l’instant.',
      firstPayment: 'Faire un premier paiement',
      since: 'Compte ouvert le {{date}}',
      seeUser: 'Voir le compte'
    },
    users: {
      title: 'Utilisateurs',
      sub: 'Créez un compte avec un solde initial, puis suivez son activité.',
      create: 'Nouvel utilisateur',
      createHint: 'Nom et solde initial',
      name: 'Nom',
      initialBalance: 'Solde initial',
      createCta: 'Créer l’utilisateur',
      searchPlaceholder: 'Rechercher par nom…',
      count: '{{count}} utilisateur(s)',
      created: 'Créé le',
      balance: 'Solde',
      open: 'Ouvrir le compte',
      createdToast: 'Utilisateur créé : {{name}}',
      empty: 'Aucun utilisateur ne correspond.',
      emptyText: 'Modifiez la recherche ou créez un compte.'
    },
    user: {
      balance: 'Solde disponible',
      setCurrent: 'Définir comme compte courant',
      isCurrent: 'Compte courant',
      pay: 'Effectuer un paiement',
      history: 'Historique des paiements',
      historyEmpty: 'Aucun paiement pour cet utilisateur.',
      historyEmptyText: 'Les paiements apparaîtront ici avec leur statut.',
      notFound: 'Utilisateur introuvable',
      notFoundText: 'Aucun compte ne correspond à cet identifiant.',
      currentToast: 'Compte courant : {{name}}',
      paymentsCount: '{{count}} paiement(s)'
    },
    payments: {
      title: 'Paiements',
      sub: 'Toutes les demandes, tous statuts confondus.',
      filterStatus: 'Statut',
      searchPlaceholder: 'Rechercher une référence…',
      count: '{{count}} paiement(s)',
      userColumn: 'Utilisateur',
      empty: 'Aucun paiement ne correspond à ces filtres.',
      emptyText: 'Modifiez le statut ou la recherche.'
    },
    new: {
      title: 'Nouveau paiement',
      sub: 'Débit atomique : soit tout est appliqué, soit rien. La clé d’idempotence empêche tout double débit.',
      user: 'Utilisateur',
      amountLabel: 'Montant',
      description: 'Description',
      keyLabel: 'Clé d’idempotence',
      keyHint: 'Même clé + même demande = même paiement, aucun second débit.',
      regenerate: 'Régénérer',
      pay: 'Payer',
      paying: 'Paiement…',
      replay: 'Rejouer la même demande',
      replayHint: 'Renvoyer la dernière demande avec la même clé.',
      available: 'Solde disponible : {{amount}}',
      invalidAmount: 'Saisissez un entier strictement positif (FCFA, sans décimales).',
      selectUser: 'Sélectionnez un utilisateur.',
      successTitle: 'Paiement effectué',
      successText: 'Le solde a été débité et le paiement est tracé.',
      rejectedTitle: 'Paiement rejeté',
      failedTitle: 'Paiement échoué',
      replayTitle: 'Rejeu détecté',
      replayText: 'Même clé : la demande n’a pas été débitée une seconde fois.',
      viewDetail: 'Voir le détail',
      newKey: 'Nouvelle clé',
      paidWith: 'Payé par {{name}}'
    },
    detail: {
      title: 'Détail du paiement',
      created: 'Créé le',
      updated: 'Mis à jour le',
      failure: 'Motif d’échec',
      timeline: 'Évolution',
      stepCreated: 'Demande enregistrée',
      stepCreatedDesc: 'Paiement persistant avant tout débit.',
      stepProcessing: 'Traitement en cours',
      stepProcessingDesc: 'Verrou du compte, débit et écriture au ledger.',
      stepDone: 'Traitement terminé',
      stepDoneDesc: 'Statut final : {{status}}.',
      stepFailed: 'Traitement en échec',
      copyRef: 'Copier la référence',
      copiedToast: 'Référence copiée.',
      raw: 'Données brutes',
      notFound: 'Paiement introuvable',
      notFoundText: 'Aucun paiement ne porte cette référence.',
      description: 'Description',
      noDescription: 'Aucune description',
      userLink: 'Voir le compte'
    },
    settings: {
      title: 'Paramètres',
      sub: 'Compte courant, apparence et accès technique.',
      currentUser: 'Compte courant',
      currentUserHint: 'Utilisé pour le tableau de bord et prérempli pour les paiements.',
      appearance: 'Apparence',
      light: 'Clair',
      dark: 'Sombre',
      language: 'Langue',
      languageHint: 'L’interface est disponible en français et en anglais.',
      links: 'Accès',
      linksHint: 'Documentation et outils de développement.',
      swagger: 'Swagger UI',
      swaggerDesc: 'Explorer et tester l’API.',
      h2: 'Console H2',
      h2Desc: 'Inspecter la base de données.',
      api: 'Spécification OpenAPI',
      apiDesc: 'Contrat JSON de l’API.'
    },
    errors: {
      title: 'Une erreur est survenue',
      network: 'Impossible de contacter l’API. Vérifiez que l’application est démarrée.',
      notFoundTitle: 'Introuvable',
      generic: 'La requête a échoué.',
      code: 'Code',
      available: 'Disponible',
      requested: 'Demandé',
      fields: 'Champs invalides'
    }
  },
  en: {
    common: {
      appName: 'Mini Payments',
      balance: 'Available balance',
      amount: 'Amount',
      currency: 'FCFA',
      date: 'Date',
      status: 'Status',
      reference: 'Reference',
      user: 'User',
      page: 'Page {{page}} of {{total}}',
      prev: 'Previous',
      next: 'Next',
      loading: 'Loading…',
      retry: 'Retry',
      copy: 'Copy',
      copied: 'Copied',
      back: 'Back',
      details: 'Details',
      all: 'All',
      search: 'Search',
      view: 'View',
      create: 'Create',
      optional: 'optional',
      id: 'ID',
      none: '—',
      saved: 'Preferences saved.',
      required: 'Required field.'
    },
    nav: {
      home: 'Home',
      dashboard: 'Dashboard',
      users: 'Users',
      payments: 'Payments',
      newPayment: 'New payment',
      settings: 'Settings'
    },
    shell: {
      currentUser: 'Active account',
      language: 'Language',
      theme: 'Appearance'
    },
    status: {
      COMPLETED: 'Succeeded',
      PENDING: 'Pending',
      REJECTED: 'Rejected',
      FAILED: 'Failed'
    },
    dash: {
      title: 'Dashboard',
      greeting: 'Hello, {{name}}.',
      greetingAnon: 'Welcome.',
      lede: 'A real-time view of your account.',
      statBalance: 'Available balance',
      statPayments: 'Payments made',
      statLast: 'Latest payment',
      recent: 'Recent activity',
      recentLink: 'View all',
      shortcuts: 'Shortcuts',
      shortcutPayTitle: 'Make a payment',
      shortcutPayDesc: 'Idempotent debit, protected balance.',
      shortcutHistoryTitle: 'Full history',
      shortcutHistoryDesc: 'Every payment on the account.',
      shortcutUsersTitle: 'Switch account',
      shortcutUsersDesc: 'Move between accounts in one click.',
      noUserTitle: 'No account selected',
      noUserText: 'Pick a user to see their dashboard.',
      noUserCta: 'Choose a user',
      emptyRecent: 'No payments yet.',
      firstPayment: 'Make a first payment',
      since: 'Account opened on {{date}}',
      seeUser: 'View account'
    },
    users: {
      title: 'Users',
      sub: 'Create an account with an opening balance and follow its activity.',
      create: 'New user',
      createHint: 'Name and opening balance',
      name: 'Name',
      initialBalance: 'Opening balance',
      createCta: 'Create user',
      searchPlaceholder: 'Search by name…',
      count: '{{count}} user(s)',
      created: 'Created',
      balance: 'Balance',
      open: 'Open account',
      createdToast: 'User created: {{name}}',
      empty: 'No user matches.',
      emptyText: 'Change the search or create an account.'
    },
    user: {
      balance: 'Available balance',
      setCurrent: 'Set as active account',
      isCurrent: 'Active account',
      pay: 'Make a payment',
      history: 'Payment history',
      historyEmpty: 'No payments for this user.',
      historyEmptyText: 'Payments will appear here with their status.',
      notFound: 'User not found',
      notFoundText: 'No account matches this identifier.',
      currentToast: 'Active account: {{name}}',
      paymentsCount: '{{count}} payment(s)'
    },
    payments: {
      title: 'Payments',
      sub: 'Every request, regardless of status.',
      filterStatus: 'Status',
      searchPlaceholder: 'Search a reference…',
      count: '{{count}} payment(s)',
      userColumn: 'User',
      empty: 'No payment matches these filters.',
      emptyText: 'Change the status or the search.'
    },
    new: {
      title: 'New payment',
      sub: 'Atomic debit: everything applies, or nothing does. The idempotency key rules out any double debit.',
      user: 'User',
      amountLabel: 'Amount',
      description: 'Description',
      keyLabel: 'Idempotency key',
      keyHint: 'Same key + same request = same payment, no second debit.',
      regenerate: 'Regenerate',
      pay: 'Pay',
      paying: 'Paying…',
      replay: 'Replay the same request',
      replayHint: 'Resend the last request with the same key.',
      available: 'Available balance: {{amount}}',
      invalidAmount: 'Enter a strictly positive integer (FCFA, no decimals).',
      selectUser: 'Select a user.',
      successTitle: 'Payment completed',
      successText: 'The balance was debited and the payment is recorded.',
      rejectedTitle: 'Payment rejected',
      failedTitle: 'Payment failed',
      replayTitle: 'Replay detected',
      replayText: 'Same key: the request was not debited twice.',
      viewDetail: 'View details',
      newKey: 'New key',
      paidWith: 'Paid by {{name}}'
    },
    detail: {
      title: 'Payment details',
      created: 'Created',
      updated: 'Updated',
      failure: 'Failure reason',
      timeline: 'Timeline',
      stepCreated: 'Request recorded',
      stepCreatedDesc: 'Payment persisted before any debit.',
      stepProcessing: 'Processing',
      stepProcessingDesc: 'Account lock, debit and ledger entry.',
      stepDone: 'Processing finished',
      stepDoneDesc: 'Final status: {{status}}.',
      stepFailed: 'Processing failed',
      copyRef: 'Copy reference',
      copiedToast: 'Reference copied.',
      raw: 'Raw data',
      notFound: 'Payment not found',
      notFoundText: 'No payment carries this reference.',
      description: 'Description',
      noDescription: 'No description',
      userLink: 'View account'
    },
    settings: {
      title: 'Settings',
      sub: 'Active account, appearance and technical access.',
      currentUser: 'Active account',
      currentUserHint: 'Used for the dashboard and pre-filled for payments.',
      appearance: 'Appearance',
      light: 'Light',
      dark: 'Dark',
      language: 'Language',
      languageHint: 'The interface is available in French and English.',
      links: 'Access',
      linksHint: 'Documentation and developer tools.',
      swagger: 'Swagger UI',
      swaggerDesc: 'Explore and test the API.',
      h2: 'H2 Console',
      h2Desc: 'Inspect the database.',
      api: 'OpenAPI specification',
      apiDesc: 'JSON contract of the API.'
    },
    errors: {
      title: 'Something went wrong',
      network: 'Cannot reach the API. Make sure the application is running.',
      notFoundTitle: 'Not found',
      generic: 'The request failed.',
      code: 'Code',
      available: 'Available',
      requested: 'Requested',
      fields: 'Invalid fields'
    }
  }
};

const STORAGE_KEY = 'mp.lang';

function storedLang() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'en' ? 'en' : 'fr';
  } catch (e) {
    return 'fr';
  }
}

let lang = storedLang();

export function getLang() {
  return lang;
}

export function setLang(next) {
  lang = next === 'en' ? 'en' : 'fr';
  try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
  document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent('mp:lang', { detail: { lang } }));
}

export function t(path, vars) {
  const parts = path.split('.');
  let node = DICT[lang];
  for (const part of parts) {
    node = node && node[part];
  }
  if (node == null) node = path;
  if (typeof node !== 'string') return path;
  return node.replace(/\{\{(\w+)\}\}/g, (_, key) => (vars && vars[key] != null ? String(vars[key]) : ''));
}

export function locale() {
  return lang === 'en' ? 'en-US' : 'fr-FR';
}

export function statusLabel(status) {
  return t('status.' + status);
}
