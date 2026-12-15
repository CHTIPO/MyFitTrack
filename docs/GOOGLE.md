# Activer la connexion Google (super-administrateur)

1. Google Cloud Console (console.cloud.google.com) > créer un projet > « APIs et services » > « Écran de consentement OAuth » (type Externe, e-mail de support = le vôtre, ajoutez-vous comme utilisateur test).
2. « Identifiants » > Créer des identifiants > **ID client OAuth** > Application Web.
   - URI de redirection autorisé : `https://nudszxtexlboxyecojtp.supabase.co/auth/v1/callback`
3. Copiez l'ID client et le secret client.
4. Supabase > Authentication > Sign In / Providers > **Google** : activez, collez l'ID et le secret, enregistrez. Ne mettez jamais le secret dans ce dépôt.
5. Supabase > Authentication > URL Configuration : Site URL `https://chtipo.github.io/MyFitTrack/` et, dans Redirect URLs, ajoutez `https://chtipo.github.io/MyFitTrack/**`.
6. Ouvrez `https://chtipo.github.io/MyFitTrack/admin` et cliquez sur « Continuer avec Google ».
