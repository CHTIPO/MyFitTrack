# CLAUDE.md — mémoire de travail MyFitTrack (fichier réservé à Claude)

> **Règle d'usage (demandée par l'utilisateur)** : lire CE fichier au début de chaque session à la place de l'historique de conversation. **À chaque nouvelle demande de l'utilisateur, mettre ce fichier à jour** (section « Journal des demandes » + toute autre section impactée), puis le commiter/pousser avec le reste.
> Ne jamais y écrire de secret (clé `service_role`, secret OAuth Google, mot de passe SMTP, etc.).

## 1. Projet et utilisateur
- Utilisateur : francophone (Europe/Paris), plan Claude gratuit. Répondre **en français**, concis, résumer ce qui a été testé (et ce qui ne l'a pas été).
- **MyFitTrack** : web-app de coaching (espaces coach / athlète / records / admin), vraie authentification + base de données, hébergement gratuit.
- Hébergement : **GitHub Pages + Supabase**.
  - Dépôt : `CHTIPO/MyFitTrack` (public). Clone de travail : `/home/claude/myfittrack` (branche `main`, le push fonctionne ; git affiche un avis « repository moved » → filtrer avec `grep -v -i moved`).
  - Site : https://chtipo.github.io/MyFitTrack/ et `/admin/`.
  - Supabase : projet `nudszxtexlboxyecojtp` (eu-west-3).
  - Superadmin : compte Google admin@exemple.invalid via `/admin`.
  - Comptes de test en base : admin, coach `coach@exemple.invalid` (id 00000000-0000-0000-0000-000000000000), athlète `athlete@exemple.invalid`.

## 2. Contraintes de sécurité / consignes à respecter
- Accès uniquement à `D:\Claude` côté PC de l'utilisateur (les outils `mcp__remote-devices__*` ne sont plus disponibles ; on travaille dans le clone cloud).
- Ne jamais stocker/afficher de mot de passe dans du code d'artefact ; ne jamais prétendre qu'un e-mail est envoyé sans confirmation ; afficher toute valeur venant de la base avec `esc()` / `textContent`.
- Jamais la clé `service_role`, le secret client Google ou le mot de passe SMTP dans le dépôt ou le chat. (Le secret Google a fuité sur une capture → l'utilisateur devait le renouveler, statut inconnu.) `SMTP_USER`/`SMTP_PASS` sont saisis par l'utilisateur dans les secrets des Edge Functions Supabase.
- Ne pas créer les comptes de l'utilisateur ; les étapes d'identité/Google sont les siennes.
- Le sandbox ne joint pas supabase.co / github.io / polices / jsdelivr : les tests se font en **mode démo** (données fictives). Ne pas tester quels hôtes réseau passent.
- Outils refusés dans cette session : Glob, Grep, EnterWorktree, ExitWorktree → utiliser Bash pour chercher. Le déploiement d'artefacts n'est pas utilisé pour ce projet.

## 3. Architecture technique
- **Build** : `python3 src/build_supabase.py` génère `docs/index.html` et `docs/admin/index.html` à partir de `src/cadence.html` (source d'origine) + patchs littéraux/regex.
  - `lit(a,b)` exige **exactement une occurrence** de `a`. `sub()` n'a pas de rétro-références → utiliser `re.sub(..., lambda m: ...)`.
  - Chaînes Python en triple guillemets : un `\'` JS s'écrit `\\'` dans le build.
  - Attention à l'ordre des patchs : un `lit` peut casser si un patch précédent a modifié la chaîne ciblée (adapter le patch d'origine plutôt qu'en ajouter un).
  - Les fichiers `src/coach_profile.js` et `src/records_view.js` sont insérés (concaténés) dans le script avant `function viewAsPanel(){`.
  - Sections de patchs : « 14 » gérer mes athlètes, « 15 » mise en page athlète, « 16 » barre coach, « 17 » sélecteur coach/prog athlète, « 18 » programmations publiques, + bloc records/CSS avant « 18 ».
- **Vérifs obligatoires après chaque build** : `node --check` sur chaque `<script>` des deux HTML ; tests Playwright (`NODE_PATH=$(npm root -g) node /tmp/tNN.js`) : `/tmp/t17.js` (audit de débordement horizontal, doit finir par « done »), `/tmp/t21.js` pages athlète, `/tmp/t30–t35.js` (publiques, athlètes coach, records). Les scripts /tmp peuvent avoir disparu : les recréer au besoin.
  - Démo : `file:///home/claude/myfittrack/docs/index.html?demo=coach|coache|admin|observateur#route`.
- **Fichiers client** :
  - `src/shim_supabase.js` : émule `claude.use('db'|'user')` avec supabase-js ; expose `window.MFT_API` {refreshCards, addProgram (retourne l'id), updateProgram, delProgram, saveReview…, searchPrograms, listCoaches, chooseCoach, setProgram, followProgram(pid,on), programFollowers, removeFollower, athleteProfile, refreshCollections, reloadMe, uploadCoachImage, saveMyProfile…} ; `window.__myPrograms` (programmes suivis), `__myProgram`, `__coachCard`, `__myProfile`, `__role`.
  - `src/coach_card.js` : `MFT_coachCard`, `MFT_sessionsHtml` (affiche la date des séances), `MFT_media`, `MFT_safeUrl`.
  - `src/coach_profile.js` : profil coach, profil athlète, sélecteur coach/programmation (`CP`, `cpickHtml`, `cpickAct`), menu Athlètes du coach (`UT`, `viewUsers`, `memberRowC`, `viewUsersProg`, `viewAthPR`, `viewAthProfile`, `utAct`), programmations publiques (`viewPublic` coach, `viewPubAth` athlète, `PUB`, `pubResHtml`, `pubLoad`, `progList`, `progAct`, `progForm`).
  - `src/settings_menu.js` : roue crantée, menu latéral Réglages, pages `modifier|mdp|options|apropos|cgu|supprimer`, profil lecture seule.
  - `src/records_view.js` : page Records (catalogue `REC_CAT`, `viewRecords`, `recAct`). L'ancienne vue est renommée `viewRecordsOld` (ne plus l'utiliser).
  - `src/demo_client.js` : faux Supabase en mémoire pour `?demo=` (programmes = pseudo-athlètes, `T.follows`, `T.pf`).
  - `src/cadence.html` : app d'origine. Repères : `viewCoach()` (~l.545, Programmation du coach), `weekBlock`, `coachCard`, `composer`, `heroHtml`, `bottomBar`, `groups()`, `varNameOf()` (`1_RM_` si unité kg sinon `PR_` + slug), handler de formulaire `kind==='record'` / `'session'`.
- **Routes** : athlète `coache`, `records`, `profil`, `moncoach`, `publiques` ; coach `coach`, `utilisateurs`, `publiques`, `monprofil`, `prs`, `athprofil` (`body.coach-mode` + `ath-mode`). Barre coach `bar bar4` : Programmation, Programmations publiques (icône calendrier + bonhomme, libellé court « Publiques » sur mobile), Athlètes, Mon profil. Barre athlète aussi `bar4` : Séances, Programmations publiques, Records, Profil.
- **Palette définitive** : mode sombre = fond #000000, cartes #151515, surélevé #242424, accent Slate Blue #8198B3, texte #F2F3F4, secondaire #929292. Mode clair adapté : fond #f2f3f4, surface #fff, surface-2 #e6e8ea, encre #151515, muted #5f6368, accent #4a627f, accent-soft #dde4ec, hero #151515.

- **PWA** (mobile/tablette, aussi installable sur ordinateur) : `src/pwa/manifest.webmanifest` et `src/pwa/sw.js` sont copiés dans `docs/` par le build (`sw.js` reçoit un hash de build → met à jour le cache). Icônes générées par `python3 src/make_icons.py` → `docs/icons/` (logo : initiales « MFT » stylisées (polygones italiques dans `make_icons.py`) seules et centrées ; ni personnage ni barre ; Slate Blue #8198B3 sur noir, fin contour blanc ; dessiné en code dans `make_icons.py`, supersamplé x4). Les balises (manifest, theme-color clair/sombre, apple-touch-icon, enregistrement du SW, bouton « Installer l'app » `#install-btn` via `beforeinstallprompt`) sont injectées dans `docs/index.html` **dans le vrai `<head>`** (juste avant `</head>` de la 1re ligne ; variable `PWA_HEAD` du build). ATTENTION : le document généré a son `<head>` fermé avant `<title>` ; les balises placées après (dans le `<body>`) ne sont PAS prises en compte par Chrome (cause de l'échec d'installation + icône « G » constatés) — vérifier avec CDP `Page.getAppManifest` (url non vide) et `Page.getInstallabilityErrors`. **Pas** de manifeste ni de SW pour `/admin/` (le SW ignore `/admin/`). SW : navigation réseau d'abord avec repli sur le cache, statiques stale-while-revalidate, jamais d'interception des appels Supabase (autre origine). Le bouton `#install-btn` s'affiche sur appareil tactile hors mode standalone : s'il y a `beforeinstallprompt` il lance l'installation, sinon il ouvre une fenêtre d'aide (menu ⋮ → Installer / Partager → Sur l'écran d'accueil). Diagnostic fait : Chromium (Playwright, sous-chemin /MyFitTrack/) ne remonte aucune erreur d'installabilité ; sur le téléphone de l'utilisateur Chrome affichait « Impossible d'installer cette appli » avec une icône « G » générique, cause réelle trouvée au 2e retour : balises manifest dans le body (voir ci-dessus). Sur iPhone/iPad : installation manuelle via Partager → « Sur l'écran d'accueil » (pas de bouton).

## 4. Base Supabase
- Tables : `profiles` (…, coach_id, athlete_id, program_id, avatar_url, banner_url, bio, réseaux…), `athletes(id text, data jsonb, updated_at, coach_id)`, `sessions(id, athlete_id, data jsonb, updated_at)`, `records`, `coach_programs(id, coach_id, title, description, level, position, created_at, sessions jsonb (obsolète), athlete_id text)`, `coach_reviews`, `superadmins`, `signup_attempts`, **`program_follows(user_id, program_id, created_at)`** (RLS activée, accès via fonctions security definer). Bucket storage `coach-media`.
- **Programmation = pseudo-athlète** : un trigger sur `coach_programs` crée une ligne `athletes` `p_<uuid sans tirets>` (`data.program=true`, `name`=titre, `goal`=description/objectif, `progId`) ; update synchronise nom/objectif ; delete supprime sessions + ligne. Les séances d'une programmation sont dans `sessions` (athlete_id = pseudo-athlète). Le client filtre `a.program` hors des listes d'athlètes (`sortedAthletes`).
- Fonctions (security definer) : `my_role`, `my_athlete`, `activate_user`, `activate_me`, `apply_signup_meta`, `detach_athlete`, `choose_coach`, `set_program`, `list_coaches`, `my_program`, `my_programs`, `follow_program(prog,follow)`, `search_programs(q)` (recherche multi-mots sur titre+description, score, populaires d'abord via nb d'abonnés, renvoie followers/following/sessions/coach), `coach_card(cid)`, `program_sessions(aid)`, `coach_program_followers()`, `remove_program_follower(prog,uid)`, `athlete_profile(uid)` (coach : ses athlètes + abonnés de ses programmes ; admin), trigger `sync_athlete_name`.
- Edge Functions : `signup` v7, `admin-users` v3 (sources uniquement dans Supabase).
- Migrations récentes : auto_activate_athletes, detach_athlete_observer_fix, athlete_profile_media_and_name_sync, athlete_choose_coach_program, public_program_search, search_programs_all_roles, program_sessions, programs_backed_by_athlete_rows, program_follows_and_popular_search, coach_program_followers_and_athlete_profile.

## 5. Règles métier en place
- Plus d'approbation du coach : athlète inscrit avec `?coach=` → rattaché au coach ; sans lien → actif avec planning vide. Si le coach est retiré, l'athlète reste actif (coach_id null, records conservés, séances du coach supprimées).
- Athlète : profil éditable (bannière/avatar/nom/bio/téléphone), chip « Mon coach » → `#moncoach`. Hero : initiales du coach (bouton → fenêtre « Coach et programmation »), sous-ligne « Coach - Programme (par X) ».
- Fenêtre « Coach et programmation » (athlète) : coachs en haut (changer / se détacher), dessous « Mes programmations » (programmes suivis ; filtrés sur le coach sélectionné, sinon toutes) avec « Ne plus suivre » ; **plus de recherche** dans cette fenêtre.
- Onglet athlète « Programmations publiques » : populaires d'abord, recherche par mots-clés (titre/description), bouton Suivre/Ne plus suivre, séances dépliables.
- Coach – « Programmations publiques » : même interface que Programmation (aside « Mes programmations publiques » + création, hero avec nom de la programmation et objectif en sous-titre, calendrier, séances du jour, composer, édition nom/objectif/niveau, suppression avec confirmation) + recherche de toutes les programmations en bas.
- Coach – menu Athlètes : menu latéral « Mes athlètes » / « Programmations publiques ». Mes athlètes : photo+nom, rôle, « Voir les PR » (→ `#prs`, vue Records en lecture seule), « Profil » (→ `#athprofil`), retirer. Programmations publiques : liste dépliable des abonnés (photo+nom), « Profil », « Retirer de la programmation » ; **pas de PR ni de rôle** pour les abonnés.
- Records : onglets **Lift / Gym / Cardio / Benchmarks** (+ « Autres » pour les mouvements hors catalogue), pastilles de catégories colorées, recherche, ligne dépliable (historique, courbe, ajout de perf), « + Mouvement personnalisé ». Catalogue dans `REC_CAT` (`records_view.js`).
  - **Lift** (kg) : Squats, Cleans (Clean, Power Clean, Hang Clean, Hang Power Clean, Muscle Clean, Clean Pull, Clean Deadlift), Snatches (idem), Presses (sans « Shoulder Press » doublon), Jerks (sans Power Jerk), Deadlifts, Autres lifts. Pas de variantes « Squat Clean/Snatch » (doublons de Clean/Snatch).
  - **Gym** : uniquement poids du corps ou lesté — Max Reps, Weighted (kg), Max Distance (handstand walk, bear crawl, sauts). Pas de machines/haltères/poulies.
  - **Cardio** (chrono) : Run, Row, Ski Erg, Assault Bike, Bike Erg, Swim. **Benchmarks** : Girls, Heroes, Classiques (certains en reps).
  - Les noms restent compatibles avec les variables de séance `@1_RM_BACKSQUAT`.

## 6. Journal des demandes (ordre chronologique, plus récent en bas)
Antérieur (avant cette session de reprise) : création de l'app (coach/athlète/records/admin, thème clair/sombre style Mobile-WOD, variables de records, séances multi-blocs, menu burger), auth + base réelle, GitHub Pages + Supabase, Google OAuth/SMTP, inscription sans mot de passe, rôles coach/athlète, onglets admin, renommage coaché→Athlète, profil coach façon Steam, menus « Athlètes » / « Gérer mes athlètes », admin Athlètes (édition, reset mot de passe, voir le coach), records conservés au retrait, édition d'un coach par l'admin = profil complet, athlètes/coachs ne voient pas les rattachés, avis visibles par tous, onglet admin « Supervision », responsive tous écrans, refonte de l'affichage athlète.

Cette longue session :
1. Retrait de l'approbation coach (rattachement auto par lien, sinon planning vide).
2. Profil athlète « Mon profil » (similaire au profil coach sans programmes/réseaux/avis) + coach cliquable.
3. Retrait des panneaux « À venir » / « Derniers records » du planning athlète.
4. Navigation coach alignée sur celle de l'athlète.
5. Initiales du coach dans le hero + fenêtre changer de coach / suivre une programmation publique.
6. Recherche de programmations publiques sans coach obligatoire ; onglet coach « Programmations publiques ».
7. Composition des programmations (séances/blocs) depuis l'onglet Programmation façon athlète ; bouton renommé « Programmations publiques ».
8. Palette de couleurs (captures) → « Palette définitive » noir pur / Slate Blue, adaptée clair/sombre.
9. Bouton Publiques placé après Programmation avec icône bonhomme ; page Programmations publiques clonée de Programmation (« Mes programmations publiques », nom de la prog, objectif) — commit e1440fa.
10. Fenêtre athlète simplifiée (coachs en haut, programmes suivis dessous, sans recherche) + onglet athlète « Programmations publiques » (populaires, recherche mots-clés) — commit 8da1d1f.
11. Menu Athlètes du coach avec sous-menu, Voir les PR (lecture seule), Profil, abonnés par programmation — commit 3aa82bb.
12. Page Records refaite (onglets, catalogue complet, couleurs, recherche) — commit d08908f.
13. Gym limité aux mouvements de salle puis cohérence du Lift — commit 834f9b2.
14. Gym = poids du corps ou lesté uniquement — commit 1ad7b23.
15. Création de ce fichier `CLAUDE.md` comme mémoire : le lire au démarrage, le mettre à jour à chaque demande — commit 1db1bec.
16. Transformation en PWA (mobile et tablette) : manifeste, service worker, icônes, bouton Installer — commit c43b256.
18. « Toujours impossible d'installer, logo G gris » → cause : balises PWA hors `<head>` ; déplacées dans le vrai head, manifeste désormais détecté par Chromium.
19. Installation OK. Logo remplacé : personnage réalisant un snatch (mêmes couleurs/DA) ; le hash du SW inclut maintenant les icônes.
20. Logo affiné : formes plus lisses (supersampling), disques de barre rectangulaires, fin contour blanc autour du personnage.
21. Logo redessiné d'après l'image de référence fournie (pictogramme haltérophile) : disques strictement rectangulaires (angles vifs), mêmes couleurs + contour blanc.
22. Logo : disques classés du plus gros (intérieur) au plus petit (extérieur) ; personnage arrondi (membres effilés, extrémités et buste arrondis).
23. Logo : silhouette plus naturelle (proportions, coudes, genoux, pieds).
24. Logo : bas du corps homogène (bassin de même largeur que la taille, cuisses/mollets/pieds en une seule ligne continue).
25. Logo : personnage remplacé par le pictogramme fourni (suspendu, bras en V, torse en trapèze inversé, jambes écartées en V) ; barre et disques inchangés.
26. Logo : personnage IDENTIQUE à l'image fournie (image réutilisée telle quelle : `src/assets/pictogram_ref.png`, barre du haut retirée, redimensionnée, remplie en Slate Blue + contour blanc par dilatation OpenCV) ; barre et disques inchangés.
27. Mobile (≤640px), coach › Athlètes › Mes athlètes : disposition en grille (nom, rôle pleine largeur, boutons « Voir les PR » / « Profil » alignés sur 2 colonnes égales, « Retirer » centré dessous) — CSS ajouté en fin du bloc media de la section « 15 » du build.
28. Profils coach/athlète plus lisibles : en-tête en grille (avatar chevauchant la bannière, nom/sous-titre/note sous la bannière, plus de texte sur l'image), textes 15px, titres plus grands, espacements — CSS « profils coach / athlète » dans la section 15 du build.
29. Photo de profil agrandie (128px ordinateur, 104px mobile ≤520px) sur les profils coach/athlète.
30. Photo de profil à côté du nom/prénom, sans chevaucher la bannière (en-tête sous la bannière, avatar centré verticalement avec le texte).
31. « Mon profil » coach et athlète en **lecture seule** (comme vu par les autres : plus de formulaires ni de carte Apparence/Compte). Roue crantée en haut à droite (`gearBtn()`) → menu latéral (`#set-drawer`) : Modifier mon profil (`#modifier`, formulaires déplacés ici), Changer mon mot de passe (`#mdp`, mot de passe actuel requis, `MFT_API.changePassword`), Options (`#options`, thème), À propos (`#apropos`), CGU et confidentialité (`#cgu`, texte générique à faire valider), Supprimer mon compte (`#supprimer`, saisie « SUPPRIMER », `MFT_API.deleteAccount` → RPC `delete_my_account`), Déconnexion. Code dans `src/settings_menu.js` (inséré après records_view.js ; `SETR` = routes de réglages, `viewSet`, `viewMyCoach` lecture seule, `viewProfilRO`). Migration Supabase `delete_my_account` (security definer : coach → athlètes détachés, programmes/avis supprimés ; athlète → séances, records et fiche supprimés ; puis profil + auth.users). **Non testée sur de vraies données.**
32. Profil coach = même mise en page que le profil athlète (hero sombre « Profil » avec initiales + roue crantée, puis carte) ; page « Modifier mon profil » : encadré « les informations présentes seront visibles par les autres utilisateurs » (`visNote()`) ; **champ Téléphone retiré de tous les profils** (coach, athlète, formulaires admin, affichage admin ; l'Edge Function admin-users écrit phone='' à la mise à jour, colonne `profiles.phone` conservée mais inutilisée).
33. Bouton « Se déconnecter » (en-tête) et boutons de thème (en-tête + héros) masqués dans l'app (classe `user-app` sur `<html>`, hors `/admin/`) : déconnexion et thème uniquement via la roue crantée (Déconnexion / Options). `#logout-btn` reste dans le DOM (caché) car le menu le déclenche par `.click()`.
34. Logo : personnage retiré, remplacé par les initiales « MFT » stylisées (lettres italiques à angles vifs dessinées en polygones dans `make_icons.py`) sous la barre à disques rectangulaires ; mêmes couleurs (Slate Blue sur noir) + contour blanc fin. `src/assets/pictogram_ref.png` n'est plus utilisé (plus de dépendance numpy/opencv).
35. Logo : barre d'haltère et disques retirés ; seules les initiales « MFT » stylisées restent, centrées (Slate Blue sur noir, contour blanc fin).
36. Logo : fond stylisé (halo Slate Blue sombre au centre, fines bandes obliques de même inclinaison que les lettres, liseré arrondi — liseré absent sur l'icône maskable) ; lettres MFT inchangées.
37. Logo plus visible : fond plus contrasté (halo, bandes et liseré plus clairs), contour blanc plus épais, lettres plus grandes (marges réduites : 8,5 % / 10 % / maskable 17 %).
38. **Options enrichies** (page `#options`, athlète et coach) : **Langue** FR/EN (`src/i18n.js` + `src/i18n_dict.py` : dictionnaire exact + motifs regex, traduction des nœuds de texte/attributs par MutationObserver ; défaut FR ; choix dans `localStorage['mft-lang']` ; dates via `window.MFT_LOCALE` (`'fr-FR'` remplacé au build) ; sélecteur FR/EN aussi sur l'écran de connexion ; contenus saisis par les utilisateurs non traduits ; **tout nouveau texte UI doit être ajouté à `i18n_dict.py`**) ; **Mode pause** (athlète : vacances/blessure/non disponible + date + note, visible du coach seulement : pastille dans Mes athlètes et profil athlète vu par le coach ; coach : Disponible/Indisponible affiché sur sa fiche coach) ; **Synchronisation** (athlète, liste Strava/Garmin/Apple Santé/Health Connect/Polar, boutons désactivés « Bientôt disponible », aucun connecteur) ; **Signaler un bug** et **Contacter le développeur** (enregistrés en base, table `feedback`, RPC `send_feedback` limitée à 5/h ; lus par l'admin dans l'onglet **Retours** ; aucun e-mail envoyé). Migration `options_pause_feedback` (colonnes `profiles.pause_status/pause_note/pause_until`, garde du trigger `profiles_guard` : le coach ne peut pas modifier la pause d'un athlète, `set_my_pause`, `coach_card`/`athlete_profile` étendues, `feedback`, `admin_feedback`, `admin_feedback_done`). Confirmation de suppression de compte : « SUPPRIMER » ou « DELETE ». Testé en démo uniquement (FR/EN, 390 et 1100 px).
39. Options › Langue : même taille/style que le sélecteur de thème (`.seg` pleine largeur, boutons égaux) ; la variante `.lang-seg` centrée a été retirée.
17. Retour utilisateur : « le bouton n'existe pas et je ne peux pas l'installer » (capture Chrome Android : Installer grisé, icône G) → bouton Installer toujours visible sur tactile + fenêtre d'aide si l'installation directe n'est pas proposée.

## 7. Points ouverts / à savoir
- Tout a été testé en **mode démo uniquement** ; pas de test réel contre Supabase (lectures/écritures, upload d'images, e-mails de l'Edge Function, appareils réels). À signaler à l'utilisateur à chaque livraison.
- Un athlète avec un coach sélectionné ne voit pas dans la fenêtre les programmes suivis d'un autre coach (conséquence de la règle demandée).
- `delete_my_account` : différent de la suppression par l'admin (qui conserve records/fiche) : ici l'athlète voit ses données effacées. Migration appliquée mais jamais exécutée en vrai.
- Idée en attente : onglet « Gymnastique » séparé si l'utilisateur veut réintégrer les mouvements CrossFit (muscle-ups…) hors Gym ; ici ils sont dans Gym (poids du corps).
- La recherche de programmes ne tient pas compte des accents (« preparation » ≠ « préparation »).
