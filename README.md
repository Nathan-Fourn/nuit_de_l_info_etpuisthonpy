# Musée des Réussites de l'Humanité (2006–2046)

Projet Nuit de l'Info 2026 — équipe **Et puis Thonpy**.

Une visite de musée dynamique : chaque salle est vue en perspective (murs, sol, plafond),
on regarde autour en glissant, on clique une œuvre pour s’en approcher et lire son cartel,
et on change de salle par les portes ou les flèches au sol. Avec :

- le **défi Decathlon « Produit Caméléon »** : une fiche produit qui change de forme entre
  une paire de chaussettes et un vélo gravel (voir la section dédiée plus bas) ;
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
La vitrine Decathlon est sur <http://localhost:8080/decathlon.html>.

## Tests

```bash
npm install
npm test
```

## Organisation

```
public/                 ← tout ce qui est servi en ligne
  index.html            ← la page du musée
  decathlon.html        ← la vitrine Caméléon (défi Decathlon)
  sw.js, offline.html   ← mode hors connexion
  assets/
    css/                ← musee.css, scene.css, decathlon.css, crossing.css
    js/musee/           ← visite : salle en perspective, œuvres, navigation, cartels
    js/decathlon/       ← défi Decathlon : page, gabarits, coach, tri des avis
    js/crossing/        ← défi Traversée
    js/quiz/            ← quiz hors ligne
    data/               ← museum.json (salles + œuvres), products.json (Decathlon), quiz.json
    (les salles sont dessinées en CSS : js/musee/scene.js, decor.js, artworks.js)
    i18n/               ← traductions fr / en
tests/js/               ← tests Vitest
data-source/decathlon/  ← fichiers produit officiels + nos enrichissements
scripts/                ← build-products.mjs : fabrique public/assets/data/products.json
```

## Défi Decathlon : la vitrine Caméléon

- **En ligne** : <https://et-puis-thonpy.jrcan.dev/decathlon.html>
- **Code** : <https://github.com/Nathan-Fourn/nuit_de_l_info_etpuisthonpy> (dossier `public/assets/js/decathlon/`)
- **Depuis le musée** : bouton « Decathlon Caméléon » en haut, ou salle Sport → chaussettes, vélo
  ou écran « Vitrine Caméléon ».

### L'idée

Une seule page, deux mises en scène. Le produit choisit son gabarit :

| | Chaussettes RS 100 (3 €) | Vélo gravel GRVL AF (1 150 €) |
|---|---|---|
| Gabarit | « Essentiel du quotidien » : clair, chaleureux, on tutoie | « Cockpit technique » : sombre, dense, chiffré |
| Ce qu'on met en avant | prix à la paire, la taille en une question, là où ça frotte, l'impact | taille et géométrie, vitesses, pression selon le terrain, atelier |

Passer de l'un à l'autre déclenche une métamorphose animée (View Transitions API,
désactivée si l'utilisateur préfère réduire les animations).

### Les 4 niveaux

1. **Géométrie variable** : deux gabarits (`quotidien.js`, `technique.js`) remplis par les
   mêmes données, avec leur propre ton, palette, typographie et ordre des blocs.
2. **UX et écosystème sportif** :
   - guide des tailles : pointure → taille de chaussette, taille du cycliste → cadre
     (tableau officiel ; entre deux tailles, la plus petite) ;
   - schéma de géométrie qui change avec la taille et développement de chaque vitesse ;
   - mise en situation : terrain + poids → pression conseillée, alerte de charge maximale
     et accessoires utiles pour ce terrain ;
   - accessoires, seconde vie (atelier, entretien, recyclage) et impact CO₂.
3. **Accessibilité** :
   - tout se fait au clavier (flèches dans les groupes de boutons, zones de la chaussette
     activables avec Entrée) ;
   - structure sémantique (titres, `radiogroup`, `aria-live` pour les changements) ;
   - barre « Confort de lecture » : lecture épurée (masque le secondaire), lecture à voix
     haute, taille du texte, police lisible et contraste renforcé. Les réglages sont mémorisés.
4. **Personnalisation et IA contextuelle** :
   - trois profils (« Je découvre », « Je pratique », « Expert ») qui changent le texte
     d'accroche, le vocabulaire, le niveau de détail et l'ordre des avis ;
   - le jargon est expliqué selon le profil (écrit en clair pour un débutant, au survol pour
     un pratiquant, rien pour un expert) ;
   - la page **observe l'usage** (explications ouvertes, outils techniques utilisés) et
     *propose* un autre profil, sans jamais le changer d'office ;
   - **tri intelligent des avis** : classés par thème, triés selon ce qui compte pour le
     profil, et un avis critique reste toujours visible ;
   - **question au produit** : on écrit « quelle taille pour 1m78 ? » ou « quelle pression
     pour 80 kg ? », la page calcule la réponse à partir de la fiche et cite sa source.

### Choix techniques

- Pas de framework, pas de serveur : modules JavaScript, JSON statique. Ça tient
  sur l'hébergement fourni et ça marche hors connexion (service worker).
- Les données viennent des **fichiers officiels** fournis par Decathlon
  (`data-source/decathlon/chaussettes.json`, `velo.json`). `enrichissements.json` ajoute
  ce qui n'y est pas (textes par profil, glossaire, accessoires, avis). `npm run build:products`
  fusionne le tout dans `public/assets/data/products.json`.
- Photos : CDN officiel Decathlon ; si le réseau manque, un dessin les remplace.
- Les avis détaillés sont **des exemples écrits pour la démo** (les fichiers officiels ne
  donnent que la note moyenne et le nombre d'avis) ; c'est indiqué sur la page.

### Utilisation de l'IA

- **Dans le produit** : pas d'appel à un modèle de langage ni de clé d'API. Le « coach »
  (`coach.js`, `reviews.js`) est un moteur de règles et de recherche qui tourne dans le
  navigateur : rapide, gratuit, hors connexion, et il ne peut pas inventer une
  caractéristique, puisqu'il ne répond qu'avec la fiche.
- **Pour développer** : l'équipe a travaillé avec Claude (Anthropic) comme assistant de code
  pour le nettoyage du dépôt, la visite du musée et cette vitrine ; tout a été relu et
  testé dans le navigateur.

### Difficultés rencontrées

- Rendre une même page crédible pour un produit à 3 € et un à 1 150 € sans dupliquer le code :
  d'où des blocs communs (`shared.js`) et deux gabarits fins.
- Faire de la « personnalisation IA » utile sans service externe : on a privilégié des
  calculs vérifiables (taille, pression, développement) plutôt qu'un chatbot.
- Les fichiers officiels sont riches mais bruts (textes avec retours à la ligne, tailles par
  modèle) : le script de fusion les normalise.

## Mise en ligne

Déposer le **contenu** du dossier `public/` à la racine web de l'hébergement
(<https://et-puis-thonpy.jrcan.dev/>). Rien d'autre à configurer.

⚠️ Ne jamais mettre de mot de passe dans ce dépôt : il est public.
