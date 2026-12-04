// Illustrations des œuvres, dessinées en SVG (aucune image à télécharger : léger et hors ligne).
// Tableaux : viewBox 400 × 300. Objets en vitrine : viewBox 200 × 200, fond transparent.

const paint = (body, bg = "") =>
    `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${bg}${body}</svg>`;
const object = (body) => `<svg viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;
const sky = (id, a, b) =>
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="300" fill="url(#${id})"/>`;

const ART = {
    // ---------- Hall ----------
    // Capsule temporelle (vitrine)
    1: object(`
        <ellipse cx="100" cy="186" rx="52" ry="8" fill="#000" opacity=".25"/>
        <rect x="62" y="40" width="76" height="140" rx="38" fill="#c9a24a"/>
        <rect x="70" y="48" width="60" height="124" rx="30" fill="#e8c873"/>
        <rect x="62" y="98" width="76" height="12" fill="#8a6a22"/>
        <circle cx="100" cy="76" r="16" fill="#1e3a8a"/><circle cx="100" cy="76" r="11" fill="#60a5fa"/>
        <path d="M100 68v8l6 4" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <text x="100" y="140" font-family="Georgia" font-size="13" text-anchor="middle" fill="#5b4210">2006</text>
        <text x="100" y="158" font-family="Georgia" font-size="13" text-anchor="middle" fill="#5b4210">2046</text>`),
    // Traducteur universel de miaulements
    2: paint(`
        <circle cx="300" cy="70" r="34" fill="#fde68a"/>
        <path d="M60 250c0-60 30-100 80-100s80 40 80 100z" fill="#2b2b2b"/>
        <path d="M95 160l-12-40 34 26zM185 160l12-40-34 26z" fill="#2b2b2b"/>
        <circle cx="122" cy="185" r="7" fill="#a3e635"/><circle cx="158" cy="185" r="7" fill="#a3e635"/>
        <path d="M135 205q5 6 10 0" stroke="#f9a8d4" stroke-width="3" fill="none"/>
        <rect x="215" y="120" width="160" height="64" rx="16" fill="#fff"/>
        <path d="M225 178l-22 18 34-10z" fill="#fff"/>
        <text x="295" y="148" font-family="system-ui" font-size="17" text-anchor="middle" fill="#1e293b" font-weight="700">« Miaou »</text>
        <text x="295" y="171" font-family="system-ui" font-size="13" text-anchor="middle" fill="#475569">= « Encore des croquettes »</text>`,
        sky("s2", "#7c3aed", "#f0abfc")),
    // Horloge solaire open-source (pièce maîtresse)
    3: paint(`
        <circle cx="200" cy="150" r="96" fill="#fde047"/>
        <g stroke="#f59e0b" stroke-width="6" stroke-linecap="round">
          <path d="M200 20v26M200 254v26M70 150H44M356 150h-26M108 58l18 18M292 242l-18-18M108 242l18-18M292 58l-18 18"/>
        </g>
        <circle cx="200" cy="150" r="74" fill="#fffbeb" stroke="#b45309" stroke-width="4"/>
        <g font-family="Georgia" font-size="15" fill="#78350f" text-anchor="middle">
          <text x="200" y="96">XII</text><text x="258" y="156">III</text><text x="200" y="214">VI</text><text x="142" y="156">IX</text>
        </g>
        <path d="M200 150l-28-36" stroke="#1f2937" stroke-width="6" stroke-linecap="round"/>
        <path d="M200 150l44 10" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/>
        <circle cx="200" cy="150" r="7" fill="#1f2937"/>
        <text x="200" y="290" font-family="system-ui" font-size="12" text-anchor="middle" fill="#7c2d12">&lt;/&gt; open source · 100 % solaire</text>`,
        sky("s3", "#fb923c", "#fef3c7")),
    // Compas d'accessibilité universelle
    4: paint(`
        <circle cx="200" cy="150" r="110" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/>
        <circle cx="200" cy="150" r="84" fill="none" stroke="#1e3a5f" stroke-width="2"/>
        <path d="M200 50l16 100-16 100-16-100z" fill="#38bdf8"/><path d="M200 50l16 100h-32z" fill="#f43f5e"/>
        <circle cx="200" cy="150" r="10" fill="#fff"/>
        <g fill="#e2e8f0" font-family="system-ui" font-size="18" font-weight="700" text-anchor="middle">
          <text x="200" y="36">♿</text><text x="330" y="156">👂</text><text x="200" y="285">👁</text><text x="70" y="156">✋</text>
        </g>`,
        `<rect width="400" height="300" fill="#e0f2fe"/>`),
    // Grimoire des prompts bienveillants
    5: paint(`
        <path d="M70 70h130v190H90a20 20 0 0 1-20-20z" fill="#7f1d1d"/>
        <path d="M200 70h130v170a20 20 0 0 1-20 20H200z" fill="#991b1b"/>
        <path d="M86 84h108v164H96zM206 84h108v154l-10 10h-98z" fill="#fef3c7"/>
        <g fill="#a16207" font-family="Georgia" font-size="11">
          <text x="100" y="110">« S'il te plaît,</text><text x="100" y="128">explique-moi</text><text x="100" y="146">gentiment… »</text>
          <text x="214" y="110">Réponse :</text><text x="214" y="128">avec plaisir ✨</text>
        </g>
        <g fill="#fde047"><circle cx="150" cy="40" r="4"/><circle cx="250" cy="30" r="3"/><circle cx="320" cy="50" r="5"/><circle cx="60" cy="40" r="3"/></g>
        <path d="M250 190l20-30 20 30-20 22z" fill="#a78bfa"/>`,
        sky("s5", "#1e1b4b", "#4c1d95")),

    // ---------- Embarquement ----------
    // Compagnon de traversée hors-ligne
    6: paint(`
        <rect x="140" y="40" width="120" height="220" rx="22" fill="#0f172a"/>
        <rect x="150" y="60" width="100" height="170" rx="8" fill="#e0f2fe"/>
        <path d="M168 110a45 45 0 0 1 64 0M178 124a30 30 0 0 1 44 0M190 138a12 12 0 0 1 20 0" stroke="#94a3b8" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M170 100l60 50" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
        <text x="200" y="180" font-family="system-ui" font-size="15" font-weight="800" text-anchor="middle" fill="#16a34a">✓ ça marche</text>
        <text x="200" y="200" font-family="system-ui" font-size="11" text-anchor="middle" fill="#334155">même sans réseau</text>`,
        sky("s6", "#0ea5e9", "#bae6fd")),
    // Valise à lévitation douce (vitrine)
    7: object(`
        <ellipse cx="100" cy="188" rx="48" ry="7" fill="#38bdf8" opacity=".5"/>
        <g opacity=".7" stroke="#7dd3fc" stroke-width="3" fill="none"><path d="M62 170q38 10 76 0"/><path d="M70 178q30 8 60 0"/></g>
        <rect x="80" y="30" width="40" height="22" rx="8" fill="none" stroke="#334155" stroke-width="7"/>
        <rect x="52" y="48" width="96" height="110" rx="14" fill="#f97316"/>
        <path d="M76 52v102M100 52v102M124 52v102" stroke="#ea580c" stroke-width="4"/>
        <circle cx="70" cy="80" r="9" fill="#fff" opacity=".9"/><text x="70" y="84" font-size="10" text-anchor="middle">🇫🇷</text>
        <circle cx="128" cy="126" r="9" fill="#fff" opacity=".9"/><text x="128" y="130" font-size="10" text-anchor="middle">🇬🇧</text>`),
    // Shuttle hydro-silencieux (pièce maîtresse)
    8: paint(`
        <path d="M0 300V140Q200 20 400 140V300z" fill="#1e293b"/>
        <path d="M30 300V150Q200 50 370 150V300z" fill="#0b1220"/>
        <g fill="#fde68a" opacity=".85"><circle cx="70" cy="150" r="5"/><circle cx="130" cy="108" r="5"/><circle cx="200" cy="94" r="5"/><circle cx="270" cy="108" r="5"/><circle cx="330" cy="150" r="5"/></g>
        <path d="M60 300l120-110h40l120 110" fill="#334155"/>
        <path d="M170 300l20-110M230 300l-20-110" stroke="#94a3b8" stroke-width="3"/>
        <path d="M120 250q0-50 80-60 80 10 80 60v20H120z" fill="#e2e8f0"/>
        <path d="M140 236q0-30 60-36 60 6 60 36z" fill="#0ea5e9"/>
        <rect x="120" y="262" width="160" height="8" fill="#dc2626"/>
        <circle cx="150" cy="250" r="5" fill="#fef08a"/><circle cx="250" cy="250" r="5" fill="#fef08a"/>
        <text x="200" y="40" font-family="system-ui" font-size="15" font-weight="800" text-anchor="middle" fill="#7dd3fc">CHUT… SHUTTLE 2034</text>`,
        `<rect width="400" height="300" fill="#334155"/>`),
    // Billet algue comestible
    9: paint(`
        <rect x="70" y="90" width="260" height="120" rx="12" fill="#4d7c0f"/>
        <rect x="80" y="100" width="240" height="100" rx="8" fill="#84cc16"/>
        <path d="M250 100v100" stroke="#4d7c0f" stroke-width="3" stroke-dasharray="6 6"/>
        <text x="100" y="132" font-family="system-ui" font-size="16" font-weight="800" fill="#1a2e05">BILLET</text>
        <text x="100" y="154" font-family="system-ui" font-size="12" fill="#1a2e05">Calais → Folkestone</text>
        <text x="100" y="178" font-family="system-ui" font-size="11" fill="#365314">goût : algue-citron 🍋</text>
        <path d="M285 125q-10 25 0 50M275 140q10 10 0 20" stroke="#14532d" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M320 110l14-14 6 22z" fill="#f87171"/>`,
        sky("s9", "#a5f3fc", "#ecfeff")),
    // Hublot panoramique à réalité marine
    10: paint(`
        <circle cx="200" cy="150" r="125" fill="#94a3b8"/>
        <circle cx="200" cy="150" r="108" fill="#0e7490"/>
        <g fill="#cbd5e1">${Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return `<circle cx="${200 + 116 * Math.cos(a)}" cy="${150 + 116 * Math.sin(a)}" r="5"/>`;
        }).join("")}</g>
        <path d="M120 200q20-10 40 0t40 0 40 0 40 0" stroke="#22d3ee" stroke-width="3" fill="none" opacity=".6"/>
        <path d="M150 130q30-20 60 0-30 20-60 0zM210 130l18-12v24z" fill="#fbbf24"/>
        <path d="M230 180q20-12 40 0-20 12-40 0zM270 180l12-8v16z" fill="#f472b6"/>
        <path d="M130 250q10-40 0-60M150 250q14-40 4-70" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round"/>
        <g fill="#e0f2fe" opacity=".7"><circle cx="170" cy="90" r="5"/><circle cx="180" cy="70" r="3"/><circle cx="250" cy="100" r="4"/></g>`,
        `<rect width="400" height="300" fill="#1e293b"/>`),

    // ---------- Sport ----------
    // Chaussettes RS 100 & RunDry
    11: paint(`
        <path d="M120 50h60v120l40 40q16 30-16 42l-60-36q-24-16-24-40z" fill="#fff" stroke="#0f172a" stroke-width="4"/>
        <path d="M120 50h60v22h-60z" fill="#0082c3"/><path d="M120 80h60v8h-60z" fill="#0082c3"/>
        <path d="M200 70h60v120l40 40q16 30-16 42l-60-36q-24-16-24-40z" fill="#0f172a" stroke="#0f172a" stroke-width="4"/>
        <path d="M200 70h60v22h-60z" fill="#38bdf8"/>
        <path d="M250 270q16-6 22-20M182 234q14-2 22-12" stroke="#94a3b8" stroke-width="5" fill="none" stroke-linecap="round"/>
        <text x="330" y="60" font-family="system-ui" font-size="26" font-weight="900" text-anchor="middle" fill="#0082c3">×3</text>`,
        sky("s11", "#e0f2fe", "#f8fafc")),
    // Vélo gravel
    12: paint(`
        <path d="M0 240q100-40 200-10t200-20V300H0z" fill="#a16207" opacity=".45"/>
        <g fill="none" stroke="#0f172a" stroke-width="8">
          <circle cx="110" cy="200" r="58"/><circle cx="290" cy="200" r="58"/>
        </g>
        <g fill="none" stroke="#475569" stroke-width="2"><circle cx="110" cy="200" r="44"/><circle cx="290" cy="200" r="44"/></g>
        <path d="M110 200l60-80h100l20 80M170 120l30 80 70-80M200 200h-90" fill="none" stroke="#ea580c" stroke-width="8" stroke-linejoin="round"/>
        <path d="M160 110h28M262 100l10 20M262 100h22q8 0 8 10t-10 10" fill="none" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/>
        <circle cx="200" cy="200" r="11" fill="#0f172a"/>`,
        sky("s12", "#fcd34d", "#fef9c3")),
    // Vitrine Caméléon : écran qui se transforme (chaussette ↔ vélo)
    13: paint(`
        <defs><linearGradient id="g13" x1="0" x2="1"><stop offset="0" stop-color="#0082c3"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#g13)"/>
        <g opacity=".15" stroke="#fff">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 44} 0v300"/>`).join("")}</g>
        <path d="M70 80h40v80l26 26q10 20-10 28l-40-24q-16-10-16-26z" fill="#fff"/>
        <path d="M170 150h60" stroke="#fde047" stroke-width="6" stroke-linecap="round"/><path d="M220 138l14 12-14 12" fill="none" stroke="#fde047" stroke-width="6" stroke-linecap="round"/>
        <g fill="none" stroke="#fff" stroke-width="6"><circle cx="275" cy="190" r="30"/><circle cx="355" cy="190" r="30"/><path d="M275 190l28-40h46l6 40M303 150l14 40 38-40"/></g>
        <text x="200" y="46" font-family="system-ui" font-size="20" font-weight="900" text-anchor="middle" fill="#fff">CAMÉLÉON</text>
        <text x="200" y="270" font-family="system-ui" font-size="13" font-weight="700" text-anchor="middle" fill="#e0f2fe">▶ touchez pour ouvrir la fiche</text>`),
    // Semelles à énergie cinétique (vitrine)
    14: object(`
        <ellipse cx="100" cy="186" rx="56" ry="8" fill="#000" opacity=".2"/>
        <path d="M60 170q-14-60 6-120 20-30 34 0 10 40 4 120z" fill="#1f2937"/>
        <path d="M66 160q-10-50 6-100 14-20 24 0 8 34 2 100z" fill="#22c55e"/>
        <path d="M112 176q-14-60 6-120 20-30 34 0 10 40 4 120z" fill="#1f2937"/>
        <path d="M118 166q-10-50 6-100 14-20 24 0 8 34 2 100z" fill="#22c55e"/>
        <path d="M86 90l-8 20h10l-6 22 16-28h-10l6-14zM138 96l-8 20h10l-6 22 16-28h-10l6-14z" fill="#fde047"/>`),
    // Ballon solaire indégonflable
    15: paint(`
        <rect y="210" width="400" height="90" fill="#16a34a"/>
        <path d="M0 230h400M0 260h400" stroke="#22c55e" stroke-width="8"/>
        <circle cx="200" cy="140" r="86" fill="#fff" stroke="#0f172a" stroke-width="4"/>
        <path d="M200 100l32 24-12 38h-40l-12-38z" fill="#0f172a"/>
        <path d="M200 56v44M232 124l42-14M220 162l26 38M180 162l-26 38M168 124l-42-14" stroke="#0f172a" stroke-width="4"/>
        <g fill="#1d4ed8" opacity=".85"><rect x="140" y="70" width="22" height="14" rx="2"/><rect x="238" y="70" width="22" height="14" rx="2"/><rect x="130" y="170" width="22" height="14" rx="2"/><rect x="248" y="170" width="22" height="14" rx="2"/></g>
        <circle cx="340" cy="50" r="26" fill="#fde047"/>`,
        sky("s15", "#7dd3fc", "#e0f2fe")),

    // ---------- Automobile ----------
    // Micro-citadine modulable (sur podium)
    16: object(`
        <ellipse cx="100" cy="176" rx="86" ry="9" fill="#000" opacity=".35"/>
        <path d="M22 150q0-30 24-34l20-36q6-10 20-10h40q14 0 22 12l20 34q30 4 30 34v10H22z" fill="#e11d48"/>
        <path d="M74 82h30v34H56zM112 82h18q8 0 14 8l16 26h-48z" fill="#bae6fd"/>
        <rect x="22" y="150" width="156" height="10" fill="#9f1239"/>
        <circle cx="56" cy="162" r="18" fill="#111"/><circle cx="56" cy="162" r="8" fill="#9ca3af"/>
        <circle cx="146" cy="162" r="18" fill="#111"/><circle cx="146" cy="162" r="8" fill="#9ca3af"/>
        <rect x="168" y="128" width="10" height="8" rx="2" fill="#fef08a"/>`),
    // Pneu sans air auto-régénérant
    17: paint(`
        <circle cx="200" cy="150" r="120" fill="#111827"/>
        <circle cx="200" cy="150" r="92" fill="#1f2937"/>
        <g stroke="#f59e0b" stroke-width="7" fill="none">${Array.from({ length: 10 }, (_, i) => {
            const a = (i * Math.PI) / 5;
            const c = (r) => `${200 + r * Math.cos(a)} ${150 + r * Math.sin(a)}`;
            const d = (r) => `${200 + r * Math.cos(a + 0.5)} ${150 + r * Math.sin(a + 0.5)}`;
            return `<path d="M${c(40)}Q${c(70)} ${d(88)}"/>`;
        }).join("")}</g>
        <circle cx="200" cy="150" r="40" fill="#9ca3af"/><circle cx="200" cy="150" r="14" fill="#4b5563"/>
        <g stroke="#374151" stroke-width="10" stroke-dasharray="8 10" fill="none"><circle cx="200" cy="150" r="108"/></g>`,
        `<rect width="400" height="300" fill="#fbbf24"/>`),
    // Prototype biocarburant aux algues (pièce maîtresse)
    18: paint(`
        <rect y="220" width="400" height="80" fill="#0f172a"/>
        <path d="M0 236h400" stroke="#fde047" stroke-width="4" stroke-dasharray="30 20"/>
        <path d="M60 200q10-50 70-60l40-30q16-10 40-10h40q40 0 70 40 50 6 60 60z" fill="#059669"/>
        <path d="M180 110q14-8 30-8h30q24 0 44 26h-104z" fill="#a7f3d0"/>
        <circle cx="120" cy="206" r="26" fill="#111"/><circle cx="120" cy="206" r="11" fill="#6ee7b7"/>
        <circle cx="300" cy="206" r="26" fill="#111"/><circle cx="300" cy="206" r="11" fill="#6ee7b7"/>
        <path d="M40 170q-20-30 0-60M30 150q-14-14-2-30" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round"/>
        <g fill="#86efac" opacity=".8"><circle cx="30" cy="190" r="6"/><circle cx="18" cy="176" r="4"/><circle cx="12" cy="196" r="3"/></g>
        <text x="236" y="170" font-family="system-ui" font-size="16" font-weight="900" text-anchor="middle" fill="#ecfdf5">ALGA-1</text>`,
        sky("s18", "#164e63", "#0e7490")),
    // Tableau de bord zéro-écran
    19: paint(`
        <path d="M20 300V190q180-70 360 0v110z" fill="#1c1917"/>
        <circle cx="200" cy="240" r="62" fill="none" stroke="#a8a29e" stroke-width="14"/>
        <path d="M150 260h100" stroke="#a8a29e" stroke-width="10"/>
        <path d="M60 190q140-50 280 0" stroke="#f59e0b" stroke-width="3" fill="none" opacity=".8"/>
        <g fill="#fef3c7" font-family="system-ui" font-size="15" font-weight="700" text-anchor="middle">
          <text x="200" y="130">90 km/h</text>
        </g>
        <text x="200" y="152" font-family="system-ui" font-size="11" text-anchor="middle" fill="#fde68a">projeté sur le pare-brise · aucun écran</text>
        <path d="M60 30h280l-30 70H90z" fill="#bae6fd" opacity=".25"/>`,
        sky("s19", "#0c4a6e", "#1e293b")),
    // Coin Red Bull : châssis ultra-léger < 300 Mo
    20: paint(`
        <rect width="400" height="300" fill="#0b1d4a"/>
        <path d="M0 220h400" stroke="#334155" stroke-width="2"/>
        <g stroke="#e2e8f0" stroke-width="3" fill="none">
          <path d="M60 200h280M80 200l40-70h160l40 70M120 130l40 70 40-70 40 70 40-70"/>
        </g>
        <circle cx="100" cy="210" r="22" fill="none" stroke="#e2e8f0" stroke-width="4"/>
        <circle cx="300" cy="210" r="22" fill="none" stroke="#e2e8f0" stroke-width="4"/>
        <rect x="120" y="40" width="160" height="50" rx="8" fill="#dc2626"/>
        <text x="200" y="72" font-family="system-ui" font-size="22" font-weight="900" text-anchor="middle" fill="#fde047">&lt; 300 Mo</text>
        <path d="M330 40l-14 30h12l-10 30 26-40h-14l10-20z" fill="#fde047"/>`)
};

export function artworkSvg(id) {
    return (
        ART[id] ??
        paint(`<text x="200" y="160" font-size="60" text-anchor="middle">🖼</text>`, `<rect width="400" height="300" fill="#e5e7eb"/>`)
    );
}
