// Tri intelligent des avis : chaque avis est classé par thèmes (mots-clés),
// puis trié selon ce qui compte pour le profil du visiteur. Le résumé compte points forts et faibles.

export const THEMES = {
    confort: { label: "Confort", words: ["confort", "ampoule", "doux", "douce", "filtre", "vibration", "glisse"] },
    simplicite: { label: "Facile à prendre en main", words: ["simple", "facile", "début", "debut", "premier", "peur", "taille"] },
    durabilite: { label: "Durabilité", words: ["lavage", "tient", "tiennent", "troué", "solide", "usé", "mois", "crevaison"] },
    prix: { label: "Prix", words: ["prix", "cher", "€", "euros", "rapport"] },
    performance: { label: "Performance", words: ["transmission", "apex", "1x12", "hydraulique", "tubeless", "développement", "rendement", "automatiques"] },
    terrain: { label: "Sur le terrain", words: ["chemin", "piste", "bikepacking", "match", "tennis", "badminton", "padel", "squash", "sortie", "jours"] },
    service: { label: "Service", words: ["livraison", "atelier", "réglage", "reglage"] }
};

const PRIORITIES = {
    debutant: ["simplicite", "confort", "prix"],
    regulier: ["durabilite", "terrain", "confort"],
    expert: ["performance", "terrain", "durabilite"]
};

export function classify(review) {
    const text = review.text.toLowerCase();
    return Object.entries(THEMES)
        .filter(([, theme]) => theme.words.some((w) => text.includes(w)))
        .map(([key]) => key);
}

/**
 * Trie les avis pour un profil : les thèmes prioritaires d'abord, puis la note.
 * Garantit qu'un avis critique (≤ 3/5) reste dans les premiers : pas de tri qui cache les défauts.
 */
export function rankReviews(reviews, profile = "regulier", { theme = "all", limit = 4 } = {}) {
    const prio = PRIORITIES[profile] ?? PRIORITIES.regulier;
    const scored = reviews
        .map((r) => ({ ...r, themes: classify(r) }))
        .filter((r) => theme === "all" || r.themes.includes(theme))
        .map((r) => ({
            ...r,
            score: r.themes.reduce((s, t) => s + (prio.includes(t) ? 3 - prio.indexOf(t) : 0), 0) + r.rating * 0.1
        }))
        .sort((a, b) => b.score - a.score);
    const top = scored.slice(0, limit);
    const critical = scored.find((r) => r.rating <= 3);
    if (critical && !top.includes(critical) && top.length === limit) top[limit - 1] = critical;
    return top;
}

/** Résumé : pour chaque thème, combien d'avis positifs (≥ 4) et négatifs (≤ 3). */
export function summarize(reviews) {
    const out = {};
    for (const r of reviews) {
        for (const t of classify(r)) {
            out[t] ??= { label: THEMES[t].label, pos: 0, neg: 0 };
            if (r.rating >= 4) out[t].pos += 1;
            else out[t].neg += 1;
        }
    }
    return Object.entries(out)
        .map(([key, v]) => ({ key, ...v }))
        .sort((a, b) => b.pos + b.neg - (a.pos + a.neg));
}
