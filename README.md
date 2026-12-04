# Musée des Réussites de l'Humanité (2006–2046)

Projet Nuit de l'Info 2026 — équipe **Et puis Thonpy**.

Une visite de musée dynamique (salles en SVG, zoom, portes, cartels), avec :

- le **défi Decathlon « Produit Caméléon »** : une fiche produit qui change de forme entre
  une paire de chaussettes et un vélo gravel ;
- le **défi Getlink « Traversée sous la Manche »** : mode hors connexion, tremblement,
  mode sombre, bascule FR/EN et quiz ;
- le **défi TPS** (Toyota) : tests + SonarCloud lancés à chaque push sur `main`.

## Lancer le projet

Le site est 100 % statique (HTML, CSS, JS, JSON) : aucune base de données.
N'importe quel petit serveur local suffit, par exemple :

```bash
php -S localhost:8080 -t public
# ou : npx serve public
```

Puis ouvrir <http://localhost:8080> (on peut viser une salle : `?room=sport&lang=en`).

## Tests

```bash
npm install
npm test
```

## Organisation

```
public/                 ← tout ce qui est servi en ligne
  index.html            ← la page du musée
  sw.js, offline.html   ← mode hors connexion
  assets/
    css/                ← musee.css, product.css, crossing.css
    js/musee/           ← visite : salles, navigation, cartels
    js/products/        ← défi Decathlon (fiche caméléon)
    js/crossing/        ← défi Traversée
    js/quiz/            ← quiz hors ligne
    data/               ← museum.json (salles + œuvres), products.json (Decathlon), quiz.json
    rooms/              ← dessins SVG des salles
    i18n/               ← traductions fr / en
tests/js/               ← tests Vitest
```

## Mise en ligne

Déposer le **contenu** du dossier `public/` à la racine web de l'hébergement
(<https://et-puis-thonpy.jrcan.dev/>). Rien d'autre à configurer.

⚠️ Ne jamais mettre de mot de passe dans ce dépôt : il est public.
