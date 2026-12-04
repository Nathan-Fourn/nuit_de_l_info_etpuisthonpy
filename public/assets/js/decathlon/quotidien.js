// Gabarit « Essentiel quotidien » (chaussettes) : clair, chaleureux, peu de chiffres, on tutoie.
// Mise en avant : le lot, la bonne taille en une question, là où ça frotte, l'impact.
import { esc, explain, pricePerPair, socksSize } from "./coach.js";
import { accessoriesSection, askSection, bindAsk, euro, img, reviewsSection, stars } from "./shared.js";

// Zones du pied, reliées aux bénéfices officiels.
const ZONES = [
    { id: "talon", label: "Talon renforcé", benefit: 0, path: "M132 158q-26 16-26 42q0 42 40 44h8v-86z" },
    { id: "pointe", label: "Pointe renforcée", benefit: 0, path: "M296 172q62 8 64 40t-48 34h-16z" },
    { id: "plante", label: "Bouclettes sous le pied", benefit: 1, path: "M166 222h124v22H166z" },
    { id: "tige", label: "Maintien élastique", benefit: 2, path: "M136 58h58v86h-58z" }
];

function footSvg() {
    return `<svg viewBox="0 0 400 260" class="foot" role="group" aria-label="Zones de la chaussette">
      <path d="M130 30h70v120l100 20q60 8 62 40t-50 38H150q-50 0-50-48 0-30 30-48z" fill="var(--sock)" stroke="var(--ink)" stroke-width="4"/>
      <path d="M130 30h70v22h-70z" fill="var(--accent)" opacity=".85"/>
      ${ZONES.map(
          (z) =>
              `<path class="zone" data-zone="${z.id}" d="${z.path}" tabindex="0" role="button" aria-label="${esc(z.label)}"></path>`
      ).join("")}
    </svg>`;
}

export function renderQuotidien(p, state) {
    const model = p.models[state.model ?? 1] ?? p.models[0];
    const minPrice = Math.min(...p.models.map((m) => m.sizes[0].price));
    const prof = state.profile;
    const g = p.glossary ?? {};
    const size = state.shoe ? socksSize(state.shoe, model.sizes.map((s) => s.size)) : null;

    return `
    <section class="hero" aria-labelledby="pname">
      <div class="hero-media" style="view-transition-name: hero-media">
        ${img(model.images[0], model.label, { w: 900, cls: "hero-img" })}
        <span class="sticker">Lot de 3 paires</span>
      </div>
      <div class="hero-text">
        <p class="kicker">${esc(p.brand)} · Essentiel du quotidien</p>
        <h1 id="pname" style="view-transition-name: pname">${esc(p.shortName)}</h1>
        <p class="pitch">${explain(p.pitch[prof], g, prof)}</p>
        <p class="rating">${stars(p.rating.score)} ${String(p.rating.score).replace(".", ",")} · ${p.rating.count.toLocaleString("fr-FR")} avis</p>
        <p class="price"><span class="big">${euro(pricePerPair(minPrice))}</span> la paire<small>dès ${euro(minPrice)} le lot de 3</small></p>
      </div>
    </section>

    <section class="block" aria-labelledby="lot-title">
      <h2 id="lot-title">1. Choisis ta couleur</h2>
      <div class="swatches" role="radiogroup" aria-label="Couleur du lot">
        ${p.models
            .map(
                (m, i) => `<button type="button" role="radio" class="swatch" data-model="${i}" aria-checked="${m === model}">
              <span class="dot" style="background:${esc(m.hex)}"></span>
              <span>${esc(m.color)}</span><b>${euro(m.sizes[0].price)}</b></button>`
            )
            .join("")}
      </div>

      <h2>2. Ta pointure ?</h2>
      <div class="size-quick">
        <label for="shoe">Je chausse du</label>
        <input id="shoe" type="number" inputmode="numeric" min="30" max="50" value="${esc(state.shoe ?? "")}" placeholder="41">
        <p class="size-out" aria-live="polite">${size ? `👉 Prends le <strong>${size}</strong>` : "Tape ta pointure, on choisit pour toi."}</p>
      </div>
      <ul class="sizes" aria-label="Tailles et disponibilités">
        ${model.sizes
            .map(
                (s) => `<li class="${s.size === size ? "is-match" : ""} ${s.available ? "" : "is-out"}">
              <b>${esc(s.size)}</b><span>${s.available ? "En stock" : "Épuisé"}</span></li>`
            )
            .join("")}
      </ul>
      <button type="button" class="btn-main" data-cart>Ajouter au panier · ${euro(model.sizes[0].price)}</button>
    </section>

    <section class="block" aria-labelledby="zones-title">
      <h2 id="zones-title">Là où ça frotte, c'est renforcé</h2>
      <div class="zones-wrap">
        ${footSvg()}
        <div class="zone-info" aria-live="polite">
          <p class="hint">Touche une zone de la chaussette.</p>
        </div>
      </div>
    </section>

    <section class="block" aria-labelledby="foryou-title">
      <h2 id="foryou-title">${prof === "expert" ? "Points techniques" : "Ce que ça change pour toi"}</h2>
      <ul class="foryou">${p.forYou[prof].map((t) => `<li>${explain(t, g, prof)}</li>`).join("")}</ul>
      ${prof === "expert"
          ? `<dl class="specs">${p.traits.map((t) => `<dt>${esc(t.type)}</dt><dd>${esc(t.value)}</dd>`).join("")}
             <dt>composition</dt><dd>${esc(model.composition)}</dd></dl>
             <p class="fineprint">${esc(p.labTests)}</p>`
          : ""}
    </section>

    <section class="block secondary" aria-labelledby="sports-title">
      <h2 id="sports-title">Pour quels sports ?</h2>
      <ul class="chips static">${p.sports.map((s) => `<li class="chip">${esc(s)}</li>`).join("")}</ul>
      <h3>Ça va avec</h3>
      ${accessoriesSection(p, state.sport ?? "tous")}
    </section>

    <section class="block secondary" aria-labelledby="eco-title">
      <h2 id="eco-title">Impact et seconde vie</h2>
      ${p.climate
          ? `<p><strong>${String(p.climate.total).replace(".", ",")} kg CO₂e</strong> pour le lot, soit ${String(Math.round((p.climate.total / 3) * 100) / 100).replace(".", ",")} kg par paire.</p>
        <div class="eco-bar" role="img" aria-label="Utilisation ${Math.round((p.climate.use / p.climate.total) * 100)} %, transport et fin de vie le reste">
          <span style="flex:${p.climate.use}" class="use">lavages</span>
          <span style="flex:${p.climate.total - p.climate.use - p.climate.transport - p.climate.endOfLife}" class="make">fabrication</span>
          <span style="flex:${p.climate.transport + p.climate.endOfLife}" class="other">transport</span>
        </div>`
          : ""}
      <ul class="tips">
        <li>${esc(p.maintenance)}</li>
        ${p.care.map((c) => `<li>${esc(c)}</li>`).join("")}
        <li>Usées ? Elles finissent en chiffon de ménage ou au point de collecte textile.</li>
      </ul>
    </section>

    ${reviewsSection(p, prof, state.reviewTheme)}
    ${askSection(p)}`;
}

export function bindQuotidien(root, p, state, { update, toast, signal }) {
    root.querySelectorAll("[data-model]").forEach((b) =>
        b.addEventListener("click", () => update({ model: Number(b.dataset.model) }))
    );
    const shoe = root.querySelector("#shoe");
    shoe?.addEventListener("change", () => update({ shoe: shoe.value }, { keepFocus: "#shoe" }));

    const info = root.querySelector(".zone-info");
    root.querySelectorAll(".zone").forEach((z) => {
        const show = () => {
            const zone = ZONES.find((x) => x.id === z.dataset.zone);
            const b = p.benefits[zone.benefit];
            root.querySelectorAll(".zone").forEach((x) => x.classList.toggle("is-on", x === z));
            info.innerHTML = `<h3>${esc(zone.label)}</h3><p>${esc(b.value)}</p><p class="fineprint">${esc(b.label)}</p>`;
            signal("tech");
        };
        z.addEventListener("click", show);
        z.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), show()));
    });

    root.querySelector("[data-cart]")?.addEventListener("click", () => toast("Ajouté au panier (démo) 🧦"));
    bindAsk(root, p, () => signal("ask"));
}
