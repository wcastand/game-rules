# Chantecler board game night

Liste des jeux de société de la soirée, avec un lien vers la vidéo des règles (Ludochrono quand elle existe).

Site : https://wcastand.github.io/game-rules/

## Développement

```sh
npm install
npm run dev
```

## Ajouter un jeu

Ajouter une entrée dans `src/games.json` et son image dans `public/images/` :

```json
{
  "name": "Skyjo",
  "image": "images/skyjo.jpg",
  "video_url": "https://www.youtube.com/watch?v=4BJv_vDqou8",
  "owner": "Diane",
  "tags": ["Ambiance", "Cartes", "Grand groupe", "Jouable à 2"],
  "duration": "~30 min",
  "players": "2 à 8",
  "age": 8
}
```

`video_url` peut être `null` : un clic affiche alors « Demandez à {owner} de vous expliquer les règles ! ».
Ajouter `"no_rules": true` pour un jeu sans règles à expliquer (ex. cartes classiques) : la carte n'est alors pas cliquable.

Chaque push sur `main` redéploie le site sur GitHub Pages.
