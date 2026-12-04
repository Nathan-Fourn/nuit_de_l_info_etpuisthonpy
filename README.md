# Musée des Réussites de l'Humanité (2006–2046)

Projet Nuit de l'Info 2026 — équipe **Et puis Thonpy**.

Une visite de musée dynamique : chaque salle est vue en perspective (murs, sol, plafond),
on regarde autour en glissant, on clique une œuvre pour s’en approcher et lire son cartel,
et on change de salle par les portes ou les flèches au sol. Avec :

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
    js/musee/           ← visite : salle en perspective, œuvres, navigation, cartels
    js/products/        ← défi Decathlon (fiche caméléon)
    js/crossing/        ← défi Traversée
    js/quiz/            ← quiz hors ligne
    data/               ← museum.json (salles + œuvres), products.json (Decathlon), quiz.json
    (les salles sont dessinées en CSS : js/musee/scene.js, decor.js, artworks.js)
    i18n/               ← traductions fr / en
tests/js/               ← tests Vitest
```

## Mise en ligne

Déposer le **contenu** du dossier `public/` à la racine web de l'hébergement
(<https://et-puis-thonpy.jrcan.dev/>). Rien d'autre à configurer.

⚠️ Ne jamais mettre de mot de passe dans ce dépôt : il est public.
