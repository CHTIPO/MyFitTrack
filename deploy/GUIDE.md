# Mettre MyFitTrack en ligne sur Oracle Cloud (Always Free)

Ce que vous devez faire vous-même (identité, carte, téléphone) : étapes 1 à 3.
Le reste est automatisé par `setup.sh`. Ce kit n'a **pas** été exécuté sur une vraie machine Oracle : lisez les messages du script et corrigez si besoin.

## 1. Créer le compte Oracle Cloud
1. https://www.oracle.com/cloud/free/ puis « Start for free ».
2. Renseignez e-mail, pays, **région d'origine** (choisissez-la bien : elle ne se change plus, et les ressources Always Free n'existent que dans cette région).
3. Vérification par téléphone et par carte bancaire (une carte est en général demandée pour vérification, sans débit tant que vous restez en Always Free). Restez sur les ressources marquées « Always Free ».

## 2. Créer la machine virtuelle
1. Menu ☰ > Compute > Instances > Create instance.
2. Image : **Ubuntu 24.04**. Forme : `VM.Standard.E2.1.Micro` (AMD, 1 Go) ou `VM.Standard.A1.Flex` (Arm, 1 OCPU / 6 Go suffisent). Si « Out of capacity » : réessayer plus tard ou changer de forme.
3. Réseau : gardez l'adresse IPv4 publique. Ajoutez/collez votre **clé SSH publique** (ou laissez Oracle en générer une et téléchargez-la).
4. Notez l'adresse IP publique.

## 3. Ouvrir les ports 80 et 443
Réseau > Virtual Cloud Networks > votre VCN > Security Lists > règle d'entrée (Ingress) :
source `0.0.0.0/0`, TCP, ports `80` et `443` (deux règles).

## 4. Un nom de domaine gratuit
Sans nom de domaine, pas de HTTPS. Créez un sous-domaine gratuit (ex. sur duckdns.org) pointant sur l'IP publique, par ex. `monsalle.duckdns.org`. Attendez que `ping monsalle.duckdns.org` réponde avec l'IP.

## 5. Envoyer l'application
Depuis votre PC (PowerShell), dossier `D:\Claude\MyFitTrack` :

    scp -i cle.key -r . ubuntu@IP_PUBLIQUE:/home/ubuntu/MyFitTrack

## 6. Installer
    ssh -i cle.key ubuntu@IP_PUBLIQUE
    cd MyFitTrack/deploy
    sudo bash setup.sh monsalle.duckdns.org vous@exemple.fr

Le script installe Node 22, Caddy (HTTPS automatique Let's Encrypt), crée le service systemd, ouvre 80/443 dans le pare-feu local et programme une sauvegarde quotidienne (14 jours).

## 7. E-mails (mots de passe temporaires)
Modifiez `/opt/myfittrack/.env` (modèle : `env.production.example`) avec un compte SMTP, puis `sudo systemctl restart myfittrack`.
Gmail : activez la validation en 2 étapes, créez un « mot de passe d'application » et utilisez-le dans `SMTP_PASS`.
Sans SMTP, le mot de passe temporaire est écrit dans `/opt/myfittrack/outbox/` (`sudo cat /opt/myfittrack/outbox/*`).

## 8. Premier accès
Ouvrez `https://monsalle.duckdns.org`, connectez-vous avec l'e-mail administrateur et le mot de passe temporaire, puis choisissez un nouveau mot de passe.
La base fournie contient des données de démonstration (1 athlète, 2 séances, 8 records, 2 mails) : supprimez-les avant l'usage réel, ou démarrez avec une base vide en supprimant `db/myfittrack.db` avant le premier lancement.

## Exploitation
- État : `systemctl status myfittrack` ; journaux : `journalctl -u myfittrack -f`
- Sauvegardes : `/opt/myfittrack/backups` (copiez-les régulièrement hors de la machine)
- Mise à jour : renvoyer `server/` et `app/`, puis `sudo systemctl restart myfittrack`

## Limites à connaître
- Oracle peut récupérer une instance inactive (usage CPU/réseau < 20 % pendant 7 jours) : une visite régulière suffit en pratique, mais ce n'est pas garanti.
- Le port 25 sortant est bloqué : n'utilisez pas de SMTP en 25.
- Hébergement gratuit sans engagement de service : gardez vos sauvegardes.
