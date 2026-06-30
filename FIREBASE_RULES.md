# Règles de sécurité Firebase — CARNET DE BORD I&D

⚠️ À appliquer avant l'expiration du mode test (30 jours), et idéalement bien avant le jour J.

## 1. Realtime Database

Console Firebase → Realtime Database → onglet "Règles" → coller ceci puis "Publier" :

```json
{
  "rules": {
    "medias": {
      ".read": true,
      ".write": true,
      "$mediaId": {
        ".validate": "newData.hasChildren(['prenom', 'table', 'type', 'url', 'status'])"
      }
    }
  }
}
```

Explication : tout le monde peut lire (galerie publique) et écrire (envoi + modération admin).
Comme il n'y a pas de système de compte invité, on ne peut pas restreindre l'écriture à
"l'auteur uniquement" sans complexifier l'app avec une authentification anonyme. Pour un usage
ponctuel (un week-end de mariage), ce niveau de règle est suffisant — le seul risque serait
qu'une personne malveillante connaisse l'URL ET cherche à publier n'importe quoi, ce qui est
improbable avec un accès diffusé uniquement par QR code aux invités.

## 2. Storage

Console Firebase → Storage → onglet "Règles" → coller ceci puis "Publier" :

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /medias/{fileName} {
      allow read: if true;
      allow write: if request.resource.size < 100 * 1024 * 1024
                   && (request.resource.contentType.matches('image/.*')
                       || request.resource.contentType.matches('video/.*'));
    }
  }
}
```

Explication : lecture publique (galerie), écriture limitée aux fichiers de moins de 100 Mo
et uniquement de type image ou vidéo (sécurité basique contre l'upload de fichiers indésirables).

## Quand les appliquer ?

Dès que l'application est testée et fonctionnelle, idéalement plusieurs semaines avant le
mariage. Le mode test expirera de toute façon automatiquement 30 jours après la création du
bucket Storage — au-delà, plus aucune lecture/écriture ne fonctionnera tant que ces règles ne
sont pas publiées.
