# Documentation de conception

## 1. Objectif

Permettre aux utilisateurs disposant d'un solde de réaliser des paiements fiables :
pas de solde négatif, pas de double débit sur une demande répétée, références uniques,
statuts suivis, données cohérentes en cas d'erreur, montants exacts.

## 2. Modèle de données

### `user_accounts`
| Colonne | Type | Rôle |
|---|---|---|
| `id` | UUID (PK) | Identifiant |
| `name` | VARCHAR(120) | Nom |
| `balance_minor` | BIGINT | Solde en unités mineures (FCFA ↔ entier) |
| `currency` | VARCHAR(3) | `XOF` |
| `version` | BIGINT | Verrou optimiste JPA |

### `payments`
| Colonne | Type | Rôle |
|---|---|---|
| `id` | UUID (PK) | Identifiant interne |
| `reference` | VARCHAR(40) **UNIQUE** | Référence publique (`PAY-…`) |
| `user_id` | UUID (FK) | Payeur |
| `amount_minor` | BIGINT | Montant > 0 |
| `status` | VARCHAR(20) | `PENDING`, `COMPLETED`, `REJECTED`, `FAILED` |
| `idempotency_key` | VARCHAR(128) **UNIQUE** | Clé fournie par le client |
| `request_hash` | VARCHAR(64) | SHA-256 du payload normalisé |
| `failure_code` / `failure_message` | VARCHAR | Motif d'échec |
| `version` | BIGINT | Verrou optimiste JPA |

### `ledger_entries` (journal append-only)
| Colonne | Type | Rôle |
|---|---|---|
| `id` | UUID (PK) | |
| `payment_id` | UUID (FK) | Paiement source |
| `user_id` | UUID (FK) | |
| `entry_type` | VARCHAR(10) | `DEBIT` (extensible à `CREDIT`) |
| `amount_minor` | BIGINT | Montant de l'écriture |
| `balance_after_minor` | BIGINT | Solde résultant |

Contrainte clé : `UNIQUE (payment_id, entry_type)` → **un paiement ne peut produire qu'un seul débit**,
même en cas de bug applicatif ou de rejeu.

## 3. Montants et devise

- FCFA (XOF) : exposant 0, donc **aucune décimale**. Un montant `30000.5` est rejeté (`INVALID_AMOUNT`).
- Stockage et calcul en `long` (unités mineures) : pas d'erreur d'arrondi, pas de `double`.
- Entrée API en `BigDecimal` : validation d'intégralité (`stripTrailingZeros().scale() <= 0`).
  `@Digits` aurait suffi mais un contrôle applicatif centralisé garantit un code d'erreur métier stable.
- Bornes : montant > 0, ≤ 1 000 000 000 000 ; solde initial ≥ 0.

## 4. Machine à états

```
            création (tx 1, commit)
                     │
                  PENDING
                     │
        ┌────────────┼─────────────┐
        │            │             │
  COMPLETED     REJECTED       FAILED
 (tx 2 commit) (solde insuff.) (erreur technique)
```

- `PENDING` est **persisté et commité avant le traitement** : le paiement existe toujours, même si
  le traitement échoue (traçabilité et référence renvoyée au client).
- Les états terminaux ne sont jamais modifiés ensuite (une reprise crée une nouvelle demande avec
  une nouvelle clé).

## 5. Flux d'un paiement (deux phases)

1. **Validation et idempotence** (hors transaction) :
   - normalisation de la clé ; calcul `request_hash` ;
   - recherche par `idempotency_key` : si trouvée → réponse identique (200), sinon 409 si hash différent.
2. **Phase 1** — insertion du paiement `PENDING` (`saveAndFlush`, transaction propre) :
   - la contrainte `UNIQUE (idempotency_key)` arbitre une éventuelle course entre deux requêtes ;
   - le perdant relit le paiement gagnant et le renvoie.
3. **Phase 2** — traitement atomique (`PaymentProcessingService.execute`, `@Transactional`) :
   - `SELECT … FOR UPDATE` sur l'utilisateur ;
   - contrôle `solde >= montant`, sinon `InsufficientFundsException` ;
   - débit en mémoire (`UserAccount.debit` refuse tout solde négatif) ;
   - écriture `ledger_entries` (DEBIT + solde après) ;
   - point d'injection de panne (`FaultInjector.afterDebit`) ;
   - passage à `COMPLETED` ;
   - **commit unique** : débit, journal et statut sont indissociables.
4. **Phase 3** (uniquement en cas d'échec) — transaction courte :
   - `InsufficientFunds` → `REJECTED` + `failure_code=INSUFFICIENT_FUNDS`, réponse 422 ;
   - erreur technique → `FAILED` + `PROCESSING_ERROR`, réponse 500 ;
   - le solde et le journal n'ont pas bougé (rollback de la phase 2).

## 6. Idempotence

- Clé obligatoire (`Idempotency-Key`, 1–128 caractères).
- Contrainte `UNIQUE` en base : garantie même avec plusieurs instances applicatives.
- Hash du payload normalisé (`userId|montant|devise|description`) :
  - même clé + même payload → 200 avec le paiement existant (aucun nouveau débit) ;
  - même clé + payload différent → 409 `IDEMPOTENCY_CONFLICT`.
- L'idempotence couvre aussi les échecs : rejouer une clé dont le paiement est `FAILED` renvoie
  ce paiement `FAILED` sans nouvelle tentative (le client doit utiliser une nouvelle clé pour réessayer).
- Rejeu pendant le traitement : la seconde requête reçoit le paiement `PENDING` ; un `GET` par référence
  permet de suivre son évolution.

## 7. Concurrence (scénario D)

Protections en profondeur :

1. `BEGIN` + `SELECT … FOR UPDATE` : les paiements d'un même utilisateur sont sérialisés.
2. `UserAccount.debit` refuserait un solde négatif (invariant domaine).
3. `CHECK (balance_minor >= 0)` en base (dernier rempart).
4. `UNIQUE (payment_id, entry_type)` : pas de double écriture comptable.
5. Test HTTP réel : 80 000 + 50 000 simultanés sur 100 000 → exactement un succès, l'autre rejeté,
   invariant `solde + débits = solde initial` vérifié.

## 8. Erreurs et cohérence (scénario E)

- Toute exception dans la phase 2 annule la transaction (débit et journal compris).
- Le statut final est écrit dans une transaction séparée : pas d'état « moitié appliqué ».
- Réponses d'erreur `application/problem+json` (RFC 9457) :

```json
{
  "type": "about:blank",
  "title": "Solde insuffisant",
  "status": 422,
  "detail": "Le solde disponible est insuffisant pour ce paiement.",
  "code": "INSUFFICIENT_FUNDS",
  "reference": "PAY-…",
  "paymentStatus": "REJECTED",
  "availableBalance": 20000,
  "requestedAmount": 35000
}
```

## 9. Choix techniques et alternatives

| Décision | Justification | Alternative écartée |
|---|---|---|
| **Spring Boot 3.3 / Java 17** | Transactions déclaratives mûres, écosystème, rapidité de mise en œuvre pour un test de 2 h | Node/FastAPI (choix initial), Java trop verbeux sans framework |
| **H2 en mode fichier** | Vraies transactions ACID, verrous de ligne, zéro infrastructure ; console web pour inspecter | SQLite (moins naturel en JPA), PostgreSQL (Docker non requis par l'énoncé) |
| **JPA/Hibernate** | Mapping explicite + `@Lock(PESSIMISTIC_WRITE)` + `@Version` | JDBC brut (plus de code pour les mêmes garanties) |
| **DDL explicite (`schema.sql`)** | Contraintes visibles et versionnées, pas de `ddl-auto` magique | `ddl-auto=update` (dérive de schéma) |
| **Idempotency-Key + contrainte UNIQUE** | Standard industrie, sûr en multi-instances | Déduplication par payload (fusionne des paiements légitimes identiques) |
| **Journal append-only** | Audit, preuve de conservation, dédoublonnage au niveau base | Solde seul (aucune traçabilité) |
| **`FaultInjector` interne** | Démontre le rollback sans exposer un endpoint de panne | Endpoint public de simulation (risque et surface d'attaque inutiles) |
| **SPA vanilla JS (ES modules, History API)** | Navigation complète sans build ni dépendance runtime ; servie par Spring avec routes profondes | Framework React/Vue (outillage inutile pour 7 écrans ; Agentation bundlé séparément) |

## 10. Tests et traçabilité des scénarios

| Scénario | Test | Vérifications |
|---|---|---|
| A | `ScenarioATest` | 201, solde 100 000 − 30 000, référence unique, historique, journal |
| B | `ScenarioBTest` | 422, paiement `REJECTED` conservé, solde inchangé, aucun débit |
| C | `ScenarioCTest` | Rejeu → 200 même référence ; rejeu concurrent → un seul débit ; clé + payload différent → 409 |
| D | `ScenarioDTest` | Un `COMPLETED` + un `REJECTED`, invariant de conservation |
| E | `ScenarioETest` | Panne injectée → 500 `PAYMENT_FAILED`, rollback, `FAILED` idempotent, reprise possible |
| Charge | `StressTest` | 10 × 30 000 sur 100 000 → 3 succès, 7 rejets, invariant, 10 références distinctes |
| Robustesse | `ValidationTest` | Décimaux/négatifs, clé manquante, 404, devise, pagination |
| Listes / shell | `ListEndpointsTest` | Recherche utilisateurs, filtres paiements, statut inconnu, routes SPA, favicon |

## 11. Interface web

- SPA en modules ES : routeur History API, vues par écran, `fetch` JSON, aucun framework.
- Shell : sidebar (desktop) / barre d'onglets (mobile), topbar avec fil d'Ariane, thème et langue.
- État local : `mp.theme`, `mp.lang`, `mp.currentUserId` (démo sans authentification) + cache utilisateurs.
- Les routes profondes sont réécrites vers `index.html` par `SpaController` ; une route inconnue
  reste un 404 serveur.
- Design system appliqué depuis `docs/DESIGN-SYSTEM.md` (tokens verbatim, accent violet unique).
- Barre de feedback **Agentation** montée en bas à droite (`assets/agentation.js`, bundle React
  autonome sans build) ; les toasts et le dock mobile sont décalés pour ne pas la chevaucher.

## 12. Limites et évolutions

- Authentification/autorisation absentes (hors périmètre).
- Pas de destinataire externe ni de cycle de règlement (PSP, virements) : le paiement débite le solde.
- En production : PostgreSQL (mêmes garanties, `SELECT FOR UPDATE`), Flyway pour les migrations,
  observabilité (Micrometer/traces), limitation de débit, sauvegardes et purge de l'idempotence.
- Le statut `PROCESSING` n'a pas été introduit : le traitement est court et atomique, un point de reprise
  explicite serait nécessaire uniquement pour des opérations asynchrones (Saga/outbox).
