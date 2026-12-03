export const DEFAULT_TRANSLATIONS = {
    fr: {
        pageTitle: "Musée des Réussites de l'Humanité (2006–2046)",
        skipToMuseum: "Aller directement à la salle du musée",
        siteTitle: "Musée des Réussites de l'Humanité",
        siteSubtitle: "Voyage temporel & curiosités du futur",
        headerActionsAria: "Outils du musée",
        breadcrumbAria: "Fil d'Ariane",
        hotspotsAria: "Objets et portes de la salle",
        doorsAria: "Portes vers les autres salles",
        mapButton: "Plan du musée",
        mapTitle: "Plan interactif du musée",
        mapSubtitle: "Sélectionnez une salle pour vous y téléporter immédiatement.",
        roomHint: "Cliquez sur un objet numéroté pour lire son cartel ou passez une porte pour changer de salle.",
        humorLabel: "Note du conservateur du futur",
        prevItem: "← Objet précédent",
        nextItem: "Objet suivant →",
        doorsBarLabel: "Portes disponibles :",
        closeCartel: "Fermer le cartel",
        closeMap: "Fermer le plan",
        toggleLangToEn: "Passer l'interface en anglais",
        toggleLangToFr: "Passer l'interface en français",
        currentRoomBadge: "Salle actuelle",
        itemsObserved: "objets observés",
        inspectPrefix: "Observer :",
        enterDoorPrefix: "Entrer dans :",
        footerText: "Nuit de l'Info 2026 — Équipe EtPuisThonpy · Musée des Réussites de l'Humanité",
        loadError: "Impossible de charger les données de la salle."
    },
    en: {
        pageTitle: "Museum of Human Achievements (2006–2046)",
        skipToMuseum: "Skip directly to the museum room",
        siteTitle: "Museum of Human Achievements",
        siteSubtitle: "Time travel & curiosities from the future",
        headerActionsAria: "Museum tools",
        breadcrumbAria: "Breadcrumb",
        hotspotsAria: "Room exhibits and doors",
        doorsAria: "Doors to other rooms",
        mapButton: "Museum map",
        mapTitle: "Interactive museum map",
        mapSubtitle: "Select any room to teleport there right away.",
        roomHint: "Click any numbered exhibit to open its plaque, or step through a door to switch rooms.",
        humorLabel: "Future curator's note",
        prevItem: "← Previous exhibit",
        nextItem: "Next exhibit →",
        doorsBarLabel: "Available doors:",
        closeCartel: "Close plaque",
        closeMap: "Close map",
        toggleLangToEn: "Switch interface to English",
        toggleLangToFr: "Switch interface to French",
        currentRoomBadge: "Current room",
        itemsObserved: "exhibits inspected",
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
        const response = await fetcher(`data/${safeLang}.json`, { cache: "no-cache" });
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
    if (typeof root.title === "string") {
        root.title = getTranslation("pageTitle", lang);
    }
    const elements = root.querySelectorAll("[data-i18n]");
    for (const el of elements) {
        const key = el.getAttribute("data-i18n");
        if (key) {
            el.textContent = getTranslation(key, lang);
        }
    }
    const ariaElements = root.querySelectorAll("[data-i18n-aria]");
    for (const el of ariaElements) {
        const key = el.getAttribute("data-i18n-aria");
        if (key) {
            el.setAttribute("aria-label", getTranslation(key, lang));
        }
    }
}
