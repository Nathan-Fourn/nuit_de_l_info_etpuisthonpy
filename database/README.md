# Base de données et API — Et puis thonpy

## Scripts SQL (phpMyAdmin, base `et-puis-thonpy`)

À exécuter dans l'ordre, onglet **SQL** ou **Importer** (encodage UTF-8) :

| Ordre | Fichier              | Contenu                                    | Remarque |
|-------|----------------------|--------------------------------------------|----------|
| 1     | `schema.sql`         | Tables `rooms`, `doors`, `items`, `products`, `quiz_questions` | ⚠️ commence par des `DROP TABLE` : **ne pas relancer** en prod, déjà exécuté |
| 2     | `seed.sql`           | 4 salles, 10 portes, 20 objets             | Déjà exécuté. Relançable (vide puis remplit `items`, `doors`, `rooms`) |
| 3     | `seed_products.sql`  | 2 produits Decathlon officiels + 3 produits fictifs « édition 2046 » | Relançable (`DELETE FROM products`) |
| 4     | `seed_quiz.sql`      | 10 questions bilingues                     | Relançable (`DELETE FROM quiz_questions`) |

`seed.sql` est généré par `generate_seed.py` depuis le mock du front.

## API

Racine : `https://et-puis-thonpy.jrcan.dev/api/`. Toutes les réponses sont en JSON UTF-8.

Codes communs :

| Code | Quand | Corps |
|------|-------|-------|
| 200  | Succès | voir chaque endpoint |
| 400  | Paramètre invalide (format refusé par la regex) | `{"error":"Paramètre « room » invalide"}` |
| 404  | Ressource introuvable (détail produit) | `{"error":"Produit introuvable"}` |
| 405  | Méthode autre que GET/HEAD | `{"error":"Méthode non autorisée"}` |
| 500  | Erreur serveur (base injoignable…) ; le détail va dans le log PHP, jamais au client | `{"error":"Erreur interne du serveur"}` |

Format des slugs acceptés (`room`, `type`, `slug`, `id`) : `^[a-z0-9][a-z0-9_-]{0,99}$`.

### `GET rooms.php`

Aucun paramètre. Salles triées par `sort_order`, chacune avec ses portes.

```json
{"rooms":[{"slug":"hall","name_fr":"Hall d'accueil","name_en":"Main Hall",
  "description_fr":"Bienvenue…","description_en":"Welcome…","svg":"assets/rooms/hall.svg",
  "doors":[{"target":"embarquement","label_fr":"Salle Embarquement","label_en":"Boarding Wing","x":110,"y":360}]}]}
```

### `GET items.php[?room=slug]`

| Paramètre | Obligatoire | Effet |
|-----------|-------------|-------|
| `room`    | non | Ne renvoie que les objets de cette salle (liste vide si la salle n'existe pas) |

```json
{"items":[{"id":11,"room_slug":"sport","year":2027,"title_fr":"Chaussettes RunDry Caméléon",
  "title_en":"RunDry Chameleon Socks","category_fr":"Textile","category_en":"Apparel",
  "inventor":"Atelier Sport Populaire","summary_fr":"…","summary_en":"…",
  "humor_fr":"…","humor_en":"…","x":260,"y":410}]}
```

### `GET products.php`

| Paramètre | Obligatoire | Effet |
|-----------|-------------|-------|
| `slug` (ou `id`, alias) | non | Détail d'un produit : renvoie **un objet** ; 404 s'il n'existe pas |
| `type`    | non | Liste filtrée par type (`socks`, `bike`, `tent`) |

Sans `slug`/`id` : **tableau** de produits. Le champ `id` vaut le slug (format du front Traversée), `data` est un objet JSON dont le contenu dépend du `type`.

Slugs disponibles : `socks`, `bike` (officiels), `socks-2046`, `bike-2046`, `tent-2046` (fictifs).

```json
{"id":"socks","slug":"socks","type":"socks","name_fr":"Chaussettes de sport hautes RS 100 (lot de 3)",
 "name_en":"RS 100 high sports socks (pack of 3)",
 "data":{"tagline_fr":"…","tagline_en":"…","packs":[{"label":"Lot de 3 – noir","label_en":"Pack of 3 – black","price":3.0}],
         "resistance":8,"sizes":["35/38","39/42","43/46"],"official":true}}
```

Clés de `data` par type :

- `socks` : `tagline_fr/en`, `packs[{label,label_en,price}]`, `resistance` (0–10), `sizes[]`, + extras (`composition_fr/en`, `benefits_fr/en`, `care_fr/en`, `rating`, `image`, `url`…)
- `bike` : `tagline_fr/en`, `price`, `geometry{}`, `components[]`, `workshop`, `repair_fr/en`, `accessories[]`, + extras (`sizes[{size,rider_cm}]`, `rating`, `image`, `url`…)
- `tent` : `tagline_fr/en`, `price`, `capacity`, `specs{}`, `humor_fr/en`
- Tous : `official` (bool) ; les produits fictifs ont `edition: 2046` et `humor_fr/en`.

### `GET quiz.php[?lang=fr|en]`

| Paramètre | Obligatoire | Effet |
|-----------|-------------|-------|
| `lang`    | non | `fr` ou `en` : une seule langue (`question`, `choices`). Autre valeur → 400 |

Renvoie un **tableau**. `answer_index` (0 à 3) est dupliqué en `answer` pour le front Traversée.

```json
[{"id":1,"question":"En quelle année la Capsule Temporelle 2006–2046 a-t-elle été scellée…?",
  "choices":["2006","2016","2026","2046"],"answer_index":2,"answer":2}]
```

Sans `lang` : `question_fr`, `question_en`, `choices_fr`, `choices_en`, `answer_index`, `answer`.

## Organisation du code

- `public/api/bootstrap.php` : autoload, en-têtes JSON, refus des méthodes non GET, gestion centralisée des erreurs.
- `src/Database.php` : PDO unique (lit `config/config.php`, modèle `config/config.example.php`), `ATTR_EMULATE_PREPARES=false` pour des entiers natifs.
- `src/Http/` : `QueryParam` (validation regex), `HttpException` (400/404/405), `JsonResponse`.
- `src/Support/Json.php` : décodage des colonnes JSON.
- `src/Repository/` : une classe de requêtes par ressource.
