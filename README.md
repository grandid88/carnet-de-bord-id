# CARNET DE BORD I&D 🌴✈️

Galerie photo/vidéo collaborative pour le mariage d'Isabelle & Didier — 26 juin 2027.
Projet compagnon de PROJET HORIZON, même charte graphique (ivoire/forêt/or).

## Pages

| Page | Fichier | Accès |
|---|---|---|
| Envoi (invités) | `index.html` | Public, via QR code dédié |
| Galerie publique | `gallery.html` | Public, accessible depuis l'envoi |
| Modération | `admin.html` | PIN : `0409` |

## Fonctionnement

1. Un invité prend ou choisit une photo/vidéo (max 100 Mo), indique son prénom et sa table,
   et l'envoie. Le fichier part dans Firebase Storage, ses infos dans la Realtime Database
   avec le statut `pending`.
2. Vous validez ou rejetez chaque envoi depuis `admin.html`.
3. Seuls les médias au statut `approved` apparaissent dans la galerie publique, filtrable par
   table.

## Avant le jour J

- [ ] Appliquer les règles de sécurité définitives (voir `FIREBASE_RULES.md`)
- [ ] Générer un QR code séparé pointant vers `index.html` (différent de celui de Horizon)
- [ ] Tester l'envoi photo + vidéo sur plusieurs vrais téléphones
- [ ] Vérifier le quota gratuit / alerte de budget Firebase (25 € configurée)
- [ ] Décider si la galerie reste en ligne après le mariage ou si vous la fermez

## Stack technique

HTML/CSS/JS vanilla (pas de build, pas de framework), Firebase Realtime Database + Storage
(SDK compat v10, chargé en `<script>` classique — ne jamais utiliser `type="module"` dans ce
projet, comme appris sur Horizon). Hébergement GitHub Pages.

## Déploiement

Identique à Horizon : push sur un repo GitHub public nommé par exemple `carnet-de-bord-id`,
puis activer GitHub Pages (Settings → Pages → branche `main`, dossier racine).
