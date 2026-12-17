# Dictionnaire français -> anglais (clés avec apostrophes droites ; le moteur normalise ' en ')
EN = {}
def add(pairs):
    for fr, en in pairs: EN[fr] = en

# ---- navigation, titres, boutons communs
add([
("Rechercher un nom, un e-mail, un coach…","Search a name, an email, a coach…"),("Rechercher un coach, un e-mail, un programme…","Search a coach, an email, a program…"),("Aucun résultat.","No results."),("‹ Précédent","‹ Previous"),("Suivant ›","Next ›"),
("Séances","Sessions"),("Records","Records"),("Profil","Profile"),("Mon profil","My profile"),("Mes records","My records"),
("Programmation","Programming"),("Programmations","Programs"),("Programmations publiques","Public programs"),("Publiques","Public"),
("Athlètes","Athletes"),("Athlète","Athlete"),("Coach","Coach"),("Coachs","Coaches"),
("Administration","Administration"),("Supervision","Supervision"),("Retours","Feedback"),("Admin","Admin"),
("Navigation athlète","Athlete navigation"),("Navigation coach","Coach navigation"),("Mon espace","My space"),("Espace coach","Coach space"),
("Ma programmation","My program"),("Mes athlètes","My athletes"),("Mes programmations","My programs"),("Mes programmations publiques","My public programs"),
("Mon coach","My coach"),("Mon profil coach","My coach profile"),("Coach et programmation","Coach and program"),("Changer de coach ou de programmation","Change coach or program"),
("Réglages","Settings"),("Options","Options"),("Déconnexion","Log out"),("Se déconnecter","Log out"),("Fermer","Close"),("Annuler","Cancel"),
("Enregistrer","Save"),("Modifier","Edit"),("Supprimer","Delete"),("Copier","Copy"),("Actualiser","Refresh"),("Rechercher","Search"),("Mettre à jour","Update"),
("Suivre","Follow"),("Ne plus suivre","Unfollow"),("Voir les PR","View PRs"),("Masquer les PR","Hide PRs"),("Retirer","Remove"),
("Retirer de mes athlètes","Remove from my athletes"),("Retirer de la programmation","Remove from program"),("Confirmer le retrait","Confirm removal"),
("Confirmer la suppression","Confirm deletion"),("Chargement…","Loading…"),("Choisir…","Choose…"),("Autres","Others"),("Tous","All"),("Aucun","None"),
("Installer l'app","Install the app"),("Installer MyFitTrack","Install MyFitTrack"),("Basculer entre clair et sombre","Switch between light and dark"),
("← Retour","← Back"),("← Retour aux athlètes","← Back to athletes"),("← Retour à mon profil","← Back to my profile"),("← Retour aux coachs","← Back to coaches"),
("Retour à la connexion","Back to sign in"),("Ordinateur","Desktop"),("Tablette","Tablet"),("Mobile","Mobile"),("Affichage","Display"),("Rôle","Role"),
("Informations","Information"),("Information :","Information:"),("Compte","Account"),("Statut","Status"),("Variable","Variable"),("Niveau","Level"),
("Voit","Sees"),("Peut","Can"),("Ne voit pas","Does not see"),("Son profil","Own profile"),("Gestion","Management"),("Lecture seule","Read-only"),
("Aujourd'hui","Today"),("Semaine précédente","Previous week"),("Semaine suivante","Next week"),("Séance du jour","Today's session"),
("Aucune séance ce jour","No session this day"),("Rien de prévu ce jour","Nothing planned this day"),("À faire","To do"),("En retard","Late"),("Faite","Done"),
("À rattraper","To catch up"),("à venir","upcoming"),("séances faites","sessions done"),("records suivis","tracked records"),("Prochaine séance :","Next session:"),
("Voir cette séance","View this session"),("Modifier la séance","Edit session"),("Séance","Session"),("Séance envoyée.","Session sent."),("Séance mise à jour.","Session updated."),
("Séance validée. Bravo !","Session completed. Well done!"),("Programmer une séance","Schedule a session"),("Envoyer la séance","Send session"),
("Titre de la séance","Session title"),("Échauffement, Force, WOD…","Warm-up, Strength, WOD…"),("Consigne générale","General instructions"),("Conseil du coach","Coach's tip"),
("Ressenti de l'athlète","Athlete's feedback"),("Commentaire","Comment"),("Commentaire pour votre coach","Comment for your coach"),("Note","Note"),
("Échauffement","Warm-up"),("Bloc 1","Block 1"),("Nom du bloc","Block name"),("+ Ajouter un bloc","+ Add a block"),("Monter le bloc","Move block up"),("Descendre le bloc","Move block down"),
("Exercices (un par ligne)","Exercises (one per line)"),("Arrondi des charges","Load rounding"),("Rien","Nothing"),
("Ajoutez au moins un exercice.","Add at least one exercise."),("Donnez un titre à la séance.","Give the session a title."),("Donnez un nom à l'exercice.","Give the exercise a name."),
("Variables de records","Record variables"),
("Cliquez une variable pour l'insérer dans ce bloc, avec le pourcentage saisi, ou écrivez-la :","Click a variable to insert it into this block with the entered percentage, or type it:"),
("(pourcentage ignoré pour un chrono)","(percentage ignored for a time)"),
(". La charge est calculée pour chaque athlète et se met à jour avec ses records tant que la séance n'a pas eu lieu.",". The load is calculated for each athlete and updates with their records until the session takes place."),
("Utilisez le formulaire ci-dessous pour programmer le","Use the form below to schedule"),
("Les variables apparaîtront dès que ce athlète aura enregistré un record dans son espace.","Variables will appear once this athlete has saved a record in their space."),
("Aucun record trouvé pour cette variable","No record found for this variable"),
("Valider une séance avec son ressenti et un commentaire","Complete a session with feedback and a comment"),
("Votre coach n'a pas encore programmé de séance.","Your coach hasn't scheduled any session yet."),
("Aucune programmation pour l'instant.","No program yet."),("Aucune programmation publiée.","No program published."),
])

# ---- records
add([
("Lift","Lift"),("Gym","Gym"),("Cardio","Cardio"),("Benchmarks","Benchmarks"),("Squats","Squats"),("Cleans","Cleans"),("Snatchs","Snatches"),("Presses","Presses"),
("Jerks","Jerks"),("Deadlifts","Deadlifts"),("Autres lifts","Other lifts"),("+ Mouvement personnalisé","+ Custom movement"),("Mouvement personnalisé","Custom movement"),
("Rechercher un mouvement","Search a movement"),("Nom du mouvement","Movement name"),("Mes mouvements","My movements"),("Unité","Unit"),
("+ Nouveau record","+ New record"),("Nouveau record !","New record!"),("Record","Record"),("Enregistrer une performance","Save a performance"),
("Aucun mouvement ne correspond.","No movement matches."),("Aucune performance enregistrée.","No performance recorded."),("Aucun record enregistré pour l'instant.","No record saved yet."),
("Les meilleures marques et la progression apparaîtront ici.","Best marks and progress will appear here."),
("Performance enregistrée.","Performance saved."),("Premier record enregistré.","First record saved."),("Entrez un nombre supérieur à zéro.","Enter a number greater than zero."),
("Entrez un temps valide, par exemple 24:35.","Enter a valid time, for example 24:35."),("100 ou 24:35","100 or 24:35"),
("Ceinture, barre guidée…","Belt, smith machine…"),("Barre guidée, avec ceinture…","Smith machine, with belt…"),
("Soulevé de terre","Deadlift"),("Arraché","Snatch"),("Épaulé-jeté","Clean and jerk"),("Développé couché","Bench press"),("Développé militaire","Overhead press"),
("Saut en longueur","Long jump"),("Course à pied","Running"),("mètres","meters"),("répétitions","repetitions"),("Tractions","Pull-ups"),
("Aucun record pour","No record for"),("Record du","Record of"),
])

# ---- profils, coach, pause
add([
("Photo de profil","Profile picture"),("Photo et bannière","Photo and banner"),("Bannière","Banner"),("Retirer la photo","Remove photo"),("Retirer la bannière","Remove banner"),
("Image enregistrée.","Image saved."),("Image retirée.","Image removed."),("Envoi de l'image…","Uploading image…"),("Format non accepté : JPEG, PNG ou WebP.","Unsupported format: JPEG, PNG or WebP."),
("JPEG, PNG ou WebP. L'image est recadrée et réduite automatiquement.","JPEG, PNG or WebP. The image is cropped and resized automatically."),
("Présentation","Bio"),("Parcours, méthode, objectifs…","Background, method, goals…"),("Votre parcours, vos objectifs…","Your background, your goals…"),
("Programme proposé","Offered program"),("Programme proposé (titre du profil)","Offered program (profile title)"),("Niveau du coach","Coach level"),("Tous niveaux","All levels"),
("Débutant","Beginner"),("Intermédiaire","Intermediate"),("Confirmé","Advanced"),("Expert","Expert"),("Prénom","First name"),("Nom","Last name"),("Objectif","Goal"),("Objectif :","Goal:"),
("Objectif à préciser","Goal to be defined"),("Course à pied, musculation, CrossFit…","Running, strength training, CrossFit…"),
("Boutons vers vos pages","Buttons to your pages"),("Laissez vide pour ne pas afficher le bouton. Les liens commencent par https://.","Leave empty to hide the button. Links start with https://."),
("Lien personnalisé","Custom link"),("Pas encore d'avis","No reviews yet"),("Avis","Reviews"),("Laisser un avis","Leave a review"),("Laisser un avis anonyme sur son coach","Leave an anonymous review for your coach"),
("Modifier mon avis","Edit my review"),("Supprimer mon avis","Delete my review"),("Supprimer cet avis","Delete this review"),("Modifier ma note","Edit my rating"),
("Avis enregistré.","Review saved."),("Avis supprimé.","Review deleted."),("Avis impossible pour le moment.","Review not possible right now."),("Choisissez une note.","Choose a rating."),
("Votre expérience avec ce coach…","Your experience with this coach…"),("Votre avis est anonyme : les autres athlètes et les coachs ne voient pas qui l'a écrit.","Your review is anonymous: other athletes and coaches can't see who wrote it."),
("Les athlètes rattachés à ce coach pourront laisser un avis.","Athletes attached to this coach will be able to leave a review."),("Vous","You"),
("Disponible","Available"),("Indisponible","Unavailable"),("Actif","Active"),("Actif (aucune pause)","Active (no pause)"),("Vacances","Vacation"),("Blessure","Injury"),("Non disponible","Unavailable"),("Bientôt","Soon"),
("Chargement du profil…","Loading profile…"),("Chargement du coach…","Loading coach…"),("Profil indisponible","Profile unavailable"),("Athlète introuvable","Athlete not found"),
("Impossible de charger ce coach. Réessayez dans un instant.","Unable to load this coach. Try again in a moment."),("Profil introuvable. Reconnectez-vous.","Profile not found. Please sign in again."),
("Profil enregistré.","Profile saved."),("Profil du coach enregistré.","Coach profile saved."),("Profil d'athlète","Athlete profile"),("Aucun profil d'athlète","No athlete profile"),
("Votre profil","Your profile"),("Nouveau profil","New profile"),("Profil supprimé","Profile deleted"),
("Votre profil public : il s'affiche sur votre lien d'inscription et chez vos athlètes.","Your public profile: it appears on your sign-up link and to your athletes."),

("Athlète : vous gérez vos séances et vos records.","Athlete: you manage your sessions and records."),
("les informations présentes sur cette page (nom, photo, bannière, présentation) seront visibles par les autres utilisateurs.","the information on this page (name, photo, banner, bio) will be visible to other users."),
("les informations présentes sur cette page (nom, photo, bannière, présentation, programme, liens et réseaux) seront visibles par les autres utilisateurs.","the information on this page (name, photo, banner, bio, program, links and social networks) will be visible to other users."),
("Rattaché à :","Attached to:"),("Coach rattaché","Attached coach"),("Votre coach","Your coach"),("Coach :","Coach:"),("Aucun coach rattaché pour le moment.","No coach attached yet."),
("Aucun coach rattaché · touchez les initiales pour en choisir un","No coach attached · tap the initials to choose one"),("Vous n'avez plus de coach.","You no longer have a coach."),
("Aucun coach disponible pour le moment.","No coach available at the moment."),("Aucun coach pour le moment.","No coach yet."),("Me détacher de mon coach","Detach from my coach"),
("Changer de coach remplace votre planning par celui du nouveau coach. Vos records sont conservés.","Changing coach replaces your schedule with the new coach's. Your records are kept."),
("Coach mis à jour.","Coach updated."),("Programmations suivies de votre coach.","Programs followed from your coach."),("Toutes les programmations que vous suivez.","All the programs you follow."),
("Aucune programmation suivie. Trouvez-en dans l'onglet « Programmations publiques ».","No program followed. Find some in the “Public programs” tab."),
("Vous ne suivez plus cette programmation.","You no longer follow this program."),("Programmation suivie.","Program followed."),
])

# ---- gestion des athlètes (coach), programmes publics
add([
("Gérer mes athlètes","Manage my athletes"),("Gérer son profil public et ses liens","Manage your public profile and links"),("Mes athlètes et lien d'inscription","My athletes and sign-up link"),
("Vos athlètes et votre lien d'inscription.","Your athletes and your sign-up link."),("Lien d'inscription","Sign-up link"),("Votre lien d'inscription","Your sign-up link"),("Lien copié.","Link copied."),
("Sélectionné : copiez avec Ctrl+C.","Selected: copy with Ctrl+C."),
("Envoyez ce lien à vos athlètes : ils créent leur compte et sont rattachés à vous automatiquement, avec accès à votre programmation.","Send this link to your athletes: they create their account and are attached to you automatically, with access to your program."),
("Aucun athlète pour l'instant","No athletes yet"),("Aucun athlète pour l'instant. Partagez votre lien d'inscription : vos athlètes apparaissent ici dès leur inscription.","No athletes yet. Share your sign-up link: your athletes appear here as soon as they sign up."),
("Aucun athlète pour l'instant. Un athlète apparaît ici dès qu'il s'inscrit avec votre lien.","No athletes yet. An athlete appears here as soon as they sign up with your link."),
("Partagez votre lien d'inscription (menu Athlètes) : l'athlète apparaîtra ici.","Share your sign-up link (Athletes menu): the athlete will appear here."),
("Aucun athlète.","No athletes."),("Aucun athlète ne suit cette programmation.","No athlete follows this program."),("Athlète retiré.","Athlete removed."),("Athlète retiré de la programmation.","Athlete removed from the program."),
("Athlète supprimé.","Athlete deleted."),("Supprimer ce athlète","Delete this athlete"),("Retirer un athlète (ses records sont conservés)","Remove an athlete (their records are kept)"),
("Consultez les records de vos athlètes ou retirez-en un. Retirer un athlète supprime son rattachement à vous et ses séances ; ses records (ses statistiques) sont conservés.","View your athletes' records or remove one. Removing an athlete detaches them from you and deletes their sessions; their records (statistics) are kept."),
("Consulter les PR de ses athlètes","View your athletes' PRs"),("Athlète affiché","Athlete displayed"),("Athlète à afficher","Athlete to display"),("Coaché","Athlete"),
("Dépliez une programmation pour voir les athlètes qui la suivent.","Expand a program to see the athletes following it."),
("Créez votre première programmation","Create your first program"),("Ajouter une programmation","Add a program"),("Créer la programmation","Create program"),("Informations de la programmation","Program information"),
("Programmation créée.","Program created."),("Programmation enregistrée.","Program saved."),("Programmation mise à jour.","Program updated."),("Programmation supprimée.","Program deleted."),
("Supprimer cette programmation","Delete this program"),("Confirmer : supprimer la programmation et ses séances","Confirm: delete the program and its sessions"),
("Une fois créée, composez ses séances : elle sera ouverte à tous.","Once created, compose its sessions: it will be open to everyone."),
("Vous n'avez pas encore créé de programmation publique.","You haven't created a public program yet."),("Aucune programmation publique ne correspond.","No public program matches."),
("Programmations populaires","Popular programs"),("Programmations de tous les coachs","Programs from all coaches"),("Ouvertes à tous","Open to everyone"),
("Ouvertes à tous, sans être rattaché au coach","Open to everyone, without being attached to the coach"),("Ouvertes à tous, sans être rattaché au coach qui les a créées.","Open to everyone, without being attached to the coach who created them."),
("Nom, description, mots-clés (ex. force débutant)","Name, description, keywords (e.g. beginner strength)"),("Titre, description ou coach","Title, description or coach"),("Titre","Title"),("Description","Description"),
("Programmer des séances par blocs","Schedule sessions by blocks"),("Programmation des séances","Session programming"),("Programmation claire et suivi réactif.","Clear programming and responsive follow-up."),
("Création…","Creating…"),("Création impossible.","Creation not possible."),("La création a échoué. Réessayez dans un instant.","Creation failed. Try again in a moment."),("Modification impossible.","Change not possible."),
("Retirer de la programmation","Remove from program"),
])

# ---- réglages
add([
("Modifier mon profil","Edit my profile"),("Changer mon mot de passe","Change my password"),("À propos de MyFitTrack","About MyFitTrack"),("Version","Version"),("CGU et confidentialité","Terms and privacy"),
("Supprimer mon compte","Delete my account"),("Apparence","Appearance"),("Thème","Theme"),("Auto","Auto"),("Clair","Light"),("Sombre","Dark"),("Auto suit le réglage de votre appareil.","Auto follows your device setting."),
("Langue","Language"),("Français","Français"),("English","English"),
("La langue est enregistrée sur cet appareil. Les contenus écrits par les coachs et les athlètes (séances, descriptions, avis) ne sont pas traduits.","The language is saved on this device. Content written by coaches and athletes (sessions, descriptions, reviews) is not translated."),
("Mode pause","Pause mode"),("Prévenez votre coach quand vous êtes en vacances, blessé ou indisponible. Cette information n'est visible que de votre coach.","Let your coach know when you are on vacation, injured or unavailable. This information is only visible to your coach."),
("Votre disponibilité est affichée sur votre profil coach, visible par les athlètes.","Your availability is shown on your coach profile, visible to athletes."),
("Jusqu'au (facultatif)","Until (optional)"),("Précision (facultatif)","Details (optional)"),("Ex. : de retour le 5 janvier","E.g. back on January 5"),("Ex. : tendinite au genou, reprise douce","E.g. knee tendonitis, gentle return"),
("Mode pause enregistré.","Pause mode saved."),("Mode pause désactivé.","Pause mode turned off."),("Date invalide.","Invalid date."),




("Signaler un bug","Report a bug"),("Décrivez ce qui ne fonctionne pas et comment le reproduire.","Describe what isn't working and how to reproduce it."),("Ex. : impossible d'enregistrer un record","E.g. unable to save a record"),
("Que s'est-il passé ? Que deviez-vous voir ?","What happened? What should you have seen?"),("Joindre la page et le navigateur utilisés (aide à corriger plus vite)","Attach the page and browser used (helps fix it faster)"),
("Envoyer le signalement","Send report"),("Signalement envoyé, merci !","Report sent, thank you!"),("Contacter le développeur","Contact the developer"),
("Une question, une idée, une demande ? Votre message est enregistré et lu par le développeur. Votre nom et votre adresse e-mail de compte lui sont transmis pour pouvoir vous répondre.","A question, an idea, a request? Your message is saved and read by the developer. Your name and account email address are passed on so they can reply."),
("Sujet","Subject"),("Message","Message"),("Envoyer le message","Send message"),("Message envoyé au développeur.","Message sent to the developer."),("Message trop court.","Message too short."),
("Trop de messages envoyés, réessayez dans une heure.","Too many messages sent, try again in an hour."),("Envoi impossible pour le moment.","Sending not possible right now."),("Enregistrement impossible pour le moment.","Saving not possible right now."),
("Bugs signalés et messages envoyés par les utilisateurs depuis Options.","Bugs reported and messages sent by users from Options."),("Aucun retour pour le moment.","No feedback yet."),("(sans titre)","(untitled)"),
("Marquer comme traité","Mark as handled"),("Rouvrir","Reopen"),("Bug","Bug"),("Lecture impossible.","Reading not possible."),
("Changer le mot de passe","Change password"),("10 caractères minimum, avec des lettres et des chiffres.","10 characters minimum, with letters and numbers."),("Mot de passe actuel","Current password"),
("Nouveau mot de passe","New password"),("Confirmer le nouveau mot de passe","Confirm new password"),("Mot de passe modifié.","Password changed."),("Mot de passe actuel incorrect.","Current password is incorrect."),
("Les deux mots de passe ne correspondent pas.","The two passwords don't match."),("Mot de passe trop faible : 10 caractères minimum, avec lettres et chiffres.","Password too weak: 10 characters minimum, with letters and numbers."),
("Mot de passe trop faible.","Password too weak."),("Session expirée : reconnectez-vous.","Session expired: please sign in again."),("Changement impossible.","Change not possible."),
("Mot de passe refusé : 10 caractères minimum, avec lettres et chiffres.","Password rejected: 10 characters minimum, with letters and numbers."),
("MyFitTrack","MyFitTrack"),("carnet de coaching","coaching logbook"),("Espaces","Spaces"),("Coach, athlète et records.","Coach, athlete and records."),("Installation","Installation"),
("L'application s'installe sur téléphone, tablette ou ordinateur (PWA).","The app installs on phone, tablet or computer (PWA)."),("Hébergement","Hosting"),("Site : GitHub Pages. Données : Supabase (Europe).","Site: GitHub Pages. Data: Supabase (Europe)."),
("MyFitTrack est un carnet de coaching : les coachs programment des séances, les athlètes les suivent et enregistrent leurs records.","MyFitTrack is a coaching logbook: coaches schedule sessions, athletes follow them and record their results."),
("Application gratuite, développée et maintenue à titre personnel.","Free app, developed and maintained as a personal project."),
("Conditions d'utilisation","Terms of use"),("Confidentialité","Privacy"),("Données collectées","Data collected"),("Utilisation","Use"),("Visibilité","Visibility"),("Vos droits","Your rights"),
("MyFitTrack est un outil de suivi sportif. Les séances et conseils publiés par les coachs n'ont pas valeur d'avis médical : consultez un professionnel de santé avant de reprendre ou d'intensifier une activité physique. Chaque utilisateur est responsable des contenus qu'il publie et s'engage à ne rien publier d'illicite, d'offensant ou qui porte atteinte à autrui. Un compte peut être suspendu en cas d'abus. L'application est fournie « en l'état », sans garantie de disponibilité continue.",
 "MyFitTrack is a sports tracking tool. Sessions and advice published by coaches are not medical advice: consult a health professional before resuming or intensifying physical activity. Each user is responsible for the content they publish and agrees not to publish anything unlawful, offensive or harmful to others. An account may be suspended in case of abuse. The app is provided “as is”, without any guarantee of continuous availability."),
(": nom, prénom, adresse e-mail, photo et bannière, présentation, séances, records, avis laissés à un coach.",": name, first name, email address, photo and banner, bio, sessions, records, reviews left for a coach."),
(": uniquement pour faire fonctionner l'application (vous connecter, relier athlètes et coachs, afficher votre profil et vos statistiques). Aucune publicité, aucune revente de données.",": only to run the app (sign you in, link athletes and coaches, display your profile and statistics). No advertising, no resale of data."),
(": votre nom, votre photo, votre présentation et, pour un coach, ses programmes et ses avis sont visibles par les personnes concernées. Les avis sont anonymes. Votre adresse e-mail n'est visible que de votre coach.",": your name, photo, bio and, for a coach, their programs and reviews are visible to the people concerned. Reviews are anonymous. Your email address is only visible to your coach."),
(": données stockées chez Supabase (région Europe, Paris) ; site servi par GitHub Pages.",": data stored at Supabase (Europe region, Paris); site served by GitHub Pages."),
(": vous pouvez modifier vos informations dans « Modifier mon profil » et supprimer votre compte et vos données à tout moment dans « Supprimer mon compte ». Pour toute autre demande (accès, rectification, opposition), contactez l'administrateur de l'application.",": you can edit your information in “Edit my profile” and delete your account and data at any time in “Delete my account”. For any other request (access, rectification, objection), contact the app administrator."),
("Cette action est","This action is"),("définitive","permanent"),
(". Votre compte, votre profil, vos programmations publiques et vos avis seront supprimés. Vos athlètes seront détachés de vous (leurs records sont conservés).",". Your account, profile, public programs and reviews will be deleted. Your athletes will be detached from you (their records are kept)."),
(". Votre compte, votre profil, vos séances et vos records seront supprimés.",". Your account, profile, sessions and records will be deleted."),
("Pour confirmer, tapez SUPPRIMER","To confirm, type DELETE"),("SUPPRIMER","DELETE"),("Supprimer définitivement mon compte","Permanently delete my account"),("Tapez SUPPRIMER pour confirmer.","Type DELETE to confirm."),
("Compte supprimé.","Account deleted."),("Suppression impossible pour le moment.","Deletion not possible right now."),
])

# ---- connexion / inscription / erreurs
add([
("Connexion","Sign in"),("Se connecter","Sign in"),("Connexion…","Signing in…"),("Adresse e-mail","Email address"),("Mot de passe","Password"),("Mot de passe oublié","Forgot password"),
("Créer mon compte","Create my account"),("Création…","Creating…"),("Continuer avec Google","Continue with Google"),("Redirection…","Redirecting…"),("Confirmer","Confirm"),
("Type de compte","Account type"),("Je suis athlète","I'm an athlete"),("Je suis coach","I'm a coach"),("Envoyer","Send"),("Envoi…","Sending…"),("Enregistrement…","Saving…"),
("Nouveau mot de passe","New password"),("Lien invalide","Invalid link"),("Vérification…","Checking…"),("Compte en attente","Account pending"),
("Ce lien d'inscription n'est plus valide. Demandez-en un nouveau à votre coach.","This sign-up link is no longer valid. Ask your coach for a new one."),
("Vous rejoignez ce coach. Un mot de passe temporaire vous sera envoyé par e-mail ; vous aurez accès à sa programmation dès votre connexion.","You are joining this coach. A temporary password will be sent to you by email; you will have access to their program as soon as you sign in."),
("Un mot de passe temporaire vous sera envoyé par e-mail. Les informations de profil ci-dessous sont visibles par tous.","A temporary password will be sent to you by email. The profile information below is visible to everyone."),
("Un mot de passe temporaire vous sera envoyé par e-mail. Sans lien de coach, votre planning reste vide jusqu'à ce qu'un coach vous rattache.","A temporary password will be sent to you by email. Without a coach link, your schedule stays empty until a coach attaches you."),
("Saisissez votre adresse e-mail : un lien pour choisir un nouveau mot de passe vous sera envoyé.","Enter your email address: a link to choose a new password will be sent to you."),
("Saisissez votre adresse e-mail : un nouveau mot de passe temporaire vous sera envoyé.","Enter your email address: a new temporary password will be sent to you."),
("Pour votre sécurité, remplacez le mot de passe temporaire reçu par e-mail avant de continuer.","For your security, replace the temporary password received by email before continuing."),
("10 caractères minimum, avec au moins une lettre et un chiffre.","10 characters minimum, with at least one letter and one number."),
("Adresse e-mail ou mot de passe incorrect.","Incorrect email address or password."),("Adresse e-mail non confirmée : ouvrez le lien reçu par e-mail.","Email address not confirmed: open the link received by email."),
("Un compte existe déjà avec cette adresse. Connectez-vous ou réinitialisez le mot de passe.","An account already exists with this address. Sign in or reset the password."),
("Trop de tentatives. Patientez quelques minutes puis réessayez.","Too many attempts. Wait a few minutes then try again."),("Une erreur est survenue. Réessayez dans un instant.","An error occurred. Try again in a moment."),
("Si cette adresse peut être utilisée, un e-mail contenant un mot de passe temporaire vient de partir. Vérifiez aussi vos courriers indésirables.","If this address can be used, an email containing a temporary password has just been sent. Also check your spam folder."),
("Si un compte existe avec cette adresse, un e-mail vient de partir.","If an account exists with this address, an email has just been sent."),
("Connexion impossible. Réessayez dans un instant.","Sign-in not possible. Try again in a moment."),("Entrez une adresse e-mail valide.","Enter a valid email address."),
("Prénom et nom sont obligatoires.","First and last name are required."),("Nom, prénom, programme et niveau sont obligatoires.","Name, first name, program and level are required."),
("Renseignez prénom, nom et une adresse e-mail valide.","Enter first name, last name and a valid email address."),("Accès réservé au super-administrateur. Connexion avec votre compte Google.","Restricted to the super administrator. Sign in with your Google account."),
("La connexion Google n'est pas encore activée. Voir le guide dans le dépôt (docs/GOOGLE.md).","Google sign-in is not enabled yet. See the guide in the repository (docs/GOOGLE.md)."),
("Ce compte n'a pas accès à l'administration.","This account has no access to administration."),
("Votre compte est créé. Votre coach doit l'associer à votre profil avant que vous puissiez accéder à vos séances.","Your account has been created. Your coach must link it to your profile before you can access your sessions."),
("Revenez sur cette page après sa validation.","Come back to this page after it is validated."),("Récupération des séances et des records.","Retrieving sessions and records."),
("Réessayez dans un instant.","Try again in a moment."),("Refusé","Refused"),("Demande refusée.","Request refused."),
("Écriture refusée : votre niveau d'accès ne le permet pas.","Write refused: your access level doesn't allow it."),("Chargement des comptes impossible.","Unable to load accounts."),
("Démonstration : données fictives, rien n'est enregistré.","Demo: fictional data, nothing is saved."),("Installer l'application","Install the app"),
("Ouvrez le menu ⋮ du navigateur, puis « Installer l'application » (ou « Ajouter à l'écran d'accueil »). Si l'option est grisée, rechargez la page une fois, puis réessayez.","Open the browser's ⋮ menu, then “Install app” (or “Add to home screen”). If the option is greyed out, reload the page once, then try again."),
("Touchez le bouton Partager de Safari, puis « Sur l'écran d'accueil ».","Tap Safari's Share button, then “Add to Home Screen”."),
])

# ---- administration
add([
("Comptes, coachs et accès","Accounts, coaches and access"),("Comptes, coachs et supervision.","Accounts, coaches and supervision."),('Comptes, coachs, programmations et supervision.','Accounts, coaches, programs and supervision.'),('Programmations','Programs'),("Toutes les programmations créées par les coachs. Vous pouvez les modifier, voir leur coach et leurs athlètes rattachés, les suspendre (elles disparaissent pour les athlètes, rien n'est supprimé) ou les supprimer définitivement (séances et abonnements effacés).",'All programs created by coaches. You can edit them, see their coach and attached athletes, suspend them (they disappear for athletes, nothing is deleted) or delete them permanently (sessions and subscriptions erased).'),('Chargement des programmations impossible.','Unable to load the programs.'),('Programmation, coach, athlète…','Program, coach, athlete…'),('Aucune programmation pour le moment.','No program yet.'),('Suspendue','Suspended'),('Suspendre','Suspend'),('Coach suspendu','Coach suspended'),('Tous niveaux','All levels'),('Voir le coach','View coach'),('Voir les athlètes','View athletes'),('Masquer les athlètes','Hide athletes'),('Réactiver','Reactivate'),('Aucun athlète rattaché à cette programmation.','No athlete attached to this program.'),('Programmation suspendue.','Program suspended.'),('Programmation réactivée.','Program reactivated.'),('Programmation supprimée.','Program deleted.'),('Suppression impossible','Deletion impossible'),("Cette programmation a été suspendue par l'administrateur : elle n'est plus visible des athlètes. Contactez l'administrateur pour la réactiver.",'This program was suspended by the administrator: it is no longer visible to athletes. Contact the administrator to reactivate it.'),
("Modifiez les informations du compte (nom, prénom, e-mail) et voyez le coach auquel chaque athlète est rattaché. Réinitialiser le mot de passe envoie un mot de passe temporaire par e-mail ; l'athlète devra en choisir un nouveau à la connexion. Supprimer un compte efface ses séances mais conserve ses records (ses statistiques) ; l'adresse peut ensuite être réutilisée.",
 "Edit account information (name, first name, email) and see which coach each athlete is attached to. Resetting the password sends a temporary password by email; the athlete will have to choose a new one at sign-in. Deleting an account erases its sessions but keeps its records (statistics); the address can then be reused."),
("Les coachs inscrits. Vous pouvez modifier leurs informations, réinitialiser leur mot de passe ou supprimer leur compte (leurs athlètes repassent alors en attente).","Registered coaches. You can edit their information, reset their password or delete their account (their athletes then go back to pending)."),
("Visualisez ce que voit chaque rôle. L'aperçu utilise des données fictives : aucune donnée réelle n'est affichée, rien n'est enregistré, et vous pouvez tout essayer.","See what each role sees. The preview uses fictional data: no real data is shown, nothing is saved, and you can try everything."),
("Réinitialiser le mot de passe","Reset password"),("Supprimer le compte","Delete account"),("Supprimer un compte","Delete an account"),("En attente","Pending"),("Compte mis à jour.","Account updated."),
("Compte supprimé. Cette adresse peut être réutilisée.","Account deleted. This address can be reused."),("Mot de passe réinitialisé : un e-mail avec un mot de passe temporaire est parti.","Password reset: an email with a temporary password has been sent."),
("Mot de passe temporaire","Temporary password"),("Aucun résultat. Vérifiez l'orthographe.","No result. Check the spelling."),("Tapez un nom pour chercher parmi les comptes créés.","Type a name to search among created accounts."),
("Gestion des comptes uniquement","Account management only"),("Coach : programmation des séances","Coach: session programming"),("Athlètes : lien d'inscription, mes athlètes, records (PR)","Athletes: sign-up link, my athletes, records (PRs)"),
("Mon profil coach : photo, bannière, programmations, avis","My coach profile: photo, banner, programs, reviews"),("Mon espace : ses séances","My space: their sessions"),("Mes records","My records"),
("Profil : son coach, ses programmations, les avis","Profile: their coach, their programs, reviews"),("Administration : onglets Athlètes, Coachs et Supervision","Administration: Athletes, Coaches and Supervision tabs"),
("Modifier les informations de tous les comptes","Edit information of all accounts"),("Réinitialiser un mot de passe (envoi d'un mot de passe temporaire)","Reset a password (sends a temporary password)"),
("Voir le coach de chaque athlète et changer le rattachement","See each athlete's coach and change the attachment"),("Modifier le profil complet d'un coach et modérer ses avis","Edit a coach's full profile and moderate their reviews"),
("Enregistrer ses records","Save their records"),("Valider une séance avec son ressenti et un commentaire","Complete a session with feedback and a comment"),("Consulter uniquement","View only"),
("Toute modification","Any change"),("Les autres athlètes","Other athletes"),("Les athlètes des autres coachs","Other coaches' athletes"),("L'administration des comptes","Account administration"),
("L'identité des auteurs d'avis","Review authors' identity"),("La programmation et la liste des athlètes du coach","The coach's program and athlete list"),
("Séances, records et fiches des athlètes (données d'entraînement)","Athletes' sessions, records and files (training data)"),("Les séances, records et profil de l'athlète observé","The observed athlete's sessions, records and profile"),
("Lecture seule","Read-only"),("Plus tard","Later"),("Programmer des séances","Schedule sessions"),("Réinitialiser","Reset"),
("Choisissez l'athlète observé.","Choose the observed athlete."),("Choisissez un profil d'athlète.","Choose an athlete profile."),("Ajoutez d'abord un athlète dans l'espace coach.","First add an athlete in the coach space."),
("Votre coach doit d'abord vous ajouter dans l'espace coach.","Your coach must first add you in the coach space."),("Aller à l'espace coach","Go to coach space"),("Ouvrir l'espace athlète","Open athlete space"),
("Affichez MyFitTrack comme un de vos athlètes le voit.","View MyFitTrack as one of your athletes sees it."),("Changer de vue","Change view"),
])

# ---- motifs (expressions régulières JavaScript sur le texte complet, sans ancres multi-lignes)
RULES = [
 (r"^1 séance$", "1 session"),(r"^(\d+) séances?$", "$1 sessions"),
 (r"^(\d+)\/(\d+) séances faites$", "$1/$2 sessions done"),
 (r"^(\d+) ?% de la semaine$", "$1% of the week"),
 (r"^1 athlète(?:\(s\))?$", "1 athlete"),(r"^(\d+) athlètes?(?:\(s\))?$", "$1 athletes"),
 (r"^1 abonné$", "1 follower"),(r"^(\d+) abonnés?$", "$1 followers"),
 (r"^\(1 avis\)$", "(1 review)"),(r"^\((\d+) avis\)$", "($1 reviews)"),
 (r"^(\d+) sur 5$", "$1 out of 5"),
 (r"^(\d+) mouvements? suivis?$", "$1 movements tracked"),
 (r"^par (.+)$", "by $1"),
 (r"^Prochaine séance : (.+)$", "Next session: $1"),
 (r"^Utilisez le formulaire ci-dessous pour programmer le (.+)\.$", "Use the form below to schedule $1."),
 (r"^Voir le profil de (.+)$", "View profile of $1"),
 (r"^Aperçu : (.+)$", "Preview: $1"),(r"^Aperçu pour (.+)$", "Preview for $1"),
 (r"^Aucun record pour (.+)$", "No record for $1"),
 (r"^Record du (.+)$", "Record of $1"),
 (r"^Retirer (.+) de mes athlètes$", "Remove $1 from my athletes"),
 (r"^Supprimer le compte de (.+)$", "Delete $1's account"),
 (r"^Compte de (.+)$", "$1's account"),
]

add([("lecture seule","read-only"),("https://www.instagram.com/votre-compte","https://www.instagram.com/your-account"),("https://www.facebook.com/votre-page","https://www.facebook.com/your-page"),
("https://www.linkedin.com/in/votre-profil","https://www.linkedin.com/in/your-profile"),("https://votre-site.fr","https://your-site.com")])
add([("Accès accordé.","Access granted."),("Accès mis à jour.","Access updated."),("Action impossible.","Action not possible."),
("Envoi impossible.","Sending not possible."),("Retrait impossible.","Removal not possible."),("Suppression impossible.","Deletion not possible."),("Message trop court","Message too short")])
RULES.append((r"^Accès donné à (.+)$","Access given to $1"))
add([("lun","Mon"),("mar","Tue"),("mer","Wed"),("jeu","Thu"),("ven","Fri"),("sam","Sat"),("dim","Sun")])
add([
("Chaque bug signalé ou demande de support ouvre un ticket numéroté. Vous recevez un e-mail à la création ; l'utilisateur reçoit une confirmation.","Each reported bug or support request opens a numbered ticket. You receive an email when it is created; the user receives a confirmation."),
("Support","Support"),("Traité","Handled"),("Ouvert","Open"),("Aucun bug signalé pour le moment.","No bug reported yet."),("Aucune demande de support pour le moment.","No support request yet."),
("Notification envoyée","Notification sent"),("Notification non envoyée","Notification not sent"),("Confirmation envoyée","Confirmation sent"),("Confirmation non envoyée","Confirmation not sent"),
("Décrivez ce qui ne fonctionne pas et comment le reproduire. Un ticket Bug est ouvert et vous recevez un e-mail de confirmation.","Describe what isn't working and how to reproduce it. A Bug ticket is opened and you receive a confirmation email."),
("Une question, une idée, une demande ? Un ticket Support est ouvert, le développeur est prévenu par e-mail et vous recevez un e-mail de confirmation. Votre nom et votre adresse e-mail de compte lui sont transmis pour pouvoir vous répondre.","A question, an idea, a request? A Support ticket is opened, the developer is notified by email and you receive a confirmation email. Your name and account email address are passed on so they can reply."),
])
RULES.extend([
 (r"^Ticket (BUG|SUPPORT) - (\d+) créé\. Un e-mail de confirmation vous a été envoyé\.$","Ticket $1 - $2 created. A confirmation email has been sent to you."),
 (r"^Ticket (BUG|SUPPORT) - (\d+) créé\. L'e-mail de confirmation n'a pas pu être envoyé\.$","Ticket $1 - $2 created. The confirmation email could not be sent."),
 (r"^Ticket (BUG|SUPPORT) - (\d+) créé\.$","Ticket $1 - $2 created."),
 (r"^\(sans titre\)$","(untitled)"),
])
add([("Tickets","Tickets")])
add([("Rechercher un nom, un e-mail, un coach…","Search a name, an email, a coach…"),("Rechercher un coach, un e-mail, un programme…","Search a coach, an email, a program…"),("Aucun résultat.","No results."),("‹ Précédent","‹ Previous"),("Suivant ›","Next ›")])
RULES.append((r"^Page (\d+) \/ (\d+) · (\d+)–(\d+) sur (\d+)$","Page $1 / $2 · $3–$4 of $5"))
RULES.append((r"^(\d+) séance\(s\) · (\d+) athlète\(s\) rattaché\(s\)$","$1 session(s) · $2 attached athlete(s)"))
RULES.append((r"^Coach : (.+)$","Coach: $1"))
RULES.append((r"^(\d+(?:,\d+)?) séances? \/ semaine$","$1 session(s) / week"))
RULES.append((r"^Aucune séance$","No session"))
RULES.append((r"^(\d+) séances? cette semaine$","$1 session(s) this week"))
RULES.append((r"^Aucune séance cette semaine$","No session this week"))
RULES.append((r"^(\d+) séances? · sem\. du (.+)$","$1 session(s) · week of $2"))
RULES.append((r"^Aucune séance · sem\. du (.+)$","No session · week of $1"))
RULES.append((r"^(\d+) athlète\(s\) rattaché\(s\)$","$1 attached athlete(s)"))
RULES.append((r"^(\d+) séance\(s\)$","$1 session(s)"))
add([
("Chaque bug signalé ou demande de support ouvre un ticket numéroté. Vous recevez un e-mail à la création ; l'utilisateur reçoit une confirmation, puis une notification à chaque réponse et à la résolution.","Each reported bug or support request opens a numbered ticket. You receive an email when it is created; the user receives a confirmation, then a notification for each reply and on resolution."),
("Réponse à l'utilisateur","Reply to the user"),("Votre réponse…","Your reply…"),("Envoyer la réponse","Send reply"),
("L'utilisateur est notifié par e-mail et lit la réponse dans l'application.","The user is notified by email and reads the reply in the app."),
("Prendre en charge","Take charge"),("Solution","Solution"),("Décrivez la solution apportée (obligatoire pour résoudre)","Describe the solution provided (required to resolve)"),
("Marquer comme résolu","Mark as resolved"),("La solution est envoyée par e-mail à l'utilisateur.","The solution is sent to the user by email."),
("New","New"),("Pris en charge","In progress"),("Résolu","Resolved"),("Ticket rouvert","Ticket reopened"),("Utilisateur","User"),
("notification envoyée","notification sent"),("notification non envoyée","notification not sent"),
("Mes tickets","My tickets"),("Ouvrir mes tickets","Open my tickets"),("← Retour aux options","← Back to options"),
("Consultez vos signalements de bugs et vos demandes de support, lisez les réponses et rouvrez un ticket si besoin.","View your bug reports and support requests, read the replies and reopen a ticket if needed."),
("Aucun ticket fermé.","No closed ticket."),("Aucun ticket ouvert.","No open ticket."),
("Le problème persiste ? Expliquez pourquoi vous rouvrez ce ticket","Problem still there? Explain why you are reopening this ticket"),
("Rouvrir le ticket","Reopen ticket"),("L'administrateur est notifié par e-mail.","The administrator is notified by email."),
("Écrivez un message.","Write a message."),("Renseignez la solution pour résoudre le ticket.","Fill in the solution to resolve the ticket."),
("Expliquez pourquoi vous rouvrez le ticket.","Explain why you are reopening the ticket."),("Action non autorisée.","Action not allowed."),
("Ce ticket ne peut pas être rouvert.","This ticket cannot be reopened."),("Ticket déjà résolu.","Ticket already resolved."),("Ticket pris en charge.","Ticket taken in charge."),
("Réponse envoyée. L'utilisateur a été notifié par e-mail.","Reply sent. The user has been notified by email."),
("Réponse enregistrée. L'e-mail de notification n'a pas pu être envoyé.","Reply saved. The notification email could not be sent."),("Réponse enregistrée.","Reply saved."),
("Ticket résolu. La solution a été envoyée par e-mail à l'utilisateur.","Ticket resolved. The solution has been emailed to the user."),
("Ticket résolu. L'e-mail n'a pas pu être envoyé.","Ticket resolved. The email could not be sent."),("Ticket résolu.","Ticket resolved."),
("Ticket rouvert. L'administrateur a été notifié par e-mail.","Ticket reopened. The administrator has been notified by email."),
("Ticket rouvert. L'e-mail de notification n'a pas pu être envoyé.","Ticket reopened. The notification email could not be sent."),("Ticket rouvert.","Ticket reopened."),
])
RULES.extend([
 (r"^(\d+) ouverts?$","$1 open"),(r"^Ouverts \((\d+)\)$","Open ($1)"),(r"^Fermés \((\d+)\)$","Closed ($1)"),
])

add([
("Votre réponse","Your reply"),("Écrivez votre message…","Write your message…"),("Envoyer ma réponse","Send my reply"),
("Réponse envoyée. L'administrateur a été notifié par e-mail.","Reply sent. The administrator has been notified by email."),
])

add([("Tous les états","All statuses"),("Filtrer par état","Filter by status"),("Aucun ticket avec cet état.","No ticket with this status.")])

add([("Se souvenir de moi","Remember me"),
("Vous reste connecté et retient votre e-mail sur cet appareil. Le mot de passe n'est jamais enregistré par l'application : votre navigateur peut le proposer.","Keeps you signed in and remembers your email on this device. The app never stores your password: your browser may offer to save it.")])
add([



















])
add([
 ("Chronomètre","Timer"),("Minuteur","Countdown"),("← Retour","← Back"),("Démarrer","Start"),
 ("Un maximum de rounds dans le temps imparti.","As many rounds as possible within the time cap."),
 ("Terminez le travail le plus vite possible.","Finish the work as fast as you can."),
 ("Un nouveau travail au début de chaque intervalle.","New work at the start of every interval."),
 ("Alternance de travail et de repos.","Alternating work and rest."),
 ("Un compte à rebours simple.","A simple countdown."),
 
 
 ("Intervalle en secondes","Interval in seconds"),
 
 
 ("Sons et vibrations","Sounds and vibration"),
 ("Terminer","Finish"),("Lancer ou mettre en pause","Start or pause"),("Fermer le chronomètre","Close timer"),("Pause","Pause"),("Reprendre","Resume"),
 ("Terminé","Done"),("Terminé !","Done!"),("Recommencer","Restart"),("Fermer","Close"),
 ("PRÊT","READY"),("REPOS","REST"),("TRAVAIL","WORK"),
 ("Choisissez une durée supérieure à zéro.","Choose a duration greater than zero."),
])
RULES.extend([
 (r"^Round (\d+) \/ (\d+)$","Round $1 / $2"),(r"^Rounds : (\d+)$","Rounds: $1"),(r"^Temps : (.*)$","Time: $1"),
])
add([])
RULES.extend([(r"^VMA estimée : (.+?)(?: \(VO2 max ÷ 3,5\))?$","Estimated MAS: $1")])
add([("VMA estimée :","Estimated MAS:"),("(VO2 max ÷ 3,5)","(VO2 max ÷ 3.5)")])
add([("Variable de séance :","Session variable:"),("Mes records","My records"),("Toutes les variables Lift","All Lift variables"),("Toutes les variables Gym","All Gym variables"),
 ("Autres exercices (cardio, benchmarks, perso)","Other exercises (cardio, benchmarks, custom)"),
 ("Aucun record enregistré pour le moment : toutes les variables ci-dessous sont disponibles et prendront leur valeur dès qu'un record sera saisi.","No record yet: all variables below are available and will take their value as soon as a record is entered.")])
RULES.extend([(r"^([\d,]+) % de 1 RM (.+)$","$1% of 1RM $2"),(r"^([\d,]+) % de record (.+)$","$1% of $2 record"),(r"^1 RM (.+)$","1RM $1")])
add([("(record manquant)","(record missing)")])
add([("Variable Cardio : VMA","Cardio variable: MAS"),
 ("Allure de course : 80% @VMA donne l'allure à 80 % de la VMA (VMA = VO2 max ÷ 3,5)","Running pace: 80% @VMA gives the pace at 80% of MAS (MAS = VO2 max ÷ 3.5)"),
 ("Aucun record de VO2 max trouvé : la VMA est calculée à partir de la VO2 max (Records › Cardio › Run)","No VO2 max record found: MAS is computed from VO2 max (Records › Cardio › Run)"),
 ("VMA","MAS")])
RULES.extend([(r"^Allure à ([\d,]+) % de la VMA$","Pace at $1% of MAS"),(r"^\(([\d,]+) % de la VMA · ([\d,]+) km\/h\)$","($1% of MAS · $2 km/h)"),(r"^\(VMA · (.+)\)$","(MAS · $1)")])
add([("Aide et support","Help and support")])
add([("Chrono","Timer")])
add([("Nom, description, mots-clés","Name, description, keywords")])

add([("Déconnecter","Disconnect"),("Enregistrement impossible.","Could not save."),("Action impossible pour le moment.","Action not possible right now.")])

add([("Démarrer le timer","Start timer"),("Ajouter des notes","Add notes"),("Notes","Notes"),("Masquer les notes","Hide notes"),
 ("Autant de tours que possible en","As many rounds as possible in"),("Compte à rebours de","Countdown of"),
 ("Le plus vite possible, avec un temps limite de (0 = aucun)","As fast as possible, with a time cap of (0 = none)"),
 ("Un nouveau travail toutes les","New work every"),("pendant","for"),("Travail","Work"),("Repos","Rest"),("Nombre de rounds","Number of rounds"),
 ("minutes","minutes"),("secondes","seconds"),("rounds","rounds"),
 ("Ex. : 10 pompes, 15 squats, 20 abdos","E.g. 10 push-ups, 15 squats, 20 sit-ups"),
 ("Visibles pendant le chrono (bouton « Notes »).","Shown while the timer runs (“Notes” button).")])

add([("Affiche l'entraînement","Show workout"),("Cache l'entraînement","Hide workout"),("compteur de tours","lap counter"),
 ("Aucun tour pour le moment.","No laps yet."),("Ajouter un tour","Add a lap"),("Fermer le chronomètre","Close timer"),("Son","Sound"),("Terminé","Done"),("Terminé !","Done!")])
RULES.extend([(r"^Dernier tour : (.*)$","Last lap: $1"),(r"^Tour (\d+)$","Lap $1"),(r"^début (.+)$","start $1"),
 (r"^(\d+) rounds · toutes les (.+)$","$1 rounds · every $2"),(r"^Temps limite : (\d+) min$","Time cap: $1 min")])

add([("Aucun ticket résolu.","No resolved tickets."),("Aucun bug ouvert.","No open bugs."),("Aucune demande de support ouverte.","No open support requests.")])
RULES.append((r"^Tickets résolus \((\d+)\)$","Resolved tickets ($1)"))
RULES.append((r"^jusqu[’']au (.+?)( · .*)?$","until $1$2"))

add([("Suspendu","Suspended"),("Suspendre le compte","Suspend account"),("Réactiver le compte","Reactivate account"),("Suspension du compte","Account suspension"),("← Retour aux athlètes","← Back to athletes"),("Compte suspendu.","Account suspended."),("Compte réactivé.","Account reactivated."),("Profil de l'athlète enregistré.","Athlete profile saved."),("Prénom, nom et e-mail sont obligatoires.","First name, last name and email are required."),
("Ce compte est suspendu. Contactez l'administrateur.","This account is suspended. Contact the administrator."),("Ce compte ne peut pas être suspendu.","This account cannot be suspended."),
("Ce compte est suspendu : la connexion est refusée et il n'a plus accès à ses données. Rien n'est supprimé ; vous pouvez le réactiver à tout moment.","This account is suspended: sign-in is refused and it can no longer access its data. Nothing is deleted; you can reactivate it at any time."),
("Suspendre un compte refuse sa connexion et coupe son accès, sans rien supprimer. Vous pouvez le réactiver à tout moment.","Suspending an account refuses its sign-in and cuts its access, without deleting anything. You can reactivate it at any time."),
("Suspendre un compte refuse sa connexion et coupe son accès, sans rien supprimer. Vous pouvez le réactiver à tout moment. Un coach suspendu n'apparaît plus dans les listes de coachs ni dans les programmations publiques.","Suspending an account refuses its sign-in and cuts its access, without deleting anything. You can reactivate it at any time. A suspended coach no longer appears in coach lists or public programs.")])
RULES.append((r"^Suspendu depuis le (.+)$","Suspended since $1"))

add([("Compte suspendu","Account suspended"),("Le compte est suspendu. Merci de vous rapprocher de l'administrateur.","The account is suspended. Please contact the administrator."),("OK","OK"),
("Compte suspendu. E-mail d'information envoyé.","Account suspended. Information email sent."),("Compte suspendu. L'e-mail d'information n'a pas pu être envoyé.","Account suspended. The information email could not be sent."),
("Compte réactivé. E-mail d'information envoyé.","Account reactivated. Information email sent."),("Compte réactivé. L'e-mail d'information n'a pas pu être envoyé.","Account reactivated. The information email could not be sent.")])

add([("Tickets : bugs et demandes","Tickets: bugs and requests"),("Bugs et demandes de support des utilisateurs.","Users' bug reports and support requests.")])
add([("+ Ajouter un WOD","+ Add a WOD"),("Type de WOD","WOD type"),("Paramètres du chrono","Timer settings"),("Durée","Duration"),("Temps limite","Time cap"),("0 = sans limite","0 = no limit"),("Toutes les","Every"),("Nombre de tours","Number of rounds"),("Travail","Work"),("Repos","Rest")])
RULES.append((r"^Paramètres du chrono · (.+)$","Timer settings · $1"))
RULES.append((r"^Bloc (\d+) · WOD (.+)$","Block $1 · WOD $2"))
