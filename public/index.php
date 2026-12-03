<?php
declare(strict_types=1);

$allowedRooms = ['hall', 'embarquement', 'sport', 'automobile'];
$requestedRoom = isset($_GET['room']) && is_string($_GET['room']) ? $_GET['room'] : 'hall';
$initialRoom = in_array($requestedRoom, $allowedRooms, true) ? $requestedRoom : 'hall';

$requestedLang = isset($_GET['lang']) && is_string($_GET['lang']) ? $_GET['lang'] : 'fr';
$initialLang = in_array($requestedLang, ['fr', 'en'], true) ? $requestedLang : 'fr';
?>
<!DOCTYPE html>
<html lang="<?= htmlspecialchars($initialLang, ENT_QUOTES, 'UTF-8') ?>" data-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Musée des Réussites de l'Humanité (2006-2046) — Nuit de l'Info 2026">
    <title>Musée des Réussites de l'Humanité (2006–2046)</title>
    <link rel="stylesheet" href="assets/css/crossing.css">
    <link rel="stylesheet" href="assets/css/product.css">
    <link rel="stylesheet" href="css/style.css">
</head>
<body
    data-initial-room="<?= htmlspecialchars($initialRoom, ENT_QUOTES, 'UTF-8') ?>"
    data-initial-lang="<?= htmlspecialchars($initialLang, ENT_QUOTES, 'UTF-8') ?>"
>
    <a class="skip-link" href="#museum-stage" data-i18n="skipToMuseum">Aller directement à la salle du musée</a>

    <header class="site-header">
        <div class="header-brand">
            <span class="brand-badge" aria-hidden="true">2006–2046</span>
            <div class="brand-titles">
                <h1 class="site-title" data-i18n="siteTitle">Musée des Réussites de l'Humanité</h1>
                <p class="site-subtitle" data-i18n="siteSubtitle">Visite virtuelle 3D · Défi Decathlon Caméléon</p>
            </div>
        </div>

        <nav class="header-actions" aria-label="Outils du musée" data-i18n-aria="headerActionsAria">
            <button
                type="button"
                id="btn-open-decathlon"
                class="btn btn-decathlon"
                aria-haspopup="dialog"
                aria-controls="decathlon-modal"
            >
                <span aria-hidden="true">⚡</span>
                <span data-i18n="decathlonButton">Decathlon Caméléon</span>
            </button>

            <button
                type="button"
                id="btn-toggle-crossing"
                class="btn btn-secondary"
                aria-expanded="false"
                aria-controls="traversee-slot"
            >
                <span aria-hidden="true">🚄</span>
                <span data-i18n="crossingButton">Traversée</span>
            </button>

            <button
                type="button"
                id="btn-comfort"
                class="btn btn-secondary"
                aria-pressed="false"
                data-i18n-aria="comfortButtonAria"
            >
                <span aria-hidden="true">Aa</span>
                <span data-i18n="comfortButton">Confort</span>
            </button>

            <button
                type="button"
                id="btn-theme"
                class="btn btn-secondary"
                aria-pressed="false"
                data-i18n-aria="themeButtonAria"
            >
                <span id="theme-icon" aria-hidden="true">🌙</span>
                <span data-i18n="themeButton">Nuit</span>
            </button>

            <button
                type="button"
                id="btn-open-map"
                class="btn btn-secondary"
                aria-haspopup="dialog"
                aria-controls="museum-map-modal"
            >
                <span aria-hidden="true">🗺️</span>
                <span data-i18n="mapButton">Plan</span>
            </button>

            <button
                type="button"
                id="btn-toggle-lang"
                class="btn btn-primary"
                aria-label="Passer l'interface en anglais"
            >
                <span id="lang-flag" aria-hidden="true">🇫🇷</span>
                <span id="lang-label">FR → EN</span>
            </button>
        </nav>
    </header>

    <!-- Panneau dépliable de la Traversée sous la Manche (Aeryn) -->
    <section id="traversee-slot" class="traversee-slot" aria-live="polite" hidden>
        <div class="traversee-inner">
            <div id="crossing" class="crossing-widget"></div>
            <button type="button" id="btn-open-quiz" class="btn btn-primary">
                <span aria-hidden="true">🎲</span>
                <span data-i18n="quizButton">Quiz de la traversée</span>
            </button>
        </div>
    </section>

    <div class="breadcrumb-bar">
        <nav class="breadcrumb" id="breadcrumb" aria-label="Fil d'Ariane" data-i18n-aria="breadcrumbAria"></nav>
        <div class="room-quick-meta">
            <span id="room-counter" class="room-counter"></span>
            <div class="global-progress-pill" title="Progression totale dans le musée">
                <span id="global-progress-text">0 / 20</span>
                <span class="global-progress-track" aria-hidden="true">
                    <span id="global-progress-fill" class="global-progress-fill"></span>
                </span>
            </div>
        </div>
    </div>

    <main id="museum-stage" class="museum-stage" tabindex="-1">
        <section class="room-header" aria-labelledby="room-title">
            <div>
                <p id="room-kicker" class="room-kicker" data-i18n="roomKicker">Visite virtuelle · Exposition 2006–2046</p>
                <h2 id="room-title" class="room-title">Hall d'accueil</h2>
                <p id="room-description" class="room-description"></p>
            </div>
            <p class="room-hint" data-i18n="roomHint">
                Zoomez, explorez la galerie en 3D et cliquez sur les balises rouges pour lire ou écouter les œuvres.
            </p>
        </section>

        <!-- Scène galerie virtuelle avec caméra dynamique (zoom & panoramique) -->
        <div class="room-viewport" id="room-viewport">
            <div class="room-camera" id="room-camera">
                <div id="room-svg-container" class="room-svg-container" aria-hidden="true"></div>
                <div id="room-hotspots" class="room-hotspots" role="group" aria-label="Objets et portes de la salle" data-i18n-aria="hotspotsAria"></div>
            </div>

            <!-- Barre de contrôle visite virtuelle style Louvre -->
            <div class="tour-hud" role="toolbar" aria-label="Contrôles de visite virtuelle" data-i18n-aria="tourHudAria">
                <button type="button" id="hud-zoom-in" class="tour-hud-btn" title="Zoom +" aria-label="Zoom avant">+</button>
                <button type="button" id="hud-zoom-out" class="tour-hud-btn" title="Zoom -" aria-label="Zoom arrière">−</button>
                <button type="button" id="hud-pan-left" class="tour-hud-btn" title="Regarder à gauche" aria-label="Regarder à gauche">◀</button>
                <button type="button" id="hud-pan-right" class="tour-hud-btn" title="Regarder à droite" aria-label="Regarder à droite">▶</button>
                <button type="button" id="hud-reset" class="tour-hud-btn" title="Recentrer la vue" aria-label="Recentrer la vue">↺</button>
                <button type="button" id="hud-audio" class="tour-hud-btn" title="Guide audio de la salle" aria-label="Guide audio de la salle">🔊</button>
            </div>
        </div>

        <nav class="room-doors-bar" id="room-doors-bar" aria-label="Portes vers les autres salles" data-i18n-aria="doorsAria"></nav>
    </main>

    <!-- Modale Défi Decathlon : Description Produit Caméléon (Niveaux 1 à 4) -->
    <aside
        id="decathlon-modal"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="decathlon-modal-title"
        hidden
    >
        <div class="decathlon-card">
            <header class="cartel-header">
                <div>
                    <span class="brand-badge">DECATHLON · SMART DESCRIPTION</span>
                    <h3 id="decathlon-modal-title" class="cartel-title" data-i18n="decathlonTitle">
                        Vitrine Produit Caméléon (Niveaux 1 → 4)
                    </h3>
                </div>
                <button
                    type="button"
                    id="btn-close-decathlon"
                    class="btn-icon"
                    aria-label="Fermer la vitrine Decathlon"
                >
                    ✕
                </button>
            </header>

            <div class="decathlon-switcher" role="tablist" aria-label="Produits Decathlon">
                <button type="button" class="btn btn-secondary decathlon-tab is-active" data-product-id="socks">
                    🧦 <span data-i18n="tabSocks">Chaussettes RS 100</span>
                </button>
                <button type="button" class="btn btn-secondary decathlon-tab" data-product-id="bike">
                    🚲 <span data-i18n="tabBike">Vélo Gravel Van Rysel</span>
                </button>
                <button type="button" class="btn btn-secondary decathlon-tab" data-product-id="socks-2046">
                    ✨ <span data-i18n="tabSocks2046">Chaussettes 2046</span>
                </button>
            </div>

            <div id="decathlon-product-root" class="decathlon-product-root"></div>
        </div>
    </aside>

    <!-- Modale du cartel d'un objet -->
    <aside
        id="cartel-modal"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cartel-title"
        hidden
    >
        <article class="cartel-card">
            <header class="cartel-header">
                <div class="cartel-meta-row">
                    <span id="cartel-year" class="cartel-year"></span>
                    <span id="cartel-category" class="cartel-category"></span>
                    <span id="cartel-position" class="cartel-position"></span>
                </div>
                <button
                    type="button"
                    id="btn-close-cartel"
                    class="btn-icon"
                    aria-label="Fermer le cartel"
                >
                    ✕
                </button>
            </header>

            <h3 id="cartel-title" class="cartel-title"></h3>
            <p id="cartel-inventor" class="cartel-inventor"></p>
            <p id="cartel-summary" class="cartel-summary"></p>

            <div class="cartel-humor-box">
                <span class="cartel-humor-label" data-i18n="humorLabel">Note du conservateur du futur</span>
                <p id="cartel-humor" class="cartel-humor"></p>
            </div>

            <div id="cartel-decathlon-cta" class="cartel-decathlon-cta" hidden>
                <button type="button" id="btn-launch-decathlon-from-cartel" class="btn btn-decathlon">
                    ⚡ <span data-i18n="openDecathlonFromCartel">Ouvrir la fiche Caméléon interactive</span>
                </button>
            </div>

            <footer class="cartel-footer">
                <button type="button" id="btn-prev-item" class="btn btn-secondary" data-i18n="prevItem">
                    ← Objet précédent
                </button>
                <span class="cartel-kbd-hint" data-i18n="cartelKbdHint">Astuce : ← / → ou Échap</span>
                <button type="button" id="btn-next-item" class="btn btn-secondary" data-i18n="nextItem">
                    Objet suivant →
                </button>
            </footer>
        </article>
    </aside>

    <!-- Modale du Plan du musée -->
    <aside
        id="museum-map-modal"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-modal-title"
        hidden
    >
        <div class="map-card">
            <header class="cartel-header">
                <h3 id="map-modal-title" class="cartel-title" data-i18n="mapTitle">Plan interactif du musée</h3>
                <button
                    type="button"
                    id="btn-close-map"
                    class="btn-icon"
                    aria-label="Fermer le plan"
                >
                    ✕
                </button>
            </header>
            <p class="map-subtitle" data-i18n="mapSubtitle">
                Sélectionnez une salle sur le plan ou ci-dessous pour vous y téléporter immédiatement.
            </p>
            <div id="map-blueprint-wrap" class="map-blueprint-wrap"></div>
            <div id="museum-map-grid" class="museum-map-grid"></div>
        </div>
    </aside>

    <!-- Emplacement pour les toasts réseau / offline -->
    <div id="toast-container" class="toast-container" aria-live="polite"></div>

    <footer class="site-footer">
        <p data-i18n="footerText">
            Nuit de l'Info 2026 — Équipe EtPuisThonpy · Musée des Réussites de l'Humanité
        </p>
    </footer>

    <script type="module" src="js/app.js"></script>
</body>
</html>
