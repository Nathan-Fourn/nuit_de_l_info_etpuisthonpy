// Page « Vitrine Caméléon » : une seule page, deux gabarits qui se métamorphosent.
// L'état (produit, profil, réglages) est gardé dans l'adresse et le stockage local.
import { DATA } from "../config.js";
import { artworkSvg } from "../musee/artworks.js";
import { createProfileSensor, esc, PROFILES } from "./coach.js";
import { bindQuotidien, renderQuotidien } from "./quotidien.js";
import { bindImageFallbacks } from "./shared.js";
import { bindTechnique, renderTechnique } from "./technique.js";

const TEMPLATES = {
    quotidien: { render: renderQuotidien, bind: bindQuotidien, art: 11 },
    technique: { render: renderTechnique, bind: bindTechnique, art: 12 }
};

const $ = (s) => document.querySelector(s);
// Stockage local facultatif : navigation privée ou stockage bloqué → on continue sans.
const store = {
    read() {
        try {
            return JSON.parse(globalThis.localStorage?.getItem("cameleon") ?? "{}") ?? {};
        } catch {
            return {};
        }
    },
    write(value) {
        try {
            globalThis.localStorage?.setItem("cameleon", JSON.stringify(value));
        } catch {
            /* rien à faire */
        }
    }
};
const saved = store.read();
const params = new URLSearchParams(location.search);

const state = {
    product: params.get("produit") ?? saved.product ?? "chaussettes",
    profile: params.get("profil") ?? saved.profile ?? "regulier",
    a11y: { clean: false, contrast: false, readable: false, scale: 1, ...saved.a11y }
};
const perProduct = {}; // réglages propres à chaque produit (taille, terrain, couleur…)
const sensor = createProfileSensor();
let products = [];

function persist() {
    store.write({ product: state.product, profile: state.profile, a11y: state.a11y });
    const url = new URL(location.href);
    url.searchParams.set("produit", state.product);
    url.searchParams.set("profil", state.profile);
    history.replaceState({}, "", url);
}

function announce(msg) {
    $("#live").textContent = msg;
}

function toast(msg, action) {
    const box = $("#coach");
    box.innerHTML = `<p>${esc(msg)}</p>`;
    if (action) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-main";
        b.textContent = action.label;
        b.addEventListener("click", () => {
            box.hidden = true;
            action.run();
        });
        const no = document.createElement("button");
        no.type = "button";
        no.className = "btn-ghost";
        no.textContent = "Non merci";
        no.addEventListener("click", () => (box.hidden = true));
        box.append(b, no);
    }
    box.hidden = false;
    clearTimeout(toast.t);
    if (!action) toast.t = setTimeout(() => (box.hidden = true), 3500);
}

/** Signal d'usage → peut-être proposer un autre profil (sans jamais le changer tout seul). */
function signal(kind) {
    sensor.record(kind);
    const s = sensor.suggestion(state.profile);
    if (s) {
        sensor.reset();
        toast(`${s.why} Passer en « ${PROFILES[s.profile].label} » ?`, {
            label: `Oui, ${PROFILES[s.profile].label.toLowerCase()}`,
            run: () => setProfile(s.profile)
        });
    }
}

// ---------- Rendu ----------

function current() {
    return products.find((p) => p.slug === state.product) ?? products[0];
}

function render({ keepFocus } = {}) {
    const p = current();
    const tpl = TEMPLATES[p.template];
    const local = (perProduct[p.slug] ??= {});
    const view = { ...local, profile: state.profile };

    document.body.dataset.template = p.template;
    document.body.dataset.profile = state.profile;
    document.title = `${p.shortName} · Vitrine Caméléon · Musée 2046`;

    const root = $("#product");
    root.innerHTML = tpl.render(p, view);
    bindImageFallbacks(root, artworkSvg(tpl.art));
    tpl.bind(root, p, view, {
        update(patch, opts) {
            Object.assign(local, patch);
            render(opts);
        },
        toast,
        signal
    });

    // Avis : filtre par thème
    root.querySelectorAll("[data-review-theme]").forEach((b) =>
        b.addEventListener("click", () => {
            local.reviewTheme = b.dataset.reviewTheme;
            render({ keepFocus: `[data-review-theme="${b.dataset.reviewTheme}"]` });
        })
    );
    // Jargon : ouvrir une explication est un signal « débutant »
    root.querySelectorAll(".term").forEach((t) => {
        const open = () => {
            t.classList.add("is-open");
            signal("term");
        };
        t.addEventListener("mouseenter", open, { once: true });
        t.addEventListener("focus", open, { once: true });
    });

    // Boutons d'en-tête
    document.querySelectorAll("button[data-product]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.product === p.slug)));
    document.querySelectorAll("button[data-profile]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.profile === state.profile)));

    if (keepFocus) root.querySelector(keepFocus)?.focus({ preventScroll: true });
    persist();
}

/** Changement avec métamorphose animée quand le navigateur le permet. */
function morph(change) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !reduce) {
        const t = document.startViewTransition(change);
        t.ready.catch(() => {}); // transition sautée (clics rapides) : le contenu change quand même
    } else change();
}

function setProduct(slug) {
    if (slug === state.product) return;
    sensor.reset();
    morph(() => {
        state.product = slug;
        render();
    });
    const p = current();
    announce(`${p.shortName} : la fiche passe en mode ${p.template === "technique" ? "cockpit technique" : "essentiel du quotidien"}.`);
}

function setProfile(profile) {
    morph(() => {
        state.profile = profile;
        render();
    });
    announce(`Profil « ${PROFILES[profile].label} » : la fiche s'adapte.`);
}

// ---------- Accessibilité (niveau 3) ----------

function applyA11y() {
    const a = state.a11y;
    document.body.classList.toggle("a11y-clean", a.clean);
    document.body.classList.toggle("a11y-contrast", a.contrast);
    document.body.classList.toggle("a11y-readable", a.readable);
    document.documentElement.style.setProperty("--scale", a.scale);
    for (const k of ["clean", "contrast", "readable"]) $(`[data-a11y="${k}"]`)?.setAttribute("aria-pressed", String(a[k]));
    persist();
}

function speak() {
    const btn = $("[data-a11y='speak']");
    if (!("speechSynthesis" in window)) return toast("La synthèse vocale n'est pas disponible sur ce navigateur.");
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
        btn.setAttribute("aria-pressed", "false");
        return;
    }
    const p = current();
    const text = [p.shortName, p.pitch[state.profile], ...p.forYou[state.profile]].join(". ");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR";
    u.rate = state.a11y.clean ? 0.9 : 1;
    u.onend = () => btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-pressed", "true");
    speechSynthesis.speak(u);
}

function bindHeader() {
    document.querySelectorAll("button[data-product]").forEach((b) => b.addEventListener("click", () => setProduct(b.dataset.product)));
    document.querySelectorAll("button[data-profile]").forEach((b) => b.addEventListener("click", () => setProfile(b.dataset.profile)));
    document.querySelectorAll("[data-a11y]").forEach((b) =>
        b.addEventListener("click", () => {
            const k = b.dataset.a11y;
            if (k === "speak") return speak();
            if (k === "bigger") state.a11y.scale = Math.min(1.5, +(state.a11y.scale + 0.1).toFixed(1));
            else if (k === "smaller") state.a11y.scale = Math.max(0.9, +(state.a11y.scale - 0.1).toFixed(1));
            else state.a11y[k] = !state.a11y[k];
            applyA11y();
        })
    );
    // Flèches gauche/droite dans les groupes de boutons radio (comme des onglets)
    document.querySelectorAll("[role=radiogroup].keys").forEach((group) =>
        group.addEventListener("keydown", (e) => {
            if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
            const items = [...group.querySelectorAll("[role=radio]")];
            const i = items.indexOf(document.activeElement);
            const next = items[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length];
            next.focus();
            next.click();
        })
    );
}

async function start() {
    bindHeader();
    applyA11y();
    try {
        products = await (await fetch(DATA.products)).json();
        render();
    } catch {
        $("#product").innerHTML = `<p class="block">Impossible de charger la fiche produit.</p>`;
    }
}

start();
