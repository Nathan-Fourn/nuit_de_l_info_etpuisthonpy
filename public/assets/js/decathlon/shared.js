// Blocs communs aux deux gabarits : photos, avis, accessoires, question au produit.
import { answer, esc } from "./coach.js";
import { rankReviews, summarize, THEMES } from "./reviews.js";

export const euro = (n) => `${Number(n).toFixed(2).replace(".", ",")} €`;
export const stars = (score) => {
    const full = Math.round(score);
    return `<span class="stars" aria-hidden="true">${"★".repeat(full)}${"☆".repeat(5 - full)}</span>`;
};

/** Photo officielle Decathlon (le CDN accepte des tailles via ?format=auto&f=…). */
export const photo = (url, w = 800) => `${url}?format=auto&f=${w}x${w}`;

/** Image avec repli : si le réseau manque (tunnel !), on affiche un dessin à la place. */
export function img(url, alt, { w = 800, cls = "" } = {}) {
    return `<img class="${cls}" src="${esc(photo(url, w))}" alt="${esc(alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback>`;
}

export function bindImageFallbacks(root, fallbackSvg) {
    root.querySelectorAll("img[data-fallback]").forEach((im) => {
        im.addEventListener(
            "error",
            () => {
                const span = document.createElement("span");
                span.className = `${im.className} img-fallback`;
                span.setAttribute("role", "img");
                span.setAttribute("aria-label", im.alt);
                span.innerHTML = fallbackSvg;
                im.replaceWith(span);
            },
            { once: true }
        );
    });
}

// ---------- Avis ----------

export function reviewsSection(product, profile, theme = "all") {
    const list = rankReviews(product.reviews, profile, { theme });
    const summary = summarize(product.reviews);
    const themes = summary.map((s) => s.key);
    return `
    <section class="block reviews" aria-labelledby="rv-title" data-section="reviews">
      <h2 id="rv-title">Avis clients</h2>
      <p class="rv-score">${stars(product.rating.score)} <strong>${String(product.rating.score).replace(".", ",")} / 5</strong>
        sur ${product.rating.count.toLocaleString("fr-FR")} avis Decathlon</p>
      <ul class="rv-summary" aria-label="Ce qui revient dans les avis">
        ${summary
            .slice(0, 5)
            .map((s) => `<li><span>${esc(s.label)}</span> <b class="pos">+${s.pos}</b>${s.neg ? ` <b class="neg">−${s.neg}</b>` : ""}</li>`)
            .join("")}
      </ul>
      <div class="chips" role="group" aria-label="Filtrer les avis par thème">
        <button type="button" class="chip" data-review-theme="all" aria-pressed="${theme === "all"}">Les plus utiles pour vous</button>
        ${themes.map((t) => `<button type="button" class="chip" data-review-theme="${t}" aria-pressed="${theme === t}">${esc(THEMES[t].label)}</button>`).join("")}
      </div>
      <ul class="rv-list">
        ${list
            .map(
                (r) => `<li class="rv ${r.rating <= 3 ? "rv--critical" : ""}">
            <p class="rv-head"><strong>${esc(r.author)}</strong> ${stars(r.rating)} <span class="sr-only">${r.rating} sur 5</span></p>
            <p>${esc(r.text)}</p>
            <p class="rv-tags">${r.themes.map((t) => `<span>${esc(THEMES[t].label)}</span>`).join("")}</p>
          </li>`
            )
            .join("")}
      </ul>
      <p class="fineprint">Tri selon votre profil ; un avis critique reste toujours visible. Avis d'exemple rédigés pour la démo (les données officielles ne donnent que la note moyenne).</p>
    </section>`;
}

// ---------- Question au produit ----------

export function askSection(product) {
    const examples = product.template === "technique"
        ? ["Quelle taille pour 1m78 ?", "Quelle pression pour 80 kg ?", "Qu'y a-t-il dans la boîte ?", "C'est quoi la garantie ?"]
        : ["Quelle taille pour une pointure 41 ?", "Comment les laver ?", "Combien coûte une paire ?", "C'est pour quels sports ?"];
    return `
    <section class="block ask" aria-labelledby="ask-title" data-section="ask">
      <h2 id="ask-title">Posez votre question au produit</h2>
      <form class="ask-form" autocomplete="off">
        <label for="ask-input" class="sr-only">Votre question</label>
        <input id="ask-input" type="text" placeholder="${esc(examples[0])}" maxlength="140">
        <button type="submit" class="btn-main">Demander</button>
      </form>
      <div class="chips" aria-label="Exemples de questions">
        ${examples.map((e) => `<button type="button" class="chip" data-ask="${esc(e)}">${esc(e)}</button>`).join("")}
      </div>
      <div class="ask-answer" role="status" aria-live="polite"></div>
    </section>`;
}

export function bindAsk(root, product, onAsk) {
    const form = root.querySelector(".ask-form");
    if (!form) return;
    const input = form.querySelector("input");
    const out = root.querySelector(".ask-answer");
    const run = (q) => {
        if (!q.trim()) return;
        const a = answer(q, product);
        out.innerHTML = `<p><strong>${esc(q)}</strong></p><p>${esc(a.text)}</p>${a.source ? `<p class="fineprint">Source : fiche officielle · ${esc(a.source)}</p>` : ""}`;
        onAsk?.();
    };
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        run(input.value);
    });
    root.querySelectorAll("[data-ask]").forEach((b) =>
        b.addEventListener("click", () => {
            input.value = b.dataset.ask;
            run(b.dataset.ask);
        })
    );
}

// ---------- Accessoires ----------

export function accessoriesSection(product, context = "tous") {
    const list = product.accessories.filter((a) => context === "tous" || a.for.includes(context) || a.for.includes("tous"));
    return `
      <ul class="acc-list">
        ${list.map((a) => `<li><strong>${esc(a.name)}</strong><span>${esc(a.why)}</span></li>`).join("")}
      </ul>`;
}
