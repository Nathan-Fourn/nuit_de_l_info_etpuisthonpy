import { loadMuseumData } from "./api.js";
import { createCartelController, getAdjacentItem } from "./cartel.js";
import {
    applyDomTranslations,
    getLocalizedField,
    getTranslation,
    loadExternalTranslations,
    normalizeLang
} from "./i18n.js";
import {
    buildBreadcrumbTrail,
    findRoomBySlug,
    getItemsForRoom,
    renderBreadcrumb,
    renderDoorsBar,
    renderMuseumMap,
    toPercentCoords
} from "./navigation.js";

const svgCache = new Map();

async function fetchSvgDocument(svgPath) {
    if (svgCache.has(svgPath)) {
        return svgCache.get(svgPath);
    }
    const response = await fetch(svgPath);
    if (!response.ok) {
        throw new Error(`Unable to load SVG: ${svgPath}`);
    }
    const text = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, "image/svg+xml");
    const svgEl = doc.documentElement;
    if (!svgEl || svgEl.nodeName.toLowerCase() !== "svg") {
        throw new Error(`Invalid SVG file: ${svgPath}`);
    }
    svgCache.set(svgPath, svgEl);
    return svgEl;
}

function updateUrlParams(roomSlug, lang) {
    const url = new URL(window.location.href);
    url.searchParams.set("room", roomSlug);
    url.searchParams.set("lang", lang);
    window.history.replaceState({}, "", url.toString());
}

function pushBreadcrumbSlug(trail, nextSlug) {
    if (nextSlug === "hall") {
        return ["hall"];
    }
    const existingIndex = trail.indexOf(nextSlug);
    if (existingIndex !== -1) {
        return trail.slice(0, existingIndex + 1);
    }
    return [...trail, nextSlug];
}

export async function initMuseumApp() {
    const initialRoom = document.body.dataset.initialRoom || "hall";
    const initialLang = normalizeLang(document.body.dataset.initialLang || "fr");

    const state = {
        rooms: [],
        items: [],
        currentRoomSlug: initialRoom,
        lang: initialLang,
        trail: initialRoom === "hall" ? ["hall"] : ["hall", initialRoom],
        visitedItems: new Set()
    };

    const dom = {
        breadcrumb: document.getElementById("breadcrumb"),
        roomCounter: document.getElementById("room-counter"),
        roomTitle: document.getElementById("room-title"),
        roomDesc: document.getElementById("room-description"),
        svgContainer: document.getElementById("room-svg-container"),
        hotspots: document.getElementById("room-hotspots"),
        doorsBar: document.getElementById("room-doors-bar"),
        langBtn: document.getElementById("btn-toggle-lang"),
        langFlag: document.getElementById("lang-flag"),
        langLabel: document.getElementById("lang-label"),
        mapModal: document.getElementById("museum-map-modal"),
        mapGrid: document.getElementById("museum-map-grid"),
        openMapBtn: document.getElementById("btn-open-map"),
        closeMapBtn: document.getElementById("btn-close-map")
    };

    const cartel = createCartelController(
        {
            modal: document.getElementById("cartel-modal"),
            year: document.getElementById("cartel-year"),
            category: document.getElementById("cartel-category"),
            title: document.getElementById("cartel-title"),
            inventor: document.getElementById("cartel-inventor"),
            summary: document.getElementById("cartel-summary"),
            humor: document.getElementById("cartel-humor"),
            prevBtn: document.getElementById("btn-prev-item"),
            nextBtn: document.getElementById("btn-next-item"),
            closeBtn: document.getElementById("btn-close-cartel")
        },
        {
            onCycle(direction, currentItemId) {
                const roomItems = getItemsForRoom(state.items, state.currentRoomSlug);
                const nextItem = getAdjacentItem(roomItems, currentItemId, direction);
                if (nextItem) {
                    state.visitedItems.add(nextItem.id);
                    cartel.render(nextItem, state.lang, roomItems);
                    renderHotspots();
                    updateCounter();
                }
            }
        }
    );

    function updateCounter() {
        const roomItems = getItemsForRoom(state.items, state.currentRoomSlug);
        const visitedInRoom = roomItems.filter((item) => state.visitedItems.has(item.id)).length;
        dom.roomCounter.textContent = `${visitedInRoom} / ${roomItems.length} ${getTranslation("itemsObserved", state.lang)}`;
    }

    function updateLangButton() {
        document.documentElement.lang = state.lang;
        dom.langFlag.textContent = state.lang === "fr" ? "🇫🇷" : "🇬🇧";
        dom.langLabel.textContent = state.lang === "fr" ? "FR → EN" : "EN → FR";
        dom.langBtn.setAttribute(
            "aria-label",
            getTranslation(state.lang === "fr" ? "toggleLangToEn" : "toggleLangToFr", state.lang)
        );
        dom.closeMapBtn.setAttribute("aria-label", getTranslation("closeMap", state.lang));
    }

    function renderHotspots() {
        const room = findRoomBySlug(state.rooms, state.currentRoomSlug);
        if (!room) {
            return;
        }
        const roomItems = getItemsForRoom(state.items, room.slug);
        dom.hotspots.replaceChildren();

        roomItems.forEach((item, index) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "hotspot hotspot--item";
            if (state.visitedItems.has(item.id)) {
                btn.classList.add("is-visited");
            }
            const pos = toPercentCoords(item.x, item.y);
            btn.style.left = pos.left;
            btn.style.top = pos.top;
            btn.textContent = String(index + 1);

            const title = getLocalizedField(item, "title", state.lang);
            btn.setAttribute("aria-label", `${getTranslation("inspectPrefix", state.lang)} ${title}`);
            btn.title = title;

            btn.addEventListener("click", () => {
                state.visitedItems.add(item.id);
                cartel.open(item, state.lang, roomItems, btn);
                renderHotspots();
                updateCounter();
            });
            dom.hotspots.appendChild(btn);
        });

        const doors = Array.isArray(room.doors) ? room.doors : [];
        for (const door of doors) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "hotspot hotspot--door";
            const pos = toPercentCoords(door.x, door.y);
            btn.style.top = pos.top;

            if (door.x <= 200) {
                btn.classList.add("hotspot--door-left");
                btn.style.left = "1.5%";
            } else if (door.x >= 1000) {
                btn.classList.add("hotspot--door-right");
                btn.style.right = "1.5%";
            } else {
                btn.style.left = pos.left;
            }

            const doorLabel = getLocalizedField(door, "label", state.lang) || door.target;
            btn.textContent = `🚪 ${doorLabel}`;
            btn.setAttribute("aria-label", `${getTranslation("enterDoorPrefix", state.lang)} ${doorLabel}`);
            btn.addEventListener("click", () => goToRoom(door.target));
            dom.hotspots.appendChild(btn);
        }
    }

    async function renderRoom() {
        const room = findRoomBySlug(state.rooms, state.currentRoomSlug);
        if (!room) {
            return;
        }
        state.currentRoomSlug = room.slug;
        updateUrlParams(room.slug, state.lang);

        dom.roomTitle.textContent = getLocalizedField(room, "name", state.lang);
        dom.roomDesc.textContent = getLocalizedField(room, "description", state.lang);

        const trail = buildBreadcrumbTrail(state.trail, state.rooms, state.lang);
        renderBreadcrumb(dom.breadcrumb, trail, goToRoom);
        renderDoorsBar(dom.doorsBar, room, state.lang, goToRoom);
        renderMuseumMap(dom.mapGrid, state.rooms, room.slug, state.lang, (targetSlug) => {
            closeMapModal();
            goToRoom(targetSlug);
        });

        renderHotspots();
        updateCounter();

        try {
            const svgEl = await fetchSvgDocument(room.svg);
            dom.svgContainer.replaceChildren(svgEl.cloneNode(true));
        } catch {
            dom.svgContainer.replaceChildren();
        }
    }

    async function goToRoom(slug) {
        cartel.close();
        state.trail = pushBreadcrumbSlug(state.trail, slug);
        state.currentRoomSlug = slug;
        await renderRoom();
    }

    async function setLang(nextLang) {
        state.lang = normalizeLang(nextLang);
        await loadExternalTranslations(state.lang);
        applyDomTranslations(document, state.lang);
        updateLangButton();
        await renderRoom();

        const openItem = cartel.getActiveItem();
        if (openItem) {
            const roomItems = getItemsForRoom(state.items, state.currentRoomSlug);
            cartel.render(openItem, state.lang, roomItems);
        }
    }

    function openMapModal() {
        renderMuseumMap(dom.mapGrid, state.rooms, state.currentRoomSlug, state.lang, (targetSlug) => {
            closeMapModal();
            goToRoom(targetSlug);
        });
        dom.mapModal.hidden = false;
        dom.closeMapBtn.focus();
    }

    function closeMapModal() {
        if (dom.mapModal.hidden) {
            return;
        }
        dom.mapModal.hidden = true;
        dom.openMapBtn.focus();
    }

    dom.langBtn.addEventListener("click", () => {
        setLang(state.lang === "fr" ? "en" : "fr");
    });
    dom.openMapBtn.addEventListener("click", openMapModal);
    dom.closeMapBtn.addEventListener("click", closeMapModal);
    dom.mapModal.addEventListener("click", (event) => {
        if (event.target === dom.mapModal) {
            closeMapModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            cartel.close();
            closeMapModal();
        }
    });

    try {
        await loadExternalTranslations(state.lang);
        applyDomTranslations(document, state.lang);
        updateLangButton();

        const payload = await loadMuseumData();
        state.rooms = payload.rooms;
        state.items = payload.items;
        await renderRoom();
    } catch {
        dom.roomDesc.textContent = getTranslation("loadError", state.lang);
    }

    // Point d'extension propre pour les modules Traversée / Quiz / Decathlon (Aeryn & Nathan)
    window.MuseumApp = {
        goToRoom,
        setLang,
        getState: () => ({
            currentRoomSlug: state.currentRoomSlug,
            lang: state.lang,
            visitedCount: state.visitedItems.size
        })
    };
}

if (typeof document !== "undefined") {
    initMuseumApp();
}
