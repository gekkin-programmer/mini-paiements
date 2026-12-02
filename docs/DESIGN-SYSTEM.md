# Design system — Mini Paiements

> Source : spécification fournie (portfolio → app). Les tokens sont conservés **verbatim**.
> Les adaptations nécessaires à une application de paiement (navigation, tableaux, statuts,
> densité) sont documentées et justifiées. Règle de rebranding : ne changer que `--primary`
> et ses usages sémantiques.

## 1. Principes

- Canvas monochrome + **un seul accent violet** (~90 % neutre / 10 % accent).
- La hiérarchie vient des **bordures 1px et de l'espace**, jamais des ombres.
- Géométrie douce : cartes `rounded-xl` (14px), contrôles `rounded-lg` (10px), pastilles pleines.
- Calme, éditorial, personnel. Rythme vertical généreux, colonne de lecture étroite.
- Texture discrète : grille de pixels à peine visible, masquée en dégradé.
- Pas de typo majuscule décorative, pas de serif, pas de glow, pas de carte remplie de couleur.
- **Exception fonctionnelle** : le token `destructive` est utilisé pour les statuts d'échec
  (sémantique, pas de marque). Aucune autre couleur n'est introduite.

## 2. Tokens (verbatim)

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
}

:root {
  --radius: 0.625rem;                 /* 10px */
  --background: oklch(1 0 0);         /* #ffffff */
  --foreground: oklch(0.145 0 0);     /* #0a0a0a */
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --primary: #8224e3;
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);           /* #f5f5f5 */
  --muted-foreground: oklch(0.556 0 0); /* #737373 */
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);         /* #e5e5e5 */
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.18 0 0);      /* ≈ #1c1c1c */
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);           /* ≈ #262626 */
  --card-foreground: oklch(0.985 0 0);
  --primary: #9b4ae8;
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
}

body { background: var(--background); color: var(--foreground); }
* { border-color: var(--border); }
```

Notes d'implémentation :
- Rayons : sm 6px, md 8px, lg 10px, xl 14px.
- `--ring` volontairement moins contrasté que l'accent : focus discret.
- Si l'on n'utilise pas Tailwind : déclarer les mêmes variables dans `:root` / `.dark`
  et les consommer directement en CSS (`color: var(--primary)`). Les tokens sont la source de vérité.

## 3. Typographie

- Sans : **Geist** (400/500/600/700). Mono : **Geist Mono**. Corps antialiasé.
- Corps : 14–16px, `leading-relaxed` ; toute copie secondaire en `--muted-foreground`.
- Héros : 3xl → 5xl, semibold, `tracking-tighter`.
- Titres de section : xl, bold. Variante deux tons : second mot en `--primary`.
- Chiffres (montants, dates, références) : Geist Mono, `tabular-nums`.
- Micro-copie et dates : 12px muted, dates alignées à droite.
- Colonne de lecture : 672px (`max-w-2xl`) pour les formulaires et le détail ; les écrans de
  données (tableaux, listes) s'élargissent à 1120px max — adaptation nécessaire à l'app.
- Jamais de paragraphe centré hors carte et écran de connexion.

## 4. Application shell & layout

- **Desktop (≥1024px)** : rail de navigation à gauche (240px, bord droit 1px), zone de contenu
  centrée, topbar avec fil d'Ariane + bascule de thème.
- **Tablette (768–1023px)** : rail compact (72px, icônes + libellés en tooltip).
- **Mobile (<768px)** : topbar + barre d'onglets basse fixe (4 entrées max), sidebar masquée.
- Contenu : `max-w-6xl` pour les tableaux, `max-w-2xl` pour les formulaires/détails.
- Texture : grille de pixels 100px en haut de page, masquée en dégradé, `pointer-events-none`.
- Pas de pied de page : la densité prime, le contenu occupe la hauteur disponible.

## 5. Écrans & parcours

| Route | Écran | Contenu principal |
|---|---|---|
| `/` | Tableau de bord | Solde de l'utilisateur courant, 5 dernières opérations, raccourcis |
| `/utilisateurs` | Utilisateurs | Liste (nom, solde, date), recherche, création |
| `/utilisateurs/:id` | Fiche utilisateur | Solde, actions (payer), historique complet |
| `/paiements` | Paiements | Liste globale, filtres statut + référence, pagination |
| `/paiements/nouveau` | Nouveau paiement | Formulaire + clé d'idempotence + rejeu |
| `/paiements/:reference` | Détail paiement | Montant, statut, motif d'échec, timeline |
| `/parametres` | Paramètres | Thème, langue, utilisateur courant |

Parcours principal : dashboard → fiche utilisateur → nouveau paiement pré-rempli → détail.
L'utilisateur courant est sélectionnable (démo sans authentification) et persisté localement.
Livré sous forme de SPA navigable (History API, modules ES) : routes profondes servies par Spring,
thème et langue persistés, aucun rechargement de page.

## 6. Composants

### 6.1 En-tête de section — « pastille entre filets »
- Ligne pleine largeur : filets 1px `flex-1` avec dégradé transparent → border → transparent.
- Pastille centrale : fond `--primary`, texte `--primary-foreground`, 14px medium,
  `rounded-xl`, px-4 py-1, bordure 1px, z-10.
- Description centrée dessous, muted, `max-w-xl`, équilibrée.

### 6.2 Cartes
- Transparentes, bordure 1px, `rounded-xl`, **aucune ombre**.
- Hover cliquable : `ring-2` couleur muted, 200ms, pas de translation.
- Variantes : stat (valeur 3xl bold tabular-nums + libellé 12px muted), data, formulaire.

### 6.3 Boutons
- Base : inline-flex, centré, 14px medium, focus-visible ring.
- CTA principal : `rounded-full`, px-5 py-2.5, fond `--primary`, hover `opacity-90`.
- Secondaire : bordure `--input`, fond background, hover `--accent/50`, `rounded-lg`.
- Ghost : hover `--accent`. Lien : `--primary`, soulignement au hover, offset 4.
- Hauteur standard des contrôles : 40px.

### 6.4 Champs
- `h-10`, `rounded-lg` (10px), bordure `--input`, fond background.
- Focus : ring 2px `--ring`, offset 2 (jamais de glow violet).
- Erreur : bordure `--destructive` + message 12px destructive ; `aria-invalid`.
- Montants : input texte `inputmode="numeric"`, `pattern` entier, suffixe « FCFA » muted,
  chiffres en mono tabular-nums. Aucune décimale (XOF).

### 6.5 Tableaux
- En-têtes 12px muted, bordures basses 1px ; lignes hover `--muted/50`, 200ms.
- Montants et références alignés à droite en mono tabular-nums.
- Sur mobile, chaque ligne devient une carte bordée (pas de scroll horizontal).

### 6.6 Statuts (sans second accent)
| Statut | Pastille | Note |
|---|---|---|
| `COMPLETED` | outline, point + texte `--primary` | succès = accent |
| `PENDING` | outline, point muted, texte muted | en cours |
| `REJECTED` | outline, point + texte `--destructive` | icône `XCircle` |
| `FAILED` | outline, point + texte `--destructive` | icône `AlertTriangle` |

Le libellé/icône distingue `REJECTED` (règle métier) de `FAILED` (technique) : pas de couleur supplémentaire.

### 6.7 Clé d'idempotence
- Champ mono, readonly par défaut, bouton ghost « Régénérer » (icône `RefreshCw`).
- CTA secondaire « Rejouer la même demande » désactivé tant qu'aucune demande n'existe.
- Micro-copie explicite : « Même clé = même paiement, aucun second débit. »

### 6.8 Timeline de paiement
- Ligne verticale 1px `--border`, jalons 8px, libellés 12px muted.
- Création → Paiement traité → Statut final ; l'état terminal prend la couleur du statut.

### 6.9 Erreurs (problem+json)
- Carte bordée, bord gauche 4px `--destructive` (variante warning pour 422 métier),
  titre concis, `code` en mono, détails en 12px muted.
- Jamais de fond saturé. `role="alert"` + `aria-live="polite"`.

### 6.10 États vides / chargement
- Vide : icône muted 24px + phrase 14px muted, centré dans la carte.
- Chargement : squelettes bordés 1px (pas de shimmer coloré), pulse d'opacité uniquement.

### 6.11 Dock flottant (variante)
Si l'on conserve la signature : barre `h-14`, `rounded-full`, `bg-card/90`,
`backdrop-blur-3xl`, ombre `0 0 10px 3px` primary à 5 %, magnification 40→60px
(spring mass 0.1, stiffness 150, damping 12), tooltips primary. Desktop uniquement.

### 6.12 Bascule de thème
- Icône soleil/lune 16px dans la topbar, `aria-label`, état persisté en `localStorage`.
- Script inline dans `<head>` pour appliquer `.dark` avant le premier paint (zéro flash).

### 6.13 Barre de feedback Agentation
- Bouton flottant 44px en bas à droite, panneau 337px à l'ouverture ; outil de revue, sans donnée métier.
- Décalages anti-chevauchement : toasts remontés à 84px (desktop) / 140px (mobile) ; sur mobile le
  dock est placé à 84px pour rester au-dessus de la barre d'onglets.
- Le bundle est autonome (`assets/agentation.js`) : aucune étape de build au démarrage.

## 7. Motion

- Entrée de route : fade + montée **depuis le haut** + défloutage :
  `y: -6px → 0`, `blur 6px → 0`, `opacity 0 → 1`, **400ms ease-out**.
- Chorégraphie : base 40ms + 50ms par élément ; cascade de section en 0,2–0,6s.
- Hover : 200ms (rings, couleurs) ; chevrons 300ms.
- Dock : spring uniquement.
- `prefers-reduced-motion` : pas de blur ni de translation, opacité instantanée.
- Jamais de rebond (hors dock), spin, parallaxe ou auto-scroll.

## 8. Accessibilité

- Focus visible sur tout élément interactif : ring 2px `--ring`, offset 2.
- Boutons icône : `aria-label`. Pastilles de statut : texte + icône, jamais couleur seule.
- Sections sémantiques ; résultats de formulaire en `aria-live`.
- Hover jamais seule affordance ; états mirroir en focus-visible.
- Mobile : tous les écrans atteignables, CTA principal toujours visible.
- Contrastes : `--muted-foreground` sur background conforme AA pour le texte courant.

## 9. Contenu & voix

- Français pour ce livrable ; toutes les chaînes dans un dictionnaire (`i18n.js`) pour un
  passage EN ultérieur sans réécriture.
- Phrases courtes, concrètes, une idée par phrase.
- Divulgation progressive : détails techniques derrière un accordéon « Détails ».
- Montants formatés `12 345 FCFA` (espace insécable fine), dates `fr-FR`.

## 10. Checklist d'acceptation

- [ ] Thèmes clair/sombre conformes aux tokens
- [ ] Cartes bordure seule, `rounded-xl`, zéro ombre portée
- [ ] Hover carte = ring 2px muted 200ms, sans translation
- [ ] Un seul accent violet (~90/10)
- [ ] Entrée = blur + montée 400ms, stagger, désactivée en reduced-motion
- [ ] Focus visible partout ; navigation clavier complète
- [ ] Mobile : navigation basse, tableaux en cartes, aucune perte d'action
- [ ] Chiffres en mono tabular-nums, FCFA sans décimale
- [ ] Erreurs problem+json lisibles (code + référence + détails)
- [ ] Aucune string en dur hors dictionnaire
