export const DEFAULT_TRANSLATIONS = {
    fr: {
        pageTitle: "Musée des Réussites de l'Humanité (2006–2046)",
        skipToMuseum: "Aller directement à la salle du musée",
        siteTitle: "Musée des Réussites de l'Humanité",
        siteSubtitle: "Visite virtuelle 3D · Défi Decathlon Caméléon",
        headerActionsAria: "Outils du musée",
        breadcrumbAria: "Fil d'Ariane",
        hotspotsAria: "Objets et portes de la salle",
        doorsAria: "Portes vers les autres salles",
        tourHudAria: "Contrôles de visite virtuelle",
        decathlonButton: "Decathlon Caméléon",
        crossingButton: "Traversée",
        quizButton: "Quiz de la traversée",
        decathlonTitle: "Vitrine Produit Caméléon (Niveaux 1 → 4)",
        tabSocks: "Chaussettes RS 100",
        tabBike: "Vélo Gravel Van Rysel",
        tabSocks2046: "Chaussettes 2046",
        openDecathlonFromCartel: "Ouvrir la fiche Caméléon interactive",
        comfortButton: "Confort",
        comfortButtonAria: "Activer ou désactiver le mode lecture confort",
        themeButton: "Nuit",
        themeButtonDay: "Jour",
        themeButtonAria: "Basculer entre le mode jour et le mode nuit",
        mapButton: "Plan du musée",
        mapTitle: "Plan interactif du musée",
        mapSubtitle: "Sélectionnez une salle sur le plan ou ci-dessous pour vous y téléporter immédiatement.",
        roomKicker: "Exposition permanente · 2006–2046",
        roomHint: "Survolez ou cliquez sur une balise dorée pour inspecter l'œuvre, ou passez une porte.",
        humorLabel: "Note du conservateur du futur",
        prevItem: "← Objet précédent",
        nextItem: "Objet suivant →",
        cartelKbdHint: "Astuce : ← / → ou Échap",
        doorsBarLabel: "Portes disponibles :",
        closeCartel: "Fermer le cartel",
        closeMap: "Fermer le plan",
        toggleLangToEn: "Passer l'interface en anglais",
        toggleLangToFr: "Passer l'interface en français",
        currentRoomBadge: "Ici",
        itemsObserved: "objets observés",
        itemsObservedShort: "observés",
        globalProgressSuffix: "œuvres",
        inspectPrefix: "Observer :",
        enterDoorPrefix: "Entrer dans :",
        footerText: "Nuit de l'Info 2026 — Équipe EtPuisThonpy · Musée des Réussites de l'Humanité",
        loadError: "Impossible de charger les données de la salle."
    },
    en: {
        pageTitle: "Museum of Human Achievements (2006–2046)",
        skipToMuseum: "Skip directly to the museum room",
        siteTitle: "Museum of Human Achievements",
        siteSubtitle: "3D Virtual Tour · Decathlon Chameleon Challenge",
        headerActionsAria: "Museum tools",
        breadcrumbAria: "Breadcrumb",
        hotspotsAria: "Room exhibits and doors",
        doorsAria: "Doors to other rooms",
        tourHudAria: "Virtual tour controls",
        decathlonButton: "Decathlon Chameleon",
        crossingButton: "Crossing",
        quizButton: "Crossing quiz",
        decathlonTitle: "Chameleon Product Showcase (Levels 1 → 4)",
        tabSocks: "RS 100 Socks",
        tabBike: "Van Rysel Gravel Bike",
        tabSocks2046: "2046 Socks",
        openDecathlonFromCartel: "Open interactive Chameleon card",
        comfortButton: "Comfort",
        comfortButtonAria: "Toggle comfort reading mode",
        themeButton: "Night",
        themeButtonDay: "Day",
        themeButtonAria: "Toggle day and night theme",
        mapButton: "Museum map",
        mapTitle: "Interactive museum map",
        mapSubtitle: "Select any room on the floorplan or below to teleport there right away.",
        roomKicker: "Permanent exhibition · 2006–2046",
        roomHint: "Hover or click a gold beacon to inspect an exhibit, or step through a door.",
        humorLabel: "Future curator's note",
        prevItem: "← Previous exhibit",
        nextItem: "Next exhibit →",
        cartelKbdHint: "Tip: ← / → or Esc",
        doorsBarLabel: "Available doors:",
        closeCartel: "Close plaque",
        closeMap: "Close map",
        toggleLangToEn: "Switch interface to English",
        toggleLangToFr: "Switch interface to French",
        currentRoomBadge: "Here",
        itemsObserved: "exhibits inspected",
        itemsObservedShort: "inspected",
        globalProgressSuffix: "exhibits",
        inspectPrefix: "Inspect:",
        enterDoorPrefix: "Enter:",
        footerText: "Nuit de l'Info 2026 — Team EtPuisThonpy · Museum of Human Achievements",
        loadError: "Unable to load museum room data."
    }
};

const loadedDictionaries = {
    fr: { ...DEFAULT_TRANSLATIONS.fr },
    en: { ...DEFAULT_TRANSLATIONS.en }
};

export function normalizeLang(lang) {
    return lang === "en" ? "en" : "fr";
}

export function getTranslation(key, lang = "fr") {
    const safeLang = normalizeLang(lang);
    return loadedDictionaries[safeLang][key] ?? DEFAULT_TRANSLATIONS.fr[key] ?? key;
}

export function getLocalizedField(record, fieldBase, lang = "fr") {
    if (!record || typeof record !== "object") {
        return "";
    }
    const safeLang = normalizeLang(lang);
    const preferred = record[`${fieldBase}_${safeLang}`];
    if (typeof preferred === "string" && preferred.length > 0) {
        return preferred;
    }
    const fallback = record[`${fieldBase}_fr`] ?? record[fieldBase];
    return typeof fallback === "string" ? fallback : "";
}

export async function loadExternalTranslations(lang, fetcher = fetch) {
    const safeLang = normalizeLang(lang);
    try {
        const response = await fetcher(`assets/i18n/${safeLang}.json`, { cache: "no-cache" });
        if (!response.ok) {
            return loadedDictionaries[safeLang];
        }
        const json = await response.json();
        if (json && typeof json === "object") {
            loadedDictionaries[safeLang] = {
                ...DEFAULT_TRANSLATIONS[safeLang],
                ...json
            };
        }
    } catch {
        // Fichier fr.json / en.json optionnel : on conserve les traductions embarquées.
    }
    return loadedDictionaries[safeLang];
}

export function applyDomTranslations(root, lang) {
    if (!root) {
        return;
    }
    const safeLang = normalizeLang(lang);
    const dict = loadedDictionaries[safeLang];
    if (typeof root.title === "string") {
        root.title = getTranslation("pageTitle", safeLang);
    }
    const elements = root.querySelectorAll("[data-i18n]");
    for (const el of elements) {
        const key = el.getAttribute("data-i18n");
        if (key && Object.hasOwn(dict, key)) {
            el.textContent = dict[key];
        }
    }
    const ariaElements = root.querySelectorAll("[data-i18n-aria]");
    for (const el of ariaElements) {
        const key = el.getAttribute("data-i18n-aria");
        if (key && Object.hasOwn(dict, key)) {
            el.setAttribute("aria-label", dict[key]);
        }
    }
}
