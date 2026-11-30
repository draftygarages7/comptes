# Comptes du foyer

Application de gestion des comptes du foyer, pour téléphone Android : mois en prévu/réel, dépenses annuelles par enveloppes, épargne.

**Les comptes ne sont jamais envoyés sur Internet.** Ils sont enregistrés uniquement dans le téléphone. Le site qui héberge ces fichiers ne sert que le code de l'application, identique pour tout le monde. Quelqu'un qui ouvre l'adresse voit une application vide.

## Installation sur un téléphone

1. Ouvrir l'adresse de l'application dans **Chrome**.
2. Menu ⋮ › **Installer l'application** (ou « Ajouter à l'écran d'accueil »).
3. Ouvrir l'application depuis l'écran d'accueil.
4. Premier téléphone : « Ouvrir un fichier de comptes » pour reprendre une copie de l'ancienne version, ou « Budget vierge ».
   Téléphones suivants : recevoir les comptes du premier téléphone (voir ci-dessous).

## Partager entre plusieurs téléphones

- **Envoyer** : Réglages › « Envoyer mes comptes » › Signal ou Proton Mail.
- **Recevoir** : sur le fichier reçu, Partager › **Comptes du foyer**. Si l'application n'apparaît pas dans la liste : enregistrer le fichier, puis Réglages › « Ouvrir un fichier reçu ». L'application fusionne automatiquement : pour chaque montant, la modification la plus récente l'emporte, et rien n'est effacé par erreur. Un bouton « Annuler » permet de revenir en arrière.
- Un bandeau rappelle quand il y a des modifications pas encore envoyées.

## Sauvegarde

Réglages › « Enregistrer une copie » : à garder en lieu sûr (par exemple dans « Note à soi-même » sur Signal, ou dans un mail Proton). Désinstaller l'application ou effacer les données de Chrome supprime les comptes du téléphone.

## Mettre à jour l'application

Remplacer les fichiers sur l'hébergement par la nouvelle version. Si les fichiers ont été envoyés par Claude, GitHub Pages ne republie pas tout seul : modifier puis valider n'importe quel fichier depuis github.com (par exemple ce README) relance la publication. À la prochaine ouverture, chaque téléphone affiche « Une nouvelle version est prête » › « Mettre à jour ». Les comptes sont conservés.

---

## Notes techniques (pour faire évoluer l'application)

- `index.html` : toute l'application (HTML, CSS, JS, sans dépendance ni requête externe).
- `sw.js` : service worker (hors ligne, réception des fichiers partagés via `POST ./recevoir`, cible déclarée dans `manifest.webmanifest` › `share_target`).
- **À chaque nouvelle version** : augmenter `VERSION` dans `sw.js` **et** `APP_VERSION` dans `index.html`. Sans changement de `sw.js`, les téléphones gardent l'ancienne version en cache.
- Données : `localStorage["comptes-foyer-v2"]` = `{docs, meta, tomb, lastEdit}`.
  - `docs` : `foyer/config` (structure : groupes, lignes avec historique de montants `hist`, enveloppes, comptes — un compte avec `pour` est géré pour quelqu'un d'autre et n'entre pas dans « Mon épargne »), `annees/AAAA` (budgets `env.ligne`, report), `mois/AAAA-MM` (reel, prevu, soldes, epargne), `depenses/<id>` (type dep|remb, env, ligne, montant, date, annee, note).
  - `meta[chemin][champ]` : horodatage de dernière modification de chaque champ (clé = chemin JSON du champ). `tomb[chemin]` : date de suppression.
  - Fusion (`PhoneStore.merge`) : champ par champ, le plus récent gagne ; un document supprimé reste supprimé sauf modification postérieure.
- Fichier échangé (`.txt`, contenu JSON) : `{app:"comptes-du-foyer", format:2, appareil, exporte, docs, meta, tomb}`. Les copies de l'ancienne version claude.ai (`{config, annees, mois, depenses}`) sont acceptées.
- Le format des données doit rester compatible d'une version à l'autre (ou être migré au démarrage).

Version 1.3 — novembre 2026. 
