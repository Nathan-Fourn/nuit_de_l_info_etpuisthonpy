// « Coach » produit : le moteur qui adapte le contenu au visiteur (niveau 4 du défi).
// Tout tourne dans le navigateur, sans serveur ni clé d'API : règles, calculs et recherche
// dans les données du produit. Fonctions pures, testées dans tests/js/decathlon.test.js.

export const PROFILES = {
    debutant: { label: "Je découvre", icon: "🌱" },
    regulier: { label: "Je pratique", icon: "⚡" },
    expert: { label: "Je suis expert", icon: "🔬" }
};

export const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Prix à la française : 1 149,99 € (espace des milliers, virgule). */
export const euro = (n) => `${Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Rend un texte en HTML en expliquant le jargon selon le profil :
 * - débutant : le mot est souligné et son explication est écrite juste après ;
 * - pratiquant : le mot est souligné, l'explication apparaît au survol / focus ;
 * - expert : texte brut, sans interruption.
 */
export function explain(text, glossary = {}, profile = "regulier") {
    let html = esc(text);
    if (profile === "expert") return html;
    // Les termes les plus longs d'abord (« tubeless ready » avant « tubeless »).
    const terms = Object.keys(glossary).sort((a, b) => b.length - a.length);
    if (terms.length === 0) return html;
    const re = new RegExp(`(^|[^\\p{L}\\d])(${terms.map((t) => escRe(esc(t))).join("|")})(?![\\p{L}\\d])`, "giu");
    const seen = new Set();
    return html.replace(re, (all, before, word) => {
        const key = terms.find((t) => esc(t).toLowerCase() === word.toLowerCase());
        const def = glossary[key];
        const first = !seen.has(key);
        seen.add(key);
        const term = `<dfn class="term" tabindex="0" data-term="${esc(key)}" title="${esc(def)}">${word}</dfn>`;
        const inline = profile === "debutant" && first ? ` <span class="term-def">(${esc(def)})</span>` : "";
        return `${before}${term}${inline}`;
    });
}

// ---------- Vélo ----------

/** Taille conseillée selon le tableau officiel. Entre deux tailles : la plus petite (conseil Decathlon). */
export function recommendFrame(heightCm, chart) {
    const h = Number(heightCm);
    if (!Number.isFinite(h) || chart.length === 0) return null;
    const first = chart[0];
    const last = chart[chart.length - 1];
    if (h < first.min) return { size: null, reason: `En dessous de ${first.min} cm, ce cadre sera trop grand.` };
    if (h > last.max) return { size: null, reason: `Au-dessus de ${last.max} cm, ce cadre sera trop petit.` };
    const matches = chart.filter((c) => h >= c.min && h <= c.max);
    if (matches.length > 1) {
        return {
            size: matches[0].size,
            between: matches.map((m) => m.size),
            reason: `Vous êtes pile entre ${matches.map((m) => m.size).join(" et ")} : la plus petite donne une position plus confortable et plus maniable sur les chemins.`
        };
    }
    const m = matches[0];
    return { size: m.size, reason: `${m.size} couvre de ${m.min} à ${m.max} cm.` };
}

// Cassette SRAM 11-44 12 vitesses (échelonnement usuel), roue 700x45 ≈ 2,27 m de circonférence.
export const CASSETTE = [11, 12, 13, 15, 17, 19, 21, 24, 28, 32, 38, 44];
export const WHEEL_M = 2.27;

/** Développement (mètres parcourus par tour de pédale) pour chaque pignon. */
export function gearDevelopments(chainring = 40, cassette = CASSETTE, wheel = WHEEL_M) {
    return cassette.map((cog) => ({ cog, ratio: chainring / cog, meters: Math.round((chainring / cog) * wheel * 100) / 100 }));
}

export const TERRAINS = {
    route: { label: "Route", delta: 0.4, tip: "Pression haute : ça roule plus vite sur le bitume." },
    sec: { label: "Chemin sec", delta: 0, tip: "Pression moyenne : bon compromis entre rendement et confort." },
    boue: { label: "Boue / mouillé", delta: -0.4, tip: "Pression basse : plus d'accroche sur terrain gras." },
    voyage: { label: "Voyage chargé", delta: 0.3, tip: "Un peu plus de pression pour porter les sacoches sans pincer la chambre." }
};

/**
 * Pression conseillée dans la plage officielle (2,5 à 3,5 bar en chambre à air),
 * selon le poids total et le terrain. Signale un dépassement de la charge maximale.
 */
export function tyrePressure({ riderKg, loadKg = 0, terrain = "sec" }, range = { min: 2.5, max: 3.5 }, maxLoadKg = 110) {
    const total = Number(riderKg) + Number(loadKg);
    if (!Number.isFinite(total) || total <= 0) return null;
    const t = TERRAINS[terrain] ?? TERRAINS.sec;
    // 55 kg → bas de plage, 105 kg → haut de plage, puis correction selon le terrain.
    const base = range.min + ((total - 55) / 50) * (range.max - range.min);
    const bar = Math.min(range.max, Math.max(range.min, base + t.delta));
    return {
        bar: Math.round(bar * 10) / 10,
        psi: Math.round(bar * 14.5),
        tip: t.tip,
        overload: total > maxLoadKg ? `Attention : ${total} kg dépasse la charge maximale de ${maxLoadKg} kg (cycliste + chargement).` : null
    };
}

// ---------- Chaussettes ----------

/** Pointure → taille de chaussette (35/38, 39/42, 43/46). */
export function socksSize(shoeSize, sizes = ["35/38", "39/42", "43/46"]) {
    const n = Number(shoeSize);
    if (!Number.isFinite(n)) return null;
    return sizes.find((s) => {
        const [a, b] = s.split("/").map(Number);
        return n >= a && n <= b + 0.5;
    }) ?? null;
}

/** Prix par paire (les chaussettes sont vendues par lot de 3). */
export const pricePerPair = (price, pairs = 3) => Math.round((price / pairs) * 100) / 100;

// ---------- Détection automatique du profil ----------

/**
 * Observe ce que fait le visiteur et propose un profil plus adapté.
 * Signaux : explications de jargon ouvertes (→ débutant), outils techniques utilisés (→ expert).
 */
export function createProfileSensor() {
    const score = { debutant: 0, expert: 0 };
    return {
        record(signal) {
            if (signal === "term") score.debutant += 1;
            if (signal === "tech") score.expert += 1;
        },
        suggestion(current) {
            if (current !== "debutant" && score.debutant >= 3 && score.debutant > score.expert) {
                return { profile: "debutant", why: "Vous avez ouvert plusieurs explications de vocabulaire." };
            }
            if (current !== "expert" && score.expert >= 3 && score.expert > score.debutant) {
                return { profile: "expert", why: "Vous utilisez les outils techniques : passons aux détails." };
            }
            return null;
        },
        reset() {
            score.debutant = 0;
            score.expert = 0;
        }
    };
}

// ---------- Questions au produit ----------

const words = (s) =>
    s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .match(/[a-z0-9]{3,}/g) ?? [];

/**
 * Répond à une question en langage naturel à partir des données du produit.
 * Reconnaît les questions fréquentes (taille, pression, poids, garantie…) et calcule la réponse ;
 * sinon cherche le passage le plus proche dans la fiche et cite sa source.
 */
export function answer(question, product) {
    const q = question.toLowerCase();
    const num = Number((q.match(/(\d+(?:[.,]\d+)?)/) ?? [])[1]?.replace(",", "."));
    const isBike = product.template === "technique";

    if (/taille|mesure|grand|cm\b|m\d|pointure|chausse/.test(q)) {
        if (isBike) {
            const m = q.match(/(\d)\s*m\s*(\d{2})/); // « 1m78 »
            const cm = m ? Number(m[1]) * 100 + Number(m[2]) : num && num < 3 ? num * 100 : num; // ou « 1.78 », « 178 »
            const r = cm ? recommendFrame(cm, product.sizeChart) : null;
            if (r) return { text: r.size ? `Taille ${r.size}. ${r.reason}` : r.reason, source: "Choisir la taille de mon vélo" };
            return { text: `Tableau officiel : ${product.sizeChart.map((c) => `${c.size} ${c.min}-${c.max} cm`).join(", ")}.`, source: "Choisir la taille de mon vélo" };
        }
        const s = num ? socksSize(num) : null;
        if (s) return { text: `Pour une pointure ${num}, prends la taille ${s}.`, source: "Tailles disponibles" };
        return { text: "Trois tailles : 35/38, 39/42 et 43/46. Donne ta pointure et je te dis laquelle.", source: "Tailles disponibles" };
    }
    if (isBike && /pression|gonfl|bar|psi/.test(q)) {
        const p = tyrePressure({ riderKg: num || 75 });
        return { text: `Entre 2,5 et 3,5 bar en chambre à air. Pour ${num || 75} kg sur chemin sec : environ ${p.bar} bar.`, source: "Pneus Hutchinson Touareg" };
    }
    if (/poids|lourd|leger|léger|kg/.test(q)) {
        if (isBike) return { text: `Environ 10,88 kg en taille M (de 10,50 kg en XS à 10,98 kg en XL). Charge maximale : 110 kg cycliste compris.`, source: "Poids du vélo" };
        return { text: `Le lot pèse ${product.weight}.`, source: "Fiche produit" };
    }
    if (/garanti/.test(q)) {
        return { text: product.guarantee.details || `Garantie ${product.guarantee.years} an(s).`, source: "Garantie" };
    }
    if (/lav|entretien|nettoy|machine/.test(q)) {
        return { text: product.maintenance, source: "Conseils d'entretien" };
    }
    if (/prix|cher|coute|coûte|euro|€/.test(q)) {
        // Seulement ce qu'on peut acheter : un lot épuisé ne compte pas dans « dès … ».
        const sold = product.models.flatMap((m) => m.sizes.filter((s) => s.available).map((s) => s.price));
        const prices = sold.length ? sold : product.models.flatMap((m) => m.sizes.map((s) => s.price));
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        if (isBike) return { text: min === max ? `${euro(min)}, le même prix dans toutes les tailles.` : `De ${euro(min)} à ${euro(max)} selon la taille.`, source: "Prix" };
        return {
            text: `${min === max ? euro(min) : `De ${euro(min)} à ${euro(max)}`} le lot de 3, soit dès ${euro(pricePerPair(min))} la paire.`,
            source: "Prix"
        };
    }
    if (/sport|tennis|badminton|padel|squash/.test(q) && !isBike) {
        return { text: `Pensées pour : ${product.sports.slice(0, 8).join(", ")}…`, source: "Sports" };
    }
    if (/matiere|matière|compos|coton|alu|carbone/.test(q)) {
        return { text: product.models[0].composition, source: "Composition" };
    }
    if (/boite|boîte|livre avec|fourni/.test(q) && isBike) {
        return { text: `Dans la boîte : ${product.inTheBox.join(", ")}.`, source: "Les petites choses à savoir" };
    }

    // Recherche : le passage qui partage le plus de mots avec la question.
    const qWords = new Set(words(question));
    const passages = [
        ...product.features.map((f) => ({ title: f.title, text: f.text })),
        ...product.benefits.map((b) => ({ title: b.label, text: b.value })),
        { title: "Conçu pour", text: product.designedFor },
        { title: "Tests", text: product.labTests }
    ];
    let best = null;
    for (const p of passages) {
        const w = words(`${p.title} ${p.text}`);
        const hits = w.filter((x) => qWords.has(x)).length;
        if (hits > 0 && (!best || hits > best.hits)) best = { ...p, hits };
    }
    if (best) {
        const sentence = best.text.split(/(?<=[.!?])\s+|\n/).find((s) => words(s).some((x) => qWords.has(x))) ?? best.text;
        return { text: sentence.trim(), source: best.title };
    }
    return { text: "Je ne trouve pas cette information dans la fiche. Essayez « quelle taille pour 1m75 ? » ou « comment le laver ? ».", source: null };
}
