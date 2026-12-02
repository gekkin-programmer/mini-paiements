# Mini système de paiement

Application Spring Boot permettant à des utilisateurs disposant d'un solde de réaliser des paiements,
avec idempotence, transactions atomiques et journal comptable.

- **Stack** : Java 17, Spring Boot 3.3, Spring Data JPA, H2 (fichier), Swagger UI, SPA vanilla JS servie par Spring.
- **Monnaie** : FCFA , montants entiers pas de sous-unité ni de `double`.

**Démo en ligne** : https://mini-paiements-demo-mnw31n-fd287c-186-241-17-115.sslip.io

## Prérequis

- JDK 17 ou plus (`java -version`).
- Maven n'est **pas** nécessaire : le projet embarque le Maven Wrapper (`mvnw`).

> Sur Windows, utiliser `mvnw.cmd` (cmd/PowerShell) ou `./mvnw` dans Git Bash.

## Démarrage

```bash
./mvnw spring-boot:run
```

L'application démarre sur **http://localhost:8080**.

| URL | Description |
|---|---|
| http://localhost:8080/ | Interface web (application monopage) |
| http://localhost:8080/swagger-ui.html | Documentation interactive OpenAPI |
| http://localhost:8080/v3/api-docs | Contrat OpenAPI (JSON) |
| http://localhost:8080/h2-console | Console base H2 (JDBC `jdbc:h2:file:./data/payments`, user `sa`, sans mot de passe) |

## Docker

```bash
docker build -t mini-paiements .
docker run -d --name mini-paiements -p 8080:8080 -v mini-paiements-data:/app/data mini-paiements
```

Le volume `/app/data` conserve la base H2 entre les redémarrages.

Les données sont persistées dans `./data/`. Supprimer ce dossier remet la base à zéro.
Au premier démarrage, deux utilisateurs de démonstration sont créés :

| Nom | ID | Solde |
|---|---|---|
| brayan harry | `11111111-1111-1111-1111-111111111111` | 100 000 FCFA |
| Gekkin dev | `22222222-2222-2222-2222-222222222222` | 20 000 FCFA |

## Interface web

Application monopage **sans étape de build** (modules ES, History API). Toutes les routes profondes
sont servies par Spring ; la navigation ne recharge pas la page.

| Route | Écran |
|---|---|
| `/` | Tableau de bord (solde, dernières opérations, raccourcis) |
| `/utilisateurs` | Liste + recherche + création |
| `/utilisateurs/:id` | Fiche utilisateur, actions, historique complet |
| `/paiements` | Liste globale, filtre statut + recherche par référence |
| `/paiements/nouveau` | Formulaire, clé d'idempotence, rejeu de la même demande |
| `/paiements/:reference` | Détail, motif d'échec, timeline |
| `/parametres` | Thème, langue, utilisateur courant, liens techniques |

- Thème **clair/sombre** et langue **FR/EN** persistés (`localStorage`), sans flash au chargement.
- **Utilisateur courant** sélectionnable dans la barre latérale (démo sans authentification).
- Sidebar desktop, barre d'onglets mobile, tableaux transformés en cartes sur petit écran.
- **Barre de feedback Agentation** en bas à droite (bundle autonome `assets/agentation.js`) ;
  optionnelle, la retirer revient à supprimer la balise `<script>` correspondante dans `index.html`.

## API

| Méthode | Chemin | Description |
|---|---|---|
| `POST` | `/api/users` | Créer un utilisateur avec un solde initial |
| `GET` | `/api/users` | Liste paginée (`q`, `page`, `size`) |
| `GET` | `/api/users/{id}` | Informations d'un utilisateur |
| `GET` | `/api/users/{id}/balance` | Solde disponible |
| `POST` | `/api/payments` | Effectuer un paiement (**header `Idempotency-Key` requis**) |
| `GET` | `/api/payments` | Liste paginée (`status`, `q`, `page`, `size`) |
| `GET` | `/api/payments/{reference}` | Consulter un paiement par sa référence |
| `GET` | `/api/users/{id}/payments` | Historique paginé (`page`, `size`, filtre `status`) |

Les erreurs suivent le format `application/problem+json` (RFC 9457) avec un champ `code` métier :
`INSUFFICIENT_FUNDS`, `USER_NOT_FOUND`, `PAYMENT_NOT_FOUND`, `IDEMPOTENCY_CONFLICT`,
`INVALID_AMOUNT`, `MISSING_IDEMPOTENCY_KEY`, `VALIDATION_ERROR`, `PAYMENT_FAILED`, etc.

## Tester les scénarios (curl, Git Bash)

### Scénario A — paiement normal

```bash
curl -i -X POST http://localhost:8080/api/payments \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: demo-A-001" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111","amount":30000,"description":"Achat de fournitures"}'

curl -s http://localhost:8080/api/users/11111111-1111-1111-1111-111111111111/balance
# attendu : solde 70000
```

### Scénario B — solde insuffisant

```bash
curl -i -X POST http://localhost:8080/api/payments \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: demo-B-001" \
  -d '{"userId":"22222222-2222-2222-2222-222222222222","amount":35000}'
# attendu : HTTP 422, code INSUFFICIENT_FUNDS, le solde reste 20000
```

### Scénario C — demande répétée (idempotence)

Rejouer la **même commande** avec la **même clé** `demo-A-001` :

```bash
curl -i -X POST http://localhost:8080/api/payments \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: demo-A-001" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111","amount":30000,"description":"Achat de fournitures"}'
# attendu : HTTP 200, même référence, aucun second débit
```

Réutiliser la clé avec un montant différent doit renvoyer `409 IDEMPOTENCY_CONFLICT`.

### Scénario D — demandes simultanées

Créer un utilisateur dédié puis lancer les deux paiements en parallèle :

```bash
DEMO_D=$(curl -s -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Client D","initialBalance":100000}' | sed -E 's/^.*"id":"([^"]+)".*$/\1/')

curl -s -X POST http://localhost:8080/api/payments \
  -H "Content-Type: application/json" -H "Idempotency-Key: demo-D-1" \
  -d "{\"userId\":\"$DEMO_D\",\"amount\":80000}" &
curl -s -X POST http://localhost:8080/api/payments \
  -H "Content-Type: application/json" -H "Idempotency-Key: demo-D-2" \
  -d "{\"userId\":\"$DEMO_D\",\"amount\":50000}" &
wait

curl -s http://localhost:8080/api/users/$DEMO_D/balance
```

Attendu : un seul paiement `COMPLETED`, l'autre `REJECTED`, solde jamais négatif,
et `solde + somme(débits) = solde initial`.

> Pour rejouer tous les scénarios sur une base neuve : arrêter l'application et supprimer le dossier `./data`.

### Scénario E — erreur pendant le traitement

La panne est injectée via le bean `FaultInjector` (entre débit et commit), **désactivé par défaut en production**.
Elle est vérifiée par les tests automatisés :

```bash
./mvnw -Dtest=ScenarioETest test
```

Attendu : HTTP 500 `PAYMENT_FAILED`, paiement au statut `FAILED`, solde inchangé, aucune écriture comptable.

## Tests automatisés

```bash
./mvnw test
```

| Classe | Couverture |
|---|---|
| `ScenarioATest` | Paiement nominal, mise à jour du solde, historique, filtre par statut |
| `ScenarioBTest` | Solde insuffisant (422, sans débit), paiement égal au solde |
| `ScenarioCTest` | Rejeu séquentiel, rejeu concurrent, conflit de clé |
| `ScenarioDTest` | Deux demandes simultanées, invariant de conservation |
| `ScenarioETest` | Panne injectée après débit, rollback, idempotence des échecs, reprise |
| `StressTest` | 10 paiements simultanés : 3 réussissent, invariant vérifié |
| `ValidationTest` | Montants décimaux/négatifs, clé manquante, ressources inconnues, devise |
| `ListEndpointsTest` | Recherche utilisateurs, filtres paiements, statut inconnu, routes SPA, favicon |

Les tests utilisent une base H2 en mémoire (`application-test.yml`) et de vrais appels HTTP concurrents.

## Structure

```
src/main/java/com/example/payments/
├── payment/          # Payment, statuts, ledger, services de paiement, contrôleur
├── user/             # Compte utilisateur, services, contrôleur
├── error/            # Exceptions métier typées
├── fault/            # Point d'injection de panne (scénario E)
├── money/            # Gestion des montants entiers (XOF)
├── support/          # Hash et génération de références
├── web/              # Gestion globale des erreurs (RFC 9457)
├── config/           # OpenAPI
└── seed/             # Utilisateurs de démonstration
src/main/resources/
├── static/index.html # Coquille de la SPA (shell, thème, i18n)
├── static/assets/    # app.js, router.js, views/, styles.css, i18n.js, agentation.js
├── schema.sql        # DDL explicite (contraintes, index, clés uniques)
└── application.yml
src/test/java/...     # Tests des scénarios A–E, stress, validation, endpoints
docs/DESIGN.md        # Document de conception et choix techniques
docs/DESIGN-SYSTEM.md # Tokens, composants et règles UI/UX
```

## Choix techniques 

Voir `docs/DESIGN.md` pour le détail. Mais En bref :

- **Montants** : `long` en unités mineures, `BigDecimal` en entrée avec validation d'intégralité — jamais de flottant.
- **Idempotence** : header `Idempotency-Key` obligatoire + contrainte `UNIQUE` en base + hash du payload
  (même clé + payload différent → 409).
- **Atomicité** : le paiement `PENDING` est persisté puis traité dans une transaction séparée
  (verrou pessimiste sur l'utilisateur, débit, écriture comptable, statut). Toute erreur = rollback complet,
  puis statut `FAILED`/`REJECTED` persisté sans effet sur le solde.
- **Concurrence** : `SELECT ... FOR UPDATE` + `UPDATE` conditionnel au niveau base, index unique
  `(payment_id, entry_type)` sur le journal pour interdire tout double débit.
- **Traçabilité** : statuts `PENDING → COMPLETED | REJECTED | FAILED` et journal `ledger_entries` en ajout seul.

## Limites 

- Pas d'authentification ni de multi-tenancy 
- H2 fichier : suffisant pour la démonstration ; 
- Pas de destination externe (PSP, virement) : 
- Le scénario E est démontrable uniquement 
