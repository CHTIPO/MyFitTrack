"""Génère docs/index.html (GitHub Pages) : mode local, sans compte ni serveur."""
import re
s = open('src/cadence.html', encoding='utf-8').read()
old = "var MENU=[['Utilisateurs','utilisateurs','Accès et rôles'],['Coach','coach','Programmation des séances'],['Mails / Notifications','notifications','Messages aux coachés'],['Administration','administration','Vue coaché et niveaux d\\'accès']];"
assert old in s
new = "var MENU=[['Coach','coach','Programmation des séances'],['Administration','administration','Vue coaché']];"
s = s.replace(old, new)
banner = '<div id="local-note" style="font:13px/1.4 system-ui,sans-serif;background:#fff4d6;color:#5a4300;padding:8px 16px;text-align:center">Mode local : vos données restent dans ce navigateur. Pas de compte, pas de partage entre appareils.</div>'
assert '<main id="app"' in s
s = s.replace('<main id="app"', banner + '\n  <main id="app"', 1)
s = s.replace('<title>MyFitTrack</title>', '<title>MyFitTrack</title>', 1)
open('docs/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s))
