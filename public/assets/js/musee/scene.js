// Salle de musée en perspective (CSS pur, sans moteur 3D) : murs, sol, plafond,
// œuvres accrochées, vitrines, portes et flèches au sol. La caméra tourne et avance.
import { localized, t } from "../i18n.js";
import { artworkSvg } from "./artworks.js";
import { decorFor } from "./decor.js";

// Dimensions de la salle (en px « monde »). L'œil est à l'origine (0, 0, 0).
export const ROOM = {
    width: 1500, // gauche ↔ droite
    zFront: 350, // le sol et les murs passent un peu derrière l'écran
    zBack: -680, // mur du fond
    ceiling: 330, // hauteur du plafond au-dessus de l'œil
    floor: 230, // hauteur de l'œil au-dessus du sol
    perspective: 650
};
const DEPTH = ROOM.zFront - ROOM.zBack;
const HEIGHT = ROOM.ceiling + ROOM.floor;
const HALF = ROOM.width / 2;

// Limites de la caméra : on ne traverse pas les murs.
const LIMITS = {
    yaw: 90,
    walkMin: 0,
    walkMax: ROOM.perspective - ROOM.zBack - 320, // l'œil s'arrête à 320 px du mur du fond
    side: HALF - 300 // pas de pas de côté au-delà
};

const el = (tag, className, attrs = {}) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
};

/** Position d'un élément accroché sur un mur, en coordonnées de la face du mur. */
function wallPosition(place) {
    const y = ROOM.ceiling + (place.y ?? -20); // centre vertical (par défaut un peu au-dessus de l'œil)
    if (place.wall === "back") return { x: ROOM.width * place.at, y };
    // Murs latéraux : `depth` 0 = coin du fond, 0.7 ≈ hauteur de l'écran.
    const along = DEPTH * place.depth;
    return { x: place.wall === "left" ? DEPTH - along : along, y };
}

/** Point du monde (pour orienter la caméra vers une œuvre). */
function worldPoint(place) {
    if (place.wall === "floor") return { x: place.x, z: place.z };
    if (place.wall === "back") return { x: -HALF + ROOM.width * place.at, z: ROOM.zBack };
    const z = ROOM.zBack + DEPTH * place.depth;
    return { x: place.wall === "left" ? -HALF : HALF, z };
}

// Les faces sont légèrement agrandies (+2 px) pour qu'aucune fente n'apparaisse aux coins.
const FACES = {
    back: { w: ROOM.width + 4, h: HEIGHT + 2, t: `translate3d(${-HALF - 2}px, ${-ROOM.ceiling - 1}px, ${ROOM.zBack}px)` },
    left: { w: DEPTH + 2, h: HEIGHT + 2, t: `translate3d(${-HALF}px, ${-ROOM.ceiling - 1}px, ${ROOM.zFront}px) rotateY(90deg)` },
    right: { w: DEPTH + 2, h: HEIGHT + 2, t: `translate3d(${HALF}px, ${-ROOM.ceiling - 1}px, ${ROOM.zBack - 1}px) rotateY(-90deg)` },
    floor: { w: ROOM.width + 4, h: DEPTH + 2, t: `translate3d(${-HALF - 2}px, ${ROOM.floor}px, ${ROOM.zBack - 1}px) rotateX(90deg)` },
    ceiling: { w: ROOM.width + 4, h: DEPTH + 2, t: `translate3d(${-HALF - 2}px, ${-ROOM.ceiling}px, ${ROOM.zFront}px) rotateX(-90deg)` }
};

function createFace(name) {
    const face = el("div", `face face--${name}`);
    const f = FACES[name];
    face.style.width = `${f.w}px`;
    face.style.height = `${f.h}px`;
    face.style.transform = f.t;
    return face;
}

function createPainting(item, visited, onOpen) {
    const p = item.place;
    const { x, y } = wallPosition(p);
    const w = p.w ?? 220;
    const h = p.h ?? 160;

    const group = el("div", "exhibit");
    group.style.left = `${x - w / 2}px`;
    group.style.top = `${y - h / 2}px`;
    group.style.width = `${w}px`;
    group.style.height = `${h}px`;

    const light = el("div", "exhibit__light", { "aria-hidden": "true" });
    const btn = el("button", `exhibit__frame exhibit__frame--${p.frame ?? "gold"}`, { type: "button" });
    btn.innerHTML = artworkSvg(item.id);
    btn.setAttribute("aria-label", `${t("inspectPrefix")} ${localized(item, "title")}`);
    btn.addEventListener("click", () => onOpen(item, btn));

    // Cartel de l'œuvre, à droite du cadre comme dans un vrai musée.
    const label = el("div", "exhibit__label", { "aria-hidden": "true" });
    label.innerHTML = `<strong></strong><span></span>`;
    label.querySelector("strong").textContent = localized(item, "title");
    label.querySelector("span").textContent = `${item.year}${visited ? " · ✓" : ""}`;

    group.append(light, btn, label);
    return group;
}

function createShowcase(item, visited, onOpen) {
    const p = item.place;
    const w = p.w ?? 150; // largeur du socle
    const ph = p.ph ?? 120; // hauteur du socle
    const oh = p.h ?? 140; // hauteur de l'objet

    const root = el("div", "showcase");
    root.style.transform = `translate3d(${p.x}px, ${ROOM.floor}px, ${p.z}px) rotateY(${p.turn ?? 0}deg)`;
    root.style.setProperty("--w", `${w}px`);
    root.style.setProperty("--ph", `${ph}px`);
    root.style.setProperty("--oh", `${oh}px`);

    root.innerHTML = `
        <div class="showcase__shadow"></div>
        <div class="showcase__side showcase__side--front"></div>
        <div class="showcase__side showcase__side--left"></div>
        <div class="showcase__side showcase__side--right"></div>
        <div class="showcase__top"></div>
        ${p.glass === false ? "" : '<div class="showcase__glass"></div>'}`;

    const btn = el("button", "showcase__object", { type: "button" });
    btn.innerHTML = artworkSvg(item.id);
    btn.setAttribute("aria-label", `${t("inspectPrefix")} ${localized(item, "title")}`);
    btn.addEventListener("click", () => onOpen(item, btn));

    const plate = el("div", "showcase__plate", { "aria-hidden": "true" });
    plate.textContent = `${localized(item, "title")} · ${item.year}${visited ? " ✓" : ""}`;

    root.append(btn, plate);
    return root;
}

function createDoor(door, onGo) {
    const p = door.place;
    const { x } = wallPosition({ ...p, y: 0 });
    const w = p.w ?? 190;
    const h = p.h ?? 330;
    const label = localized(door, "label") || door.target;

    const btn = el("button", `door door--to-${door.target}`, { type: "button" });
    btn.style.left = `${x - w / 2}px`;
    btn.style.top = `${HEIGHT - h}px`;
    btn.style.width = `${w}px`;
    btn.style.height = `${h}px`;
    btn.setAttribute("aria-label", `${t("enterDoorPrefix")} ${label}`);
    btn.innerHTML = `<span class="door__sign"></span><span class="door__opening"></span>`;
    btn.querySelector(".door__sign").textContent = label;
    btn.addEventListener("click", () => onGo(door.target));
    return btn;
}

/** Flèche ronde posée au sol, dans la direction d'une porte (comme dans les visites de musée). */
function createFloorArrow(door, onGo) {
    const target = worldPoint(door.place);
    // On la pose à mi-chemin entre l'œil et la porte.
    const x = target.x * 0.55;
    const z = Math.max(ROOM.zBack + 140, target.z * 0.6);
    const angle = (Math.atan2(target.x - x, -(target.z - z)) * 180) / Math.PI;

    const btn = el("button", "floor-arrow", { type: "button" });
    btn.style.left = `${x + HALF - 36}px`;
    btn.style.top = `${z - ROOM.zBack - 36}px`;
    btn.style.setProperty("--angle", `${angle}deg`);
    btn.setAttribute("aria-label", `${t("enterDoorPrefix")} ${localized(door, "label") || door.target}`);
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>`;
    btn.addEventListener("click", () => onGo(door.target));
    return btn;
}

/**
 * Crée la scène dans `container`.
 * actions : { openItem(item, btn), goToRoom(slug) }
 */
export function createScene(container, actions) {
    const stage = el("div", "scene-stage");
    const scene = el("div", "scene");
    const room = el("div", "scene__room");
    scene.append(room);
    stage.append(scene);
    container.replaceChildren(stage);

    const cam = { yaw: 0, walk: 0, x: 0 };
    let animate = true;

    function applyCamera() {
        cam.yaw = Math.max(-LIMITS.yaw, Math.min(LIMITS.yaw, cam.yaw));
        cam.walk = Math.max(LIMITS.walkMin, Math.min(LIMITS.walkMax, cam.walk));
        cam.x = Math.max(-LIMITS.side, Math.min(LIMITS.side, cam.x));
        room.classList.toggle("is-animated", animate);
        const p = ROOM.perspective;
        // Tourner autour de l'œil (et pas autour du centre de la salle), puis se déplacer.
        room.style.transform = `translateZ(${p}px) rotateY(${cam.yaw}deg) translate3d(${-cam.x}px, 0, ${-p + cam.walk}px)`;
    }

    // Mise à l'échelle : grand écran → toute la largeur ; téléphone → plus haut, les côtés
    // sont coupés (on les voit en glissant pour regarder autour).
    function fit() {
        const width = stage.clientWidth;
        const height = width < 700 ? width * 1.1 : (width * 650) / 1200;
        const scale = height / 650;
        const offset = (width - 1200 * scale) / 2;
        scene.style.transform = `translateX(${offset}px) scale(${scale})`;
        stage.style.height = `${height}px`;
    }
    new ResizeObserver(fit).observe(stage);

    /** Se place devant une œuvre et la regarde (comme un visiteur qui s'approche). */
    function lookAt(place) {
        const target = worldPoint(place);
        let eye;
        if (place.wall === "back") eye = { x: target.x * 0.6, z: target.z + 560 };
        else if (place.wall === "floor") eye = { x: target.x * 0.5, z: target.z + 420 };
        else eye = { x: Math.sign(target.x) * (HALF - 460), z: target.z + 170 };

        cam.x = eye.x;
        cam.walk = ROOM.perspective - eye.z;
        applyLimitsOnly();
        const ex = cam.x;
        const ez = ROOM.perspective - cam.walk;
        cam.yaw = (-Math.atan2(-(target.x - ex), -(target.z - ez)) * 180) / Math.PI;
        animate = true;
        applyCamera();
    }

    function applyLimitsOnly() {
        cam.walk = Math.max(LIMITS.walkMin, Math.min(LIMITS.walkMax, cam.walk));
        cam.x = Math.max(-LIMITS.side, Math.min(LIMITS.side, cam.x));
    }

    function reset() {
        cam.yaw = 0;
        cam.walk = 0;
        cam.x = 0;
        animate = true;
        applyCamera();
    }

    // Regarder autour en glissant (souris ou doigt).
    let drag = null;
    stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        drag = { x: e.clientX, yaw: cam.yaw };
        stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
        if (!drag) return;
        cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.12;
        animate = false;
        applyCamera();
    });
    const endDrag = () => {
        drag = null;
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    /** Construit la salle. `visited` : Set des ids d'œuvres déjà vues. */
    function build(roomData, items, visited) {
        scene.className = `scene theme-${roomData.theme ?? roomData.slug}`;
        const faces = {
            back: createFace("back"),
            left: createFace("left"),
            right: createFace("right"),
            floor: createFace("floor"),
            ceiling: createFace("ceiling")
        };
        const decor = decorFor(roomData.theme ?? roomData.slug);
        for (const [name, html] of Object.entries(decor)) {
            if (faces[name]) faces[name].insertAdjacentHTML("beforeend", html);
        }

        const objects = [];
        for (const door of roomData.doors ?? []) {
            if (!door.place) continue;
            faces[door.place.wall].append(createDoor(door, actions.goToRoom));
            faces.floor.append(createFloorArrow(door, actions.goToRoom));
        }
        for (const item of items) {
            if (!item.place) continue;
            const seen = visited.has(item.id);
            if (item.place.wall === "floor") objects.push(createShowcase(item, seen, actions.openItem));
            else faces[item.place.wall].append(createPainting(item, seen, actions.openItem));
        }
        room.replaceChildren(...Object.values(faces), ...objects);
        cam.yaw = 0;
        cam.walk = 0;
        cam.x = 0;
        animate = false;
        applyCamera();
        fit();
    }

    return {
        build,
        lookAt,
        reset,
        turn(deg) {
            cam.yaw += deg;
            animate = true;
            applyCamera();
        },
        walk(px) {
            // Avancer dans la direction du regard.
            const a = (cam.yaw * Math.PI) / 180;
            cam.walk += px * Math.cos(a);
            cam.x += px * Math.sin(a);
            animate = true;
            applyCamera();
        },
        element: stage
    };
}
