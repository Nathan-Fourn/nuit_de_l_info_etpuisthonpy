// Gabarit « Cockpit technique » (vélo gravel) : sombre, dense, chiffré, on vouvoie.
// Mise en avant : la taille et la géométrie, la transmission, la mise en situation terrain, l'atelier.
import { esc, explain, gearDevelopments, recommendFrame, TERRAINS, tyrePressure } from "./coach.js";
import { accessoriesSection, askSection, bindAsk, euro, img, photo, reviewsSection, stars } from "./shared.js";

const SIZES = ["XS", "S", "M", "L", "XL"];

/** Vélo vu de profil : potence, manivelle et tige de selle changent avec la taille choisie. */
function geometrySvg(p, size) {
    const v = (k) => p.perSize[k]?.[size];
    const stem = v("longueur de potence (mm)") ?? 80;
    const crank = v("longueur de manivelle (mm)") ?? 172.5;
    const post = v("hauteur de tige de selle (mm)") ?? 350;
    const bar = v("largeur du cintre (mm)") ?? 440;
    const sizeK = SIZES.indexOf(size); // le cadre grandit un peu avec la taille
    const st = { x: 228 - sizeK * 3, y: 122 - sizeK * 8 }; // haut du tube de selle
    const ht = { x: 348 + sizeK * 4, y: 118 - sizeK * 6 }; // haut du tube de direction
    const bb = { x: 240, y: 236 };
    const stemPx = stem * 0.5;
    const postPx = post * 0.16;
    const crankPx = crank * 0.22;
    const saddle = { x: st.x - postPx * 0.34, y: st.y - postPx };
    const barEnd = { x: ht.x + stemPx, y: ht.y - 4 };
    return `<svg viewBox="0 0 520 330" class="geo" role="img" aria-label="Géométrie taille ${size} : potence ${stem} mm, manivelle ${crank} mm, tige de selle ${post} mm, cintre ${bar} mm">
      <g class="geo-grid">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 45} 0v330M0 ${i * 30}h520"/>`).join("")}</g>
      <circle cx="120" cy="236" r="78" class="geo-wheel"/><circle cx="400" cy="236" r="78" class="geo-wheel"/>
      <path class="geo-frame" d="M120 236L${bb.x} ${bb.y}L${st.x} ${st.y}L${ht.x} ${ht.y}L${ht.x + 14} ${ht.y + 40}L400 236M${bb.x} ${bb.y}L${ht.x + 10} ${ht.y + 28}M120 236L${st.x + 4} ${st.y + 14}"/>
      <path class="geo-hl" d="M${st.x} ${st.y}L${saddle.x} ${saddle.y}"/>
      <path class="geo-part" d="M${saddle.x - 26} ${saddle.y - 6}h48"/>
      <path class="geo-hl" d="M${ht.x} ${ht.y}L${barEnd.x} ${barEnd.y}"/>
      <path class="geo-part" d="M${barEnd.x} ${barEnd.y}q24 4 20 30t-18 22"/>
      <path class="geo-hl" d="M${bb.x} ${bb.y}l${crankPx * 0.6} ${crankPx * 0.8}"/>
      <circle cx="${bb.x}" cy="${bb.y}" r="9" class="geo-part"/>
      <g class="geo-label">
        <text x="${saddle.x - 40}" y="${saddle.y - 18}">tige ${post} mm</text>
        <text x="${barEnd.x - 30}" y="${barEnd.y - 18}">potence ${stem} mm</text>
        <text x="${bb.x + 30}" y="${bb.y + 52}">manivelle ${crank} mm</text>
        <text x="16" y="318">cintre ${bar} mm · ${String(v("poids (kg)") ?? "").replace(".", ",")} kg</text>
      </g>
    </svg>`;
}

function gearChart(prof) {
    const gears = gearDevelopments();
    const max = gears[0].meters;
    return `<ol class="gears" aria-label="Développement des 12 vitesses">
      ${gears
          .map(
              (g, i) => `<li style="--w:${(g.meters / max) * 100}%">
            <span class="g-cog">${prof === "debutant" ? i + 1 : `40×${g.cog}`}</span>
            <span class="g-bar"></span>
            <span class="g-val">${String(g.meters).replace(".", ",")} m</span></li>`
          )
          .join("")}
    </ol>
    <p class="fineprint">${prof === "debutant" ? "En haut pour filer sur le plat, en bas pour grimper sans forcer." : "Mètres parcourus par tour de pédale."}</p>`;
}

// Composants montrés à tous ; l'expert voit en plus la gamme, le pilotage, les roues et la position.
/** « CADRE ALUMINIUM » → « Cadre aluminium » */
const sentence = (t) => t.charAt(0) + t.slice(1).toLowerCase();

const MAIN_PARTS = /CADRE|FOURCHE|TRANSMISSION|FREINAGE|PNEUS/;

export function renderTechnique(p, state) {
    const prof = state.profile;
    const g = p.glossary ?? {};
    const model = p.models[0];
    const rec = state.height ? recommendFrame(state.height, p.sizeChart) : null;
    const size = state.size ?? rec?.size ?? "M";
    const terrain = state.terrain ?? "sec";
    const pressure = tyrePressure({ riderKg: state.rider ?? 75, loadKg: state.load ?? 0, terrain }, p.tyrePressure, p.maxLoadKg);
    const photoIdx = state.photo ?? 0;
    const tu = prof === "debutant";

    return `
    <section class="hero" aria-labelledby="pname">
      <div class="hero-media" style="view-transition-name: hero-media">
        ${img(model.images[photoIdx], model.label, { w: 1000, cls: "hero-img" })}
        <div class="thumbs" role="group" aria-label="Photos du vélo">
          ${model.images
              .slice(0, 8)
              .map(
                  (u, i) => `<button type="button" data-photo="${i}" aria-label="Photo ${i + 1}" aria-pressed="${i === photoIdx}">
                <img src="${esc(photo(u, 120))}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`
              )
              .join("")}
        </div>
      </div>
      <div class="hero-text">
        <p class="kicker">${esc(p.brand)} · Gravel</p>
        <h1 id="pname" style="view-transition-name: pname">${esc(p.shortName)}</h1>
        <p class="pitch">${explain(p.pitch[prof], g, prof)}</p>
        <p class="rating">${stars(p.rating.score)} ${String(p.rating.score).replace(".", ",")} · ${p.rating.count} avis</p>
        <dl class="kpis">
          <div><dt>Vitesses</dt><dd>1×12</dd></div>
          <div><dt>Pneus</dt><dd>45 mm</dd></div>
          <div><dt>Poids (M)</dt><dd>10,88 kg</dd></div>
          <div><dt>Freins</dt><dd>disques hydr.</dd></div>
        </dl>
        <p class="price"><span class="big">${euro(model.sizes[0].price)}</span></p>
      </div>
    </section>

    <section class="block" aria-labelledby="size-title">
      <h2 id="size-title">Taille</h2>
      <div class="geo-wrap">
        <div>
          <label for="height">Votre taille</label>
          <div class="range-row">
            <input id="height" type="range" min="150" max="200" value="${esc(state.height ?? 176)}" aria-describedby="height-out">
            <output id="height-out">${esc(state.height ?? 176)} cm</output>
          </div>
          <p class="rec" aria-live="polite">${rec ? (rec.size ? `Taille conseillée : <strong>${rec.size}</strong>. ${esc(rec.reason)}` : esc(rec.reason)) : "Réglez votre taille pour voir le cadre conseillé."}</p>
          <div class="size-tabs" role="radiogroup" aria-label="Taille affichée">
            ${SIZES.map((s) => `<button type="button" role="radio" data-size="${s}" aria-checked="${s === size}" class="${s === rec?.size ? "is-rec" : ""}">${s}</button>`).join("")}
          </div>
          ${prof !== "expert"
              ? ""
              : `<table class="per-size"><caption class="sr-only">Mesures par taille</caption>
            <thead><tr><th scope="col"></th>${SIZES.map((s) => `<th scope="col" class="${s === size ? "is-on" : ""}">${s}</th>`).join("")}</tr></thead>
            <tbody>${Object.entries(p.perSize)
                .map(([k, vals]) => `<tr><th scope="row">${esc(k)}</th>${SIZES.map((s) => `<td class="${s === size ? "is-on" : ""}">${String(vals[s] ?? "–").replace(".", ",")}</td>`).join("")}</tr>`)
                .join("")}</tbody></table>`}
        </div>
        ${geometrySvg(p, size)}
      </div>
    </section>

    <section class="block" aria-labelledby="drive-title">
      <h2 id="drive-title">${tu ? "Les vitesses" : "Transmission"}</h2>
      <p>${explain(p.benefits[0].value, g, prof)}</p>
      ${gearChart(prof)}
    </section>

    <section class="block" aria-labelledby="terrain-title">
      <h2 id="terrain-title">Votre terrain</h2>
      <div class="terrain">
        <div class="seg" role="radiogroup" aria-label="Terrain">
          ${Object.entries(TERRAINS).map(([k, t]) => `<button type="button" role="radio" data-terrain="${k}" aria-checked="${k === terrain}">${esc(t.label)}</button>`).join("")}
        </div>
        <div class="terrain-inputs">
          <label>Cycliste <input id="rider" type="number" min="35" max="150" value="${esc(state.rider ?? 75)}"> kg</label>
          <label>Bagages <input id="load" type="number" min="0" max="40" value="${esc(state.load ?? 0)}"> kg</label>
        </div>
        ${pressure
            ? `<div class="gauge" role="img" aria-label="Pression conseillée ${pressure.bar} bar">
          <div class="gauge-track"><span style="left:${((pressure.bar - 2.5) / 1) * 100}%"></span></div>
          <p><strong>${String(pressure.bar).replace(".", ",")} bar</strong>${prof === "expert" ? ` · ${pressure.psi} psi` : ""}</p>
          <p>${esc(pressure.tip)}</p>
          ${pressure.overload ? `<p class="warn" role="alert">${esc(pressure.overload)}</p>` : ""}
        </div>`
            : ""}
        <h3>Utile sur ce terrain</h3>
        ${accessoriesSection(p, terrain)}
      </div>
    </section>

    <section class="block" aria-labelledby="comp-title">
      <h2 id="comp-title">${tu ? "Comment il est fait" : "Composants"}</h2>
      <div class="features">
        ${p.features
            .filter((f) => !/TAILLE|POIDS|PETITES|ENTRETIEN|PROTECTION/.test(f.title))
            .filter((f) => prof === "expert" || MAIN_PARTS.test(f.title))
            .map(
                (f) => `<details><summary>${esc(sentence(f.title))}</summary>
              <p>${explain(tu ? f.text.split(/(?<=\.)\s/)[0] : f.text, g, prof).replace(/\n/g, "<br>")}</p></details>`
            )
            .join("")}
      </div>
    </section>

    <section class="block secondary" aria-labelledby="shop-title">
      <h2 id="shop-title">Garantie et entretien</h2>
      <div class="cols">
        <div>
          <h3>Garantie</h3>
          <p>${esc(p.guarantee.details)}</p>
        </div>
        <div>
          <h3>Après chaque sortie</h3>
          <ul class="check">
            <li><label><input type="checkbox"> Nettoyer sans jet haute pression</label></li>
            <li><label><input type="checkbox"> Lubrifier la chaîne</label></li>
            <li><label><input type="checkbox"> Vérifier pneus et freins</label></li>
          </ul>
        </div>
      </div>
    </section>

    ${reviewsSection(p, prof, state.reviewTheme)}
    ${askSection(p)}`;
}

export function bindTechnique(root, p, state, { update, signal }) {
    const height = root.querySelector("#height");
    height?.addEventListener("input", () => {
        root.querySelector("#height-out").textContent = `${height.value} cm`;
    });
    height?.addEventListener("change", () => {
        signal("tech");
        update({ height: Number(height.value), size: undefined }, { keepFocus: "#height" });
    });
    root.querySelectorAll("[data-size]").forEach((b) =>
        b.addEventListener("click", () => update({ size: b.dataset.size }, { keepFocus: `[data-size="${b.dataset.size}"]` }))
    );
    root.querySelectorAll("[data-photo]").forEach((b) =>
        b.addEventListener("click", () => update({ photo: Number(b.dataset.photo) }, { keepFocus: `[data-photo="${b.dataset.photo}"]` }))
    );
    root.querySelectorAll("[data-terrain]").forEach((b) =>
        b.addEventListener("click", () => {
            signal("tech");
            update({ terrain: b.dataset.terrain }, { keepFocus: `[data-terrain="${b.dataset.terrain}"]` });
        })
    );
    for (const id of ["rider", "load"]) {
        const input = root.querySelector(`#${id}`);
        input?.addEventListener("change", () => update({ [id]: Number(input.value) }, { keepFocus: `#${id}` }));
    }
    root.querySelectorAll(".features details").forEach((d) => d.addEventListener("toggle", () => d.open && signal("tech")));
    bindAsk(root, p, () => signal("ask"));
}
