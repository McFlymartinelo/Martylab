# Martylab — Décisions techniques

Ce document contient les principales décisions d'architecture prises pour Martylab.

L'objectif est de conserver l'historique des choix importants afin d'éviter de remettre en question constamment les mêmes décisions.

---

# ADR-001 — React

**Statut : Acceptée**

## Décision

Le portail Martylab utilise React.

## Raisons

- Écosystème mature.
- Architecture par composants.
- Très bon support de TypeScript.
- Adapté aux interfaces complexes.
- Technologie déjà proche des compétences du projet.

---

# ADR-002 — Vite

**Statut : Acceptée**

## Décision

Vite est utilisé comme outil de développement et de build du frontend.

## Raisons

- Démarrage rapide.
- Excellente expérience de développement.
- Configuration relativement simple.
- Très bon support de React.
- Outil moderne et largement utilisé.

---

# ADR-003 — TypeScript

**Statut : Acceptée**

## Décision

TypeScript est obligatoire pour le code applicatif Martylab.

## Raisons

- Sécurité du typage.
- Meilleure maintenabilité.
- Autocomplétion.
- Détection de nombreuses erreurs avant exécution.
- Meilleur partage des contrats entre frontend et backend.

Le mode strict doit être utilisé.

---

# ADR-004 — Express

**Statut : Acceptée**

## Décision

Le backend Martylab utilise Node.js avec Express et TypeScript.

## Raisons

- Technologie mature.
- Simple à maintenir.
- Bonne connaissance de cet environnement.
- Compatible avec les besoins actuels de Martylab.
- Cohérence avec les autres projets du même environnement.

---

# ADR-005 — PostgreSQL

**Statut : Acceptée**

## Décision

PostgreSQL est utilisé comme base de données principale de Martylab.

## Raisons

- Robuste.
- Mature.
- Fiable.
- Transactions.
- Bon support des données relationnelles.
- Adapté aux utilisateurs, permissions, plugins, notifications et données de l'Assistant.

Les applications externes conservent leurs propres bases de données.

---

# ADR-006 — Docker

**Statut : Acceptée**

## Décision

Martylab est déployé avec Docker et Docker Compose.

## Raisons

- Déploiement reproductible.
- Isolation des services.
- Gestion simple des dépendances.
- Mise à jour facilitée.
- Cohérence entre les différents services du serveur.

---

# ADR-007 — Développement Windows / production Debian

**Statut : Acceptée**

## Décision

Le développement de Martylab est effectué sur Windows.

La production est exécutée sur le serveur Debian.

## Flux

```text
Windows
   ↓
Cursor
   ↓
Git
   ↓
GitHub
   ↓
Debian
   ↓
Docker
```

---

# ADR-008 — npm workspaces

**Statut : Acceptée**

## Décision

Martylab utilise npm comme gestionnaire de paquets, avec des npm workspaces.

## Raisons

- Le dépôt s'appuie sur `package-lock.json`.
- Évite une migration vers pnpm ou yarn.
- Suffisant pour un monorepo simple en v0.1.
- Compatible avec le flux de développement Windows et le déploiement Debian.

---

# ADR-009 — Périmètre monorepo v0.1

**Statut : Acceptée**

## Décision

Pour Martylab v0.1, le monorepo contient uniquement :

- `apps/portal`
- `apps/backend`
- `packages/shared`

## Raisons

- Réduit la complexité initiale.
- Évite les packages vides (`ui`, `auth`, `api-client`, etc.).
- `packages/shared` sert aux types et contrats réellement partagés.
- D'autres packages pourront être ajoutés plus tard selon un besoin concret.

---

# ADR-010 — Drizzle ORM

**Statut : Acceptée**

## Décision

Le backend utilise Drizzle ORM avec PostgreSQL et Drizzle Kit pour les migrations.

## Raisons

- Approche légère.
- Migrations SQL explicites.
- Moins d'abstraction qu'un ORM plus lourd.
- Adapté à une architecture simple et maintenable.

---

# ADR-011 — Authentification par sessions

**Statut : Acceptée**

## Décision

L'authentification Martylab utilise des sessions stockées côté serveur avec un cookie HttpOnly sécurisé.

## Raisons

- Évite le stockage de JWT dans `localStorage`.
- Meilleur contrôle de révocation des sessions.
- Aligné avec une application web first-party.

## Contraintes cookie

- `HttpOnly`
- `Secure` en production
- `SameSite` approprié
- expiration / durée de session explicite

Les autorisations sont toujours vérifiées côté backend.

---

# ADR-012 — Tailwind CSS v4 et shadcn/ui (Base UI)

**Statut : Acceptée**

## Décision

Le portail utilise Tailwind CSS v4 et shadcn/ui avec Base UI comme primitive, via des CSS variables et un thème sombre préparé.

## Raisons

- Configuration moderne recommandée par shadcn/ui.
- Base UI est le choix retenu pour les primitives.
- Les CSS variables permettent l'évolution du Design System Martylab.
- Pas de rétrogradation vers Tailwind v3.

---

# ADR-013 — Sauvegardes PostgreSQL reportées

**Statut : Acceptée**

## Décision

La sauvegarde automatique de PostgreSQL est reportée après v0.1.

## Raisons

- Ne doit pas bloquer les fondations.
- L'architecture devra toutefois permettre d'ajouter plus tard sauvegarde, restauration, rotation et éventuellement copie vers le NAS.

Aucun système de sauvegarde complexe n'est mis en place en v0.1.

---

# ADR-014 — Entrée publique via Cloudflare Tunnel + portal :3100

**Statut : Acceptée**

## Décision

L'accès public à Martylab passe par Cloudflare Tunnel vers le portal publié sur l'hôte en `:3100`.

Le backend et PostgreSQL restent internes au réseau Docker `martylab`.

Le hostname public prévu est `https://martylab.martylab.fr`.

## Raisons

- Évite d'exposer Matchday (`:3000`) ou d'autres services.
- Même origine navigateur (`/` et `/api`) pour les cookies de session.
- Cohérent avec l'architecture déjà utilisée pour les autres applications du serveur.

## Conséquences

- `CORS_ORIGIN=https://martylab.martylab.fr`
- `COOKIE_SECURE=true` en production HTTPS
- Documentation opérationnelle dans `docs/cloudflare-tunnel.md`
- Aucun token Cloudflare dans le dépôt Git

---

# ADR-015 — Design System v1 (sidebar responsive, palette violette, recharts)

**Statut : Acceptée**

## Décision

Le portail adopte une disposition à sidebar (desktop/tablette ≥ `md`) avec
barre de navigation basse dédiée sur mobile (< `md`), plutôt qu'une simple
barre de navigation horizontale.

Une palette violette (accent `oklch(... 293)`) remplace la palette neutre,
avec le thème sombre comme thème par défaut (`ThemeProvider`
`defaultTheme="dark"`). Le thème clair reste disponible via le sélecteur
existant.

`recharts` est ajouté comme librairie de graphiques (jauges radiales,
sparklines) pour le panneau "Système" du tableau de bord.

## Raisons

- Aligné avec la maquette de référence du produit (sidebar + palette violette
  + navigation mobile dédiée).
- La sidebar reste utilisable en tablette comme en desktop ; le mobile garde
  une expérience tactile dédiée (barre basse + menu "Plus").
- `recharts` a un bon support TypeScript et s'intègre proprement avec
  Tailwind (couleurs via variables CSS).

## Alternatives considérées

- Garder la barre horizontale : rejetée, ne passe pas à l'échelle avec 9+
  entrées de navigation prévues par la roadmap.
- Bibliothèque de graphiques plus légère (ex: SVG fait main) : rejetée pour
  l'instant, `recharts` couvre mieux les besoins futurs (v0.2, métriques
  serveur) sans réécriture.

## Conséquences

- Toutes les entrées de navigation prévues par la roadmap (`Système`,
  `Services`, `Utilisateurs`, `Plugins`, `Automations`, `Journal d'activité`,
  `Paramètres`) sont visibles dans la sidebar dès maintenant, mais pointent
  vers une page générique "Bientôt disponible" tant que la fonctionnalité
  backend correspondante n'existe pas. Aucune donnée n'y est inventée.
- Les métriques serveur (CPU, RAM, stockage, température) affichent un état
  vide explicite ("Connecteur serveur non configuré") tant que le connecteur
  serveur (v0.2) n'est pas implémenté, conformément à la règle interdisant les
  données fictives en production.
- Le composant `SystemPanel` (qui embarque `recharts`) est chargé en lazy
  loading (`React.lazy`) pour ne pas alourdir le chargement initial du
  tableau de bord.

---

# ADR-016 — Connecteurs serveur et Docker (v0.2)

**Statut : Acceptée**

## Décision

Martylab expose deux connecteurs d'infrastructure intégrés au backend :

1. **Connecteur serveur** — `GET /api/system/metrics` lit CPU, RAM, disque,
   uptime et température (si capteur disponible) via `/proc` et `/sys`.
2. **Connecteur Docker** — `GET /api/docker/containers` interroge l'API
   Engine via un socket Unix (`DOCKER_SOCKET_PATH`).

En production Debian, le `compose.yaml` monte `/proc`, `/sys`, `/` (lecture
seule) et `/var/run/docker.sock` dans le conteneur backend, avec
`group_add` pour l'accès au socket Docker.

Sans ces montages, le backend remonte les métriques du **conteneur** lui-même
(comportement honnête, sans données inventées).

## Raisons

- Permet d'alimenter le dashboard et la page Système avec de vraies métriques.
- Préserve l'indépendance des applications : pas d'accès direct à leurs bases.
- Le socket Docker en lecture seule est un compromis courant pour la supervision.

## Alternatives considérées

- Agent séparé sur l'hôte : plus propre mais plus complexe pour v0.2.
- Bibliothèque `dockerode` : rejetée, l'API HTTP native via socket Unix suffit
  pour la lecture.
- `systeminformation` npm : rejetée, lecture directe de `/proc` plus légère et
  prévisible.

## Conséquences

- Variables d'environnement : `HOST_PROC_PREFIX`, `HOST_SYS_PREFIX`,
  `HOST_ROOT_PATH`, `DOCKER_SOCKET_PATH`, `DOCKER_GID`.
- Plugins Orion et Matchday enregistrés comme stubs (`enabled: false`) au
  démarrage du backend.
- Actions Docker (start/stop/restart/logs) restent hors scope pour l'instant.

---

# ADR-017 — Connecteur Orion (v0.3)

**Statut : Acceptée (étendue v0.3.1 — lumières Hue)**

## Décision

Martylab intègre Orion uniquement via son API HTTP existante :

- `GET /api/health` — disponibilité
- `GET /api/netatmo` — température, humidité, CO₂
- `GET /api/hue/lights` / `PUT /api/hue/lights/:id` — lumières Hue

Martylab expose :

- `GET /api/orion/status`, `GET /api/orion/climate` (lecture)
- `GET /api/orion/lights`, `PUT /api/orion/lights/:id` (lecture + actions Hue)

Aucun accès direct à Netatmo, Hue, aux tokens OAuth ou à la base Orion.

## Raisons

- Orion reste indépendant et déployable sans Martylab.
- Les secrets device (Netatmo, Hue, etc.) restent dans Orion.
- Pas de fausses données : états explicites si Orion ou Hue est indisponible.

## Conséquences

- Variables : `ORION_URL`, `ORION_API_KEY` (futur), `ORION_TIMEOUT_MS`.
- Plugin Orion `enabled: true` quand `ORION_URL` est configuré.
- Panneau **Maison** (climat) + **Lumières** sur le dashboard.
- Actions Hue : `requireMinRole("user")` — invités en lecture seule.

---

# ADR-018 — Connecteur Matchday (v0.4.1)

**Statut : Acceptée**

## Décision

Martylab intègre Matchday via son API HTTP avec authentification JWT :

- Compte **service** (`MATCHDAY_SERVICE_*`) pour lire groupe, classement et matchs.
- Optionnel : `MATCHDAY_USER_PASSWORDS` pour authentifier chaque utilisateur
  Martylab et calculer ses pronostics en attente.

Martylab expose :

- `GET /api/matchday/status` — disponibilité
- `GET /api/matchday/summary` — résumé dashboard (top 5, rang, prochains matchs)

Le widget dashboard (option C) affiche des données personnalisées sans iframe
ni redirection obligatoire vers Matchday.

## Raisons

- Matchday reste indépendant (base SQLite, déploiement, auth propres).
- Les mots de passe Matchday ne transitent jamais vers le frontend.
- Correspondance `displayName` / `username` Martylab → pseudo Matchday pour le rang.
- Pas de fausses données : états explicites si non configuré ou hors ligne.

## Conséquences

- Variables : `MATCHDAY_URL`, `MATCHDAY_PUBLIC_URL`, `MATCHDAY_GROUP_ID`,
  `MATCHDAY_SERVICE_USERNAME`, `MATCHDAY_SERVICE_PASSWORD`,
  `MATCHDAY_USER_PASSWORDS`, `MATCHDAY_TIMEOUT_MS`.
- Plugin Matchday `enabled: true` quand URL + groupe sont configurés.
- Panneau **Matchday** sur le dashboard.
- Page dédiée `/matchday` et notifications : hors scope v0.4.1.

---

# ADR-019 — Refonte « Cockpit » (tokens, accent signal, shell groupé)

**Statut : Acceptée**

## Décision

Le portail adopte l'identité « Cockpit » du prototype `docs/redesign/` :

- les jetons Aura sont **remappés sur les variables shadcn existantes**
  (`--background`, `--primary`, `--border`, etc.) ; il n'existe pas de second
  système de CSS ;
- l'accent par défaut devient le **vert signal** (`oklch(52% 0.135 138)` en
  clair, `oklch(72% 0.12 138)` en sombre). Le violet n'est plus la couleur
  primaire ; `theme_color` PWA et `meta[name=theme-color]` suivent ;
- trois familles auto-hébergées via `@fontsource-variable` (sous-ensemble
  latin uniquement, `font-display: swap`) : **Bricolage Grotesque** (display),
  **Inter Tight** (UI), **JetBrains Mono** (chiffres et codes) ;
- rayons alignés sur le prototype (panneaux 15 px, héro 21 px via
  `--radius: 0.9375rem`) ;
- la navigation est regroupée en **Pilotage / Infrastructure / Univers /
  Configuration** ; la tab bar mobile garde 5 entrées avec l'Assistant en
  action centrale surélevée et un bottom sheet « Plus » ;
- la recherche devient une **palette de commandes** (`Ctrl/⌘ + K`) filtrée par
  rôle.

## Raisons

- Alignement avec la référence visuelle validée du produit.
- Un seul jeu de tokens : les composants shadcn continuent de fonctionner sans
  réécriture.
- L'accent unique et les lignes de 1 px correspondent à la direction
  « instrument de précision » demandée.

## Alternatives considérées

- Conserver le violet : rejeté, le prototype définit le vert signal comme
  accent par défaut.
- Ajouter un fichier `aura.css` parallèle : rejeté, duplication de tokens et
  risque de divergence avec shadcn.
- Garder le menu déroulant mobile : rejeté, cibles trop petites et pas de zone
  sûre iOS ; le bottom sheet est retenu.

## Conséquences

- Les contrastes texte/fond des couples principaux et des badges
  `success` / `warn` / `danger` sont vérifiés AA (voir rapport de migration).
- Les polices ne viennent plus de Google Fonts ; seuls les sous-ensembles
  latins sont précachés.
- « Automatisations » et « Journal d'activité » restent dans la navigation,
  même si le prototype ne les montre pas.
- Aucune nouvelle dépendance UI : Base UI, déjà présent, fournit le dialogue,
  le menu et les notifications.

---

# ADR-020 — Télémétrie système en lecture seule, console reportée

**Statut : Acceptée**

## Décision

La page **Système** est alimentée par des collecteurs backend en **lecture de
fichiers uniquement** :

- `GET /api/system/overview` : `/proc/loadavg`, `/proc/meminfo` (swap),
  `/proc/stat` (btime), `/proc/cpuinfo`, `/proc/sys/kernel/*`, `os-release` ;
- `GET /api/system/storage` : `/proc/mounts` + `statfs` (volumes et inodes),
  `/proc/diskstats` (débits calculés par échantillonnage), `/proc/mdstat`
  (RAID) ;
- `GET /api/system/hardware` : `/sys/class/hwmon` (capteurs, ventilateurs) et
  faits plateforme ;
- `/api/system/network` expose en plus l'état, la MAC, le débit négocié, le
  MTU, les paquets et les erreurs par interface ;
- `/api/system/processes` expose l'UID, la ligne de commande et le temps CPU
  cumulé.

Les montages `HOST_PROC_PREFIX`, `HOST_SYS_PREFIX` et `HOST_ROOT_PATH` restent
ceux d'ADR-016. Aucun `child_process`, `spawn`, `exec` ou `sudo` n'est utilisé.

Les données qui exigeraient un processus externe restent **non disponibles**
et sont affichées comme telles : SMART (`smartctl`), journal systemd et unités
(`journalctl`/`systemctl`), ports en écoute (`ss`), mises à jour (`apt`),
sauvegardes (non implémentées, ADR-013), DMI/BIOS (`dmidecode`) et
consommation électrique.

La **Console** (allowlist typée + audit) n'est pas livrée dans cette passe :
l'entrée de navigation n'est pas affichée et le sujet reste à valider
séparément.

## Raisons

- La règle « pas de shell libre » interdit les collecteurs qui dépendraient de
  commandes arbitraires.
- Les onglets Système devaient être utiles sans jamais inventer de valeur.
- La console est une surface de sécurité à part entière (allowlist, audit,
  rôle admin, tests) et mérite sa propre revue.

## Conséquences

- Le backend doit pouvoir lire `/host/proc` et `/host/sys` en production pour
  remonter les métriques de l'hôte ; sinon il remonte celles du conteneur.
- Les parseurs (`loadavg`, `diskstats`, `mdstat`, `mounts`, `os-release`) sont
  couverts par des tests unitaires.
- Toute nouvelle donnée « cockpit » devra soit provenir d'un collecteur en
  lecture seule, soit être explicitement marquée non disponible.

---

# ADR-021 — Console : allowlist typée + terminal conteneur

**Statut : Acceptée**

## Contexte

ADR-020 avait reporté la Console et posé la règle « pas de shell libre ».
Le besoin exprimé ensuite est plus large : un accès direct au terminal est
souhaité pour diagnostiquer les services, sans transformer Martylab en porte
d'entrée vers le shell de l'hôte Debian.

## Décision

La Console expose **deux niveaux distincts**, tous deux réservés au rôle
`admin` et revérifiés côté serveur :

1. **Commandes typées** — allowlist de 14 commandes (`help`, `status`,
   `containers`, `docker logs`, `disk`, `network`, `processes`, `hardware`,
   `uname`, `uptime`, `audit`, `docker start|stop|restart`). Chaque commande
   est résolue vers un collecteur en lecture seule ou un connecteur existant.
   Aucun `child_process`, `spawn`, `exec`, `sudo` ou shell hôte. Les commandes
   `write`/`destructive` exigent `confirm: true` (HTTP 428 sinon) et sont
   journalisées dans `console_audit` (compte, commande, risque, statut,
   aperçu, durée).

2. **Terminal conteneur** — WebSocket same-origin
   (`/api/console/terminal`) relié à un `docker exec` TTY dans un conteneur
   explicitement choisi. Le backend vérifie le cookie de session, le rôle
   admin et l'en-tête `Origin` (anti-CSRF WebSocket), n'accepte que les shells
   `/bin/sh`, `/bin/bash`, `/bin/ash` et ferme la session après 30 minutes
   d'inactivité. L'interface utilise xterm.js. `CONSOLE_TERMINAL_ENABLED=false`
   retire complètement le canal.

## Garanties

- Aucun accès au shell de l'hôte : le terminal ne peut ouvrir qu'un conteneur
  Docker existant, via le socket Docker.
- Le socket Docker reste monté en lecture seule côté système de fichiers ;
  les opérations `exec` passent par l'API.
- Toute tentative de commande inconnue est refusée et auditée.
- La Console n'apparaît dans la navigation que pour les administrateurs
  (`minRole: admin`), et la route React est protégée par `RequireAdmin`.
- nginx doit relayer l'`Upgrade` WebSocket ; c'est une `location` dédiée avec
  `proxy_buffering off` et un timeout d'une heure.

## Alternatives écartées

- **Shell hôte via SSH** : accès total au Debian, stockage d'identifiants SSH
  et nouvelle surface d'attaque. Non retenu ; nécessiterait son propre ADR.
- **Exécution de commandes arbitraires via `child_process`** : viole ADR-020
  et le principe de moindre privilège.
- **Terminal dans le conteneur backend uniquement** : ne rend pas service pour
  diagnostiquer les autres services.

## Conséquences

- Nouvelles dépendances : `ws` (backend), `@xterm/xterm` et
  `@xterm/addon-fit` (portail, chargés uniquement avec la page Console).
- Migration `0003_console_audit.sql` et table `console_audit`.
- Nouvelles routes : `/api/console/commands`, `/api/console/execute`,
  `/api/console/audit`, et le canal WebSocket `/api/console/terminal`.
- `GET /api/system/live` expose CPU, RAM, disque, uptime et réseau sans le
  scan des processus ; il alimente le rafraîchissement à la seconde de la page
  Système. `/api/system/metrics` reste disponible mais n'est plus pollé par le
  portail (les processus passent par `/api/system/processes`).
- Les sessions de la page Paramètres sont listables et révocables
  (`GET /api/auth/sessions`, `DELETE /api/auth/sessions/:id`,
  `POST /api/auth/sessions/revoke-others`).

---

# ADR-022 — Actions Docker réservées aux administrateurs

**Statut : Acceptée**

## Contexte

Le backend accède au socket Docker de l'hôte. L'accès à ce socket permet des
opérations privilégiées ; le montage `:ro` protège le fichier socket contre
son remplacement, mais ne restreint pas les commandes envoyées à l'API Docker.
Les actions conteneurs étaient précédemment disponibles au rôle `user`.

## Décision

Les opérations start, stop et restart via Docker direct ou Portainer sont
réservées au rôle `admin` et vérifiées côté backend. L'interface demande une
confirmation avant stop et restart. Le terminal conteneur est désactivé par
défaut (`CONSOLE_TERMINAL_ENABLED=false`) et doit être activé explicitement.

## Alternatives et conséquences

- Un proxy de socket Docker à capacités restreintes réduirait davantage les
  privilèges, mais ajoute un service et une configuration à maintenir. Il est
  reporté jusqu'à ce que le besoin justifie cette complexité.
- Les rôles `user` perdent les actions directes sur les conteneurs ; lecture,
  logs et intégrations applicatives restent disponibles selon leurs règles.
- Les déploiements qui nécessitent le terminal doivent ajouter
  `CONSOLE_TERMINAL_ENABLED=true` dans leur `.env` serveur.

---

# ADR-023 — Second facteur TOTP et accès machine assumé

**Statut : Acceptée**

## Contexte

Le terminal de la Console ouvre un `docker exec` avec le socket Docker du
backend. Or l'accès au socket Docker est équivalent à un accès root : on peut y
créer un conteneur privilégié qui monte `/`. La règle « pas de shell hôte »
était donc une discipline de code, pas une barrière technique.

Le besoin exprimé est explicite : pouvoir utiliser `htop`, `git` et, plus
généralement, un vrai terminal sur la machine. Le risque réel n'est pas
l'existence de ce terminal, mais le fait qu'il soit atteignable avec un simple
cookie de session volé, sur un portail exposé par Cloudflare Tunnel.

## Décision

Le terminal reste le seul canal privilégié, mais il est désormais doublement
conditionné :

1. **Second facteur obligatoire** — un compte peut activer le TOTP
   (RFC 6238) depuis Paramètres → Sécurité. Quand il est activé, `POST
   /api/auth/login` ne renvoie plus de session mais un défi signé (HMAC,
   5 minutes) ; la session n'est créée qu'après `POST /api/auth/mfa/verify`.
   La colonne `sessions.mfa_verified` mémorise ce fait, et le WebSocket du
   terminal refuse toute session où elle vaut `false`.
2. **Allowlist de conteneurs** — `CONSOLE_TERMINAL_CONTAINERS` restreint les
   conteneurs ouvrables. La référence reçue est résolue via l'API Docker puis
   comparée au **nom réel** du conteneur, jamais à la chaîne fournie.

L'accès machine complet passe par un conteneur dédié `toolbox`
(profil Compose `toolbox`), jamais par le conteneur backend : `/` de l'hôte y
est monté dans `/host`, `pid: host`, socket Docker, aucun réseau, aucun port.

## Détails d'implémentation

- TOTP implémenté dans `apps/backend/src/auth/totp.ts` avec `node:crypto`
  (HMAC-SHA1, base32), validé par les vecteurs de test de la RFC 6238.
  Fenêtre de tolérance : ±1 pas (30 s).
- Les secrets TOTP sont chiffrés en AES-256-GCM, clé dérivée de
  `SESSION_SECRET` par HKDF. Changer `SESSION_SECRET` invalide donc les
  enrôlements — acceptable, toutes les sessions tombent de toute façon.
- 10 codes de secours à usage unique, stockés en HMAC-SHA256 (hauteur
  d'entropie suffisante, Argon2 serait trop lent pour 10 comparaisons).
- Enrôlement, désactivation et régénération exigent le mot de passe ou un code
  TOTP : un cookie volé ne permet pas de s'approprier le second facteur.
- À l'activation, la session courante est marquée vérifiée et toutes les autres
  sessions non vérifiées de l'utilisateur sont révoquées.

## Alternatives écartées

- **Shell hôte via SSH** : identifiants à stocker, canal supplémentaire à
  sécuriser, et aucune intégration avec l'audit existant.
- **`child_process` libre dans le backend** : n'apporte rien (l'image backend
  n'a ni `htop` ni `git`, et `/proc` y est celui du conteneur), casse l'audit
  par commande et transforme le backend en cible de choix.
- **2FA obligatoire pour tous les rôles dès la connexion** : verrouillerait
  l'administrateur hors de son portail en cas de perte de téléphone, alors que
  seul le terminal justifie cette exigence. La règle retenue est « 2FA pour le
  privilège », pas « 2FA pour tout ».

## Conséquences

- Migration `0004_mfa.sql` : `users.totp_secret`, `users.totp_enabled_at`,
  `sessions.mfa_verified`, table `user_backup_codes`.
- Nouvelles routes : `GET /api/auth/mfa`, `POST /api/auth/mfa/setup`,
  `/enable`, `/disable`, `/backup-codes`, et `POST /api/auth/mfa/verify`
  (rate-limité comme `/login`).
- Dépendance ajoutée : `qrcode` (backend), uniquement pour produire le QR
  d'enrôlement en data URL. Aucune dépendance côté portail.
- Un administrateur sans TOTP conserve l'accès à tout le portail, mais pas au
  terminal : l'interface affiche explicitement la règle.
- Le service `toolbox` n'est jamais démarré par `docker compose up -d`.

---

# ADR-024 — Notifications push : anti-rebond et cooldown

**Statut : Acceptée**

## Contexte

Les notifications push répétaient « Netatmo indisponible » plusieurs fois par
jour, avec un dump JSON brut en corps de notification.

Trois causes se cumulaient :

1. Orion transformait **n'importe quel** échec de `getstationsdata` en alerte
   `critical`, y compris les 503 transitoires (`code 27`, « Service temporarily
   unavailable ») que Netatmo renvoie sur des pics de charge.
2. `GET /api/notifications` d'Orion n'utilisait pas le cache de `/api/netatmo` :
   chaque poll (toutes les 60 s côté portail, toutes les 5 min côté worker)
   déclenchait un appel Netatmo réel.
3. Martylab poussait dès que l'empreinte du digest changeait : une alerte qui
   apparaît puis disparaît produisait donc un push à chaque cycle.

## Décision

**Côté Orion (cause racine)**

- Cache climat partagé (60 s, appels en vol mutualisés) entre `/api/netatmo` et
  `/api/notifications`.
- Un retry avec backoff sur les statuts transitoires (429, 5xx) et les erreurs
  réseau avant d'abandonner.
- L'alerte « Netatmo indisponible » n'est émise qu'après **3 échecs consécutifs
  sur au moins 10 minutes**, en `warning`, avec un message lisible
  (« L'API Netatmo ne répond plus depuis 12 min ») — plus de JSON brut.

**Côté Martylab (garde-fou indépendant du connecteur)**

- Une alerte doit survivre **un tick complet** avant d'être poussée : une
  micro-coupure qui disparaît au poll suivant ne notifie jamais.
- **Cooldown de 6 h par alerte** (`id`), maintenu même si l'alerte disparaît
  puis réapparaît.
- Une **escalade de sévérité** (`warning` → `critical`) contourne le cooldown.
- Messages aplatis et tronqués à 180 caractères.
- L'état par alerte (`firstSeenAt`, `lastSeenAt`, `lastNotifiedAt`,
  `lastNotifiedSeverity`) est persisté en JSON dans
  `push_notification_snapshots.tracked_items`, purgé après 48 h.

## Conséquences

- Migration `0005_push_notification_tracking.sql` : ajout de `tracked_items`,
  suppression de `fingerprint` (remplacé par l'état par alerte).
- La colonne `fingerprint` disparaît : les déploiements doivent appliquer la
  migration (le backend le fait au démarrage).
- Une vraie panne Netatmo met désormais ~10 min à être notifiée : c'est le
  prix de l'absence de bruit. Ajustable via `NETATMO_FAILURE_THRESHOLD` et
  `NETATMO_FAILURE_MIN_WINDOW_MS` dans `notificationsService.js`, et via
  `DEFAULT_COOLDOWN_MS` dans le worker Martylab.
- Les alertes de moins de 5 minutes ne sont plus poussées du tout (elles
  restent visibles dans le menu de notifications du portail).

## Alternatives écartées

- **Filtrer uniquement dans la PWA** : ne fonctionne pas app fermée, or c'est
  précisément là que les push sont utiles.
- **Couper les alertes système d'Orion** : perte d'information sur les vraies
  pannes (Netatmo, station inactive).
- **Seuil uniquement temporel** : insuffisant, un seul appel par minute suffit
  à faire passer une panne courte pour un incident durable selon le nombre de
  clients connectés.

---

# ADR-025 — Durcissement : logs, sessions, MFA et portail statique

**Statut : Acceptée**

## Contexte

Un audit a montré une élévation de privilèges possible : pino-http écrivait le
cookie de session en clair dans les logs du backend, et `GET
/api/docker/containers/:id/logs` était ouvert à tout compte connecté. Un invité
pouvait donc lire la session d'un administrateur, et ouvrir le terminal si
celui-ci était activé.

## Décision

- Les en-têtes `cookie`, `authorization` et `set-cookie` sont masqués dans les logs.
- Les logs de conteneurs sont réservés aux administrateurs.
- Changer un mot de passe révoque les sessions du compte, sauf celle de
  l'auteur s'il modifie son propre compte.
- Un code TOTP ne sert qu'une fois ; 10 échecs en 15 minutes bloquent la
  vérification du compte. État en mémoire (`mfa-guard.ts`) : une seule instance.
- Un terminal ouvert revérifie la session toutes les 30 s.
- Les abonnements push n'acceptent que les services des navigateurs (SSRF).
- Les actions conteneur lancées depuis Services ou Portainer sont auditées.
- nginx pose une CSP et lit l'IP réelle dans `CF-Connecting-IP`, uniquement
  depuis `172.16.0.0/12`. Sans cela, tous les visiteurs partageaient le même
  quota de tentatives de connexion.

## Conséquences

- Les comptes `user` et `guest` ne voient plus les logs de conteneurs.
- Si Docker attribue au réseau `martylab` une plage hors de `172.16.0.0/12`,
  adapter `set_real_ip_from` dans `docker/portal/nginx.conf`.
- Toute image ou API externe chargée directement par le portail doit être
  ajoutée à `docker/portal/security-headers.conf`.

---

# ADR-026 — Refonte du portail : navigation, accueil et couleurs

**Statut : Acceptée**

## Contexte

L'accueil mobile faisait plus de cinq écrans, le menu listait trois pages vides
et le même écran pouvait afficher « Dégradé » et « Opérationnel ». Une maquette
page par page a été validée ; ce lot en livre la navigation et l'accueil.

## Décision

- **Une couleur par univers** (`--universe-*` dans `index.css`), utilisée par la
  navigation et les tuiles. Les actions passent en noir (blanc en sombre) ; le
  vert est réservé au logo (`--brand`), dont la géométrie ne change pas.
- **Inter Tight** remplace Bricolage Grotesque pour les titres de l'interface.
  Le paquet de police reste installé : les fichiers de marque l'utilisent.
- **Navigation** : quatre groupes sur le web, quatre onglets et un menu sur mobile.
- **Accueil** : les alertes d'abord, puis une tuile par univers. Un univers
  injoignable a une tuile grise, jamais de donnée simulée.
- **Une seule source d'alertes** (`features/notifications`) pour l'accueil et la
  cloche. Elle signale aussi les conteneurs arrêtés. Masquer une alerte la marque
  comme lue ; une panne de service résolue puis revenue s'affiche de nouveau.

## Conséquences

- Nouvelles pages `/house` (lumières et climat) et `/activity` (actions de
  l'assistant), jusque-là visibles seulement sur l'accueil.
- Les entrées vides Plugins et Automatisations disparaissent.
- La personnalisation de l'accueil (ordre et masquage des blocs) est retirée.
- Les autres pages prennent les nouvelles couleurs mais gardent leur mise en
  page. Le score de santé de la page Système reste à revoir.
- L'état des conteneurs est interrogé toutes les 30 s sur toutes les pages.

---

# ADR-027 — Pages Système et Services : un seul état, des seuils partagés

**Statut : Acceptée**

## Contexte

La page Système calculait un score sur 100 à partir de la charge moyenne : un
serveur sain avec un disque à 66 % s'affichait « Dégradé, 59/100 ». Les alertes
et les barres utilisaient des seuils différents. Services confirmait les actions
avec la fenêtre du navigateur et rangeait chaque conteneur dans un bloc replié.

## Décision

- **Plus de score.** L'état de la page Système vient des mêmes alertes que
  l'accueil et la cloche. « Tout va bien » exige les mesures et l'accès à Docker.
- **Seuils uniques** dans `lib/system-levels.ts` : processeur 80 et 90 %, mémoire
  et disque 85 et 95 %. Le processeur est jugé sur la moyenne des 5 dernières
  mesures, pour ignorer les pics d'une seconde.
- **Services** : les conteneurs en anomalie d'abord, puis Applications et
  Plateforme (Martylab, Portainer, cloudflared).
- **Confirmation dans la ligne** pour arrêter et redémarrer. Elle prévient quand
  l'action peut couper l'accès à Martylab. Le contrôle des droits reste côté API.

## Conséquences

- Le tableau des conteneurs quitte la page Système, remplacé par un lien vers
  Services. L'image et l'identifiant se lisent dans la fenêtre des logs.
- Les boutons « Actualiser » disparaissent : les données se rafraîchissent seules.
- Les seuils des notifications push restent réglés côté backend.

---

# ADR-028 — Console : utilisable au doigt, sessions conservées

**Statut : Acceptée** (complète l'ADR-021, dont les règles de sécurité ne changent pas)

## Contexte

Sur téléphone, la Console obligeait à taper chaque commande. Changer d'onglet
effaçait les résultats et coupait le terminal ouvert.

## Décision

- **Commandes cliquables** : une lecture part au toucher ; une commande qui vise
  un conteneur propose la liste des noms.
- **Confirmation sur place**, avec le même composant que Services
  (`InlineConfirm`). Annuler est noté dans la sortie.
- **Onglets Commandes et Terminal gardés en mémoire** tant que la page est
  ouverte. Une session de terminal reste donc ouverte quand on change d'onglet ;
  quitter la page la ferme, et la limite de 30 minutes d'inactivité demeure.
- **Touches Échap, Tab, Ctrl+C et flèches** sous le terminal, sur mobile.

## Conséquences

- La liste blanche, les droits, le second facteur et l'audit restent côté backend.
- Le journal d'audit se met à jour seul ; son bouton « Actualiser » disparaît.

---

# ADR-029 — Univers Matchday, Photos et Jellyfin : le contenu d'abord

**Statut : Acceptée**

## Contexte

Les trois pages ouvraient sur des compteurs et des cartes identiques. Un univers
arrêté affichait des consignes techniques à tout le monde, et « non configuré »
apparaissait pendant le chargement. Les images étaient des vignettes, ou des
affiches Jellyfin en taille d'origine.

## Décision

- **Un élément en grand par page** : le match en cours ou le prochain, le dernier
  album créé, le titre à reprendre. Le reste suit en listes ou en grilles.
- **Martylab affiche, l'application agit** : pronostiquer, ouvrir un album ou
  reprendre un film ouvre l'application dans un nouvel onglet.
- **Tailles d'image bornées** : `?size=preview` pour Immich, `?kind=backdrop`
  pour Jellyfin. Toute autre valeur est refusée. Le backend demande à Jellyfin
  des affiches de 600 px et des fonds de 1600 px au plus.
- **États communs** (`UniverseStatus`) : chargement, non connecté, arrêté, accès
  refusé. Les noms de variables ne sont montrés qu'à l'administrateur.
- **Pronostics masqués** quand aucun compte Matchday n'est relié : ceux que lit
  Martylab sont alors ceux du compte de service.

## Conséquences

- Les liens vers un album (`/albums/{id}`) et un titre (`/web/#/details?id=`)
  dépendent des adresses des interfaces web d'Immich et de Jellyfin.
- La version et le système du serveur Jellyfin quittent la page.
