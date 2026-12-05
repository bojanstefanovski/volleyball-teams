---
name: presences
description: Met à jour les joueurs présents (cochés) dans Volley Teams à partir de captures d'écran du groupe WhatsApp où les joueurs tiennent un décompte. À utiliser quand l'utilisateur lance /presences, colle des captures du groupe WhatsApp, ou demande de cocher les présents d'une séance.
---

# Présences depuis WhatsApp

L'utilisateur colle une ou plusieurs captures d'écran du groupe WhatsApp de la séance. Tu en déduis la liste des présents, tu la fais valider, puis tu remplaces les joueurs cochés dans la base Convex de l'app.

Réponds en français. Ne crée, ne renomme et ne supprime jamais de joueur : tu ne fais que cocher et décocher.

## 1. Comprendre le décompte

Dans le groupe, chaque joueur qui vient poste **un seul message contenant le numéro suivant** du décompte (2, 3, 4…). Le joueur est l'**expéditeur** du message : le nom affiché en haut de la bulle (« ~Marc », « Malo Allain »), parfois seulement son numéro de téléphone. Quelques variantes :

- Le message peut contenir un nom en plus du numéro (« 7 victor ») : ce nom désigne le joueur, il prime sur l'expéditeur.
- Deux bulles consécutives sans en-tête de nom viennent du même expéditeur que la bulle précédente : regarde l'avatar.
- Une correction (« 12* ») remplace le numéro que la même personne vient de poster : en cas de doublon (deux « 11 »), le dernier arrivé prend le numéro suivant.
- Un désistement est un message libre (« -1 », « je me désiste », « finalement non ») ou un numéro qui redescend. Retire ce joueur et signale-le.

Procède ainsi :

1. Mets les captures dans l'ordre chronologique (heures des messages, ordre de défilement). Si l'ordre est ambigu, demande.
2. Relève chaque numéro avec son expéditeur, du plus petit au plus grand.
3. Vérifie que le décompte est complet : il commence à 1, sans trou, et rien n'est coupé en haut ou en bas de la capture. Si un numéro manque ou qu'une bulle est coupée, demande-le à l'utilisateur ou demande une autre capture.
4. Un expéditeur affiché seulement par un numéro de téléphone, ou un invité (« +1 Paul »), est « inconnu » : demande à l'utilisateur qui c'est, ne l'invente pas dans la base.
5. Les noms dans l'en-tête du groupe sont les membres du groupe, pas les présents : ignore-les.

## 2. Retrouver les joueurs

Récupère tous les joueurs (`_id`, `name`, `gender`, `checked`) :

```bash
npx convex run players:list '{}'
```

Pour chaque nom de la liste, dans cet ordre :

1. **Alias connus** : `aliases.json`, à côté de ce fichier. Il associe un nom WhatsApp à un `name` exact de la base.
2. **Correspondance exacte** sans tenir compte des accents ni de la casse.
3. **Prénom seul** quand un seul joueur de la base a ce prénom.
4. **Ressemblance** (surnom, faute de frappe, nom raccourci) : propose-la, mais marque-la « à confirmer ».

Plusieurs candidats possibles, ou aucun : marque « à confirmer » ou « inconnu ». Ne choisis pas au hasard.

## 3. Faire valider

Avant toute écriture, montre :

- Un tableau : n° dans la liste · nom WhatsApp · joueur trouvé · statut (✓ sûr, ? à confirmer, ✗ inconnu).
- Le total qui sera coché, avec le nombre de F et de M.
- Les points à vérifier : désistements contradictoires, trous dans la numérotation, invités.
- Un rappel : « Je vais décocher tout le monde puis cocher ces N joueurs. »

Attends un « ok » explicite de l'utilisateur. S'il corrige une correspondance, mets le tableau à jour et redemande.

## 4. Écrire dans la base

La base visée est donnée par `config.json` (`deployment` : `"dev"` ou `"prod"`). Si la valeur est `null`, demande à l'utilisateur quelle base utilise l'app ouverte par les joueurs, puis enregistre sa réponse dans `config.json`. Avec `"prod"`, ajoute `--prod` à chaque commande `npx convex run`.

1. Tout décocher :
   ```bash
   npx convex run players:uncheckAll '{}'
   ```
2. Cocher chaque joueur validé :
   ```bash
   npx convex run players:toggleChecked '{"_id":"<_id>","checked":true}'
   ```
3. Vérifier :
   ```bash
   npx convex run players:list '{"onlyChecked":true}'
   ```
   Le nombre de joueurs cochés doit être égal au total validé. Sinon, dis lequel manque ou est en trop.

## 5. Retenir les surnoms

Pour chaque correspondance que l'utilisateur a confirmée et qui n'était pas une correspondance exacte, ajoute-la à `aliases.json` (`"nom WhatsApp": "name exact en base"`). Ne retire jamais un alias sans que l'utilisateur le demande.

## 6. Récapitulatif final

Termine par une ligne de ce type : « 14 joueurs cochés (5 F · 9 M) sur la base prod », suivie des noms ignorés (inconnus, invités) et des nouveaux alias enregistrés.
