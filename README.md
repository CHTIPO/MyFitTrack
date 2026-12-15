# MyFitTrack : version avec authentification réelle

Dossier : `D:\Claude\MyFitTrack`. Prérequis : Node.js 22.13 ou plus récent (aucun autre paquet à installer).

## Démarrer
1. Copiez `.env.example` en `.env` et renseignez au minimum `ADMIN_EMAIL` (votre adresse), `ADMIN_FIRST`, `ADMIN_LAST`.
2. Double-cliquez sur `start.cmd`, puis ouvrez http://localhost:3000.
3. Au premier démarrage, un compte administrateur est créé et un **mot de passe temporaire** est envoyé à `ADMIN_EMAIL`.
   Sans SMTP configuré, il est écrit dans le dossier `outbox\` (fichier texte). Connectez-vous : le changement de mot de passe est obligatoire.

## Authentification
- Connexion par adresse e-mail + mot de passe. Bouton **Créer mon compte** (prénom, nom, e-mail).
- À la création, un **mot de passe temporaire** (12 caractères aléatoires, valable 24 h) est envoyé par e-mail.
- À la première connexion, **le changement du mot de passe est obligatoire** : rien d'autre n'est accessible avant (le serveur refuse les autres requêtes).
- **Mot de passe oublié** : nouveau mot de passe temporaire par e-mail, même obligation de changement.
- Un nouveau compte est « en attente » : l'administrateur l'associe à un profil de coaché dans **Utilisateurs**, ce qui envoie un e-mail de confirmation.

## Sécurité mise en place
- Mots de passe hachés avec scrypt et sel aléatoire. Jamais stockés ni journalisés en clair.
- Session par cookie HttpOnly + SameSite=Strict, valable 12 h, révoquée à la déconnexion et au changement de mot de passe.
- Verrouillage 15 min après 5 échecs ; limitation du nombre de tentatives (connexion, création, oubli) ; réponses identiques que l'adresse existe ou non.
- Droits appliqués **côté serveur** : un coaché ne lit et n'écrit que son profil ; il ne peut que valider ses séances (`done`, `rpe`, `feedback`) et gérer ses records ; seuls les administrateurs gèrent les accès, les séances et les e-mails.
- En-têtes de sécurité (CSP, nosniff, anti-frame), contrôle de l'origine et du type JSON sur les écritures.
- Journal d'audit (table `audit`) : connexions, échecs, changements de mot de passe, accès accordés.

## Fichiers
| Fichier | Rôle |
|---|---|
| `server\server.js` | Serveur HTTP, authentification, API, base SQLite, envoi SMTP |
| `app\index.html` | Application (écran de connexion + MyFitTrack) |
| `db\myfittrack.db` | Base SQLite (données de démonstration, aucun compte) |
| `db\schema.sql` | Schéma de référence |
| `db\export\*.json` | Données initiales (importées si la base est vide) |
| `.env.example` | Modèle de configuration |
| `scripts\backup.ps1` | Sauvegarde datée de la base |

## Avant d'ouvrir à de vrais utilisateurs
1. **HTTPS obligatoire** : placez le serveur derrière un proxy inverse HTTPS (Caddy, nginx, IIS) puis mettez `COOKIE_SECURE=1` et `APP_URL=https://...`. En HTTP simple, les mots de passe circulent en clair sur le réseau.
2. Configurez le SMTP (voir `.env.example`). Sans SMTP, personne ne reçoit son mot de passe temporaire.
3. Gardez `HOST=127.0.0.1` tant que le proxy n'est pas en place.
4. Supprimez les données de démonstration (athlète Tom Bernard) et le journal d'e-mails importé.
5. Planifiez `scripts\backup.ps1` et testez une restauration.
6. `.env` et `db\` contiennent des données sensibles : ne les partagez pas.

## Ce qui a été testé et ce qui ne l'a pas été
Testé (sous Linux, Node 22, faux serveur SMTP local) : 49 contrôles d'API (création de compte, mot de passe temporaire, changement obligatoire, verrouillage, oubli, droits coach/coaché/administrateur) et un parcours complet dans un navigateur.
Non testé : démarrage sous Windows avec `start.cmd`, SMTP réel (modes `ssl` et `starttls`), HTTPS, montée en charge.
L'application publiée dans Claude n'est pas modifiée et continue d'utiliser ses propres accès.

## Mise en ligne
Voir `deploy/GUIDE.md` (Oracle Cloud Always Free, Caddy + HTTPS, sauvegardes). Variable `TRUST_PROXY=1` derrière un proxy.

## Version GitHub Pages + Supabase (docs/)
`docs/index.html` est généré par `python3 src/build_supabase.py` (sources : `src/cadence.html`, `src/shim_supabase.js`, `src/config.js`).
Authentification et base : projet Supabase `myfittrack` (Paris). Les clés de `src/config.js` sont publiques ; les données sont protégées par des règles RLS (migration `myfittrack_schema_v1` dans Supabase). Le premier compte créé devient administrateur. Ne jamais mettre la clé `service_role` dans le dépôt.

## Rôles
- **Admin** (super-administrateur, Google) : gère les comptes (modifier, réinitialiser, supprimer, rattacher un coaché à un coach). Aucun accès aux données d'entraînement.
- **Coach** : inscription libre (nom, prénom, programme, niveau, contact public). Programme ses coachés, valide les inscriptions faites via son lien `?coach=<id>`.
- **Coaché / Observateur** : rattachés à un coach, voient uniquement leur profil.
Les règles d'accès sont dans la base (RLS) ; migrations Supabase : `myfittrack_schema_v1`, `superadmin_google_only`, `temp_password_flow`, `profiles_phone`, `roles_coach_admin`. Fonctions serveur : `signup`, `admin-users`.
