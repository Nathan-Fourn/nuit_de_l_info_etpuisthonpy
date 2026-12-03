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
    renderMuseumBlueprint,
    renderMuseumMap,
    toPercentCoords
} from "./navigation.js";
import { loadLang as loadCrossingLang, onLangChange } from "../assets/js/i18n.js";
import { initNetwork } from "../assets/js/network.js";
import { initCrossing } from "../assets/js/crossing/crossing.js";
import { openQuiz } from "../assets/js/quiz/quiz.js";
import { mountProduct } from "../assets/js/products/renderer.js";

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
        theme: "light",
        comfort: false,
        zoom: 1,
        panX: 0,
        panY: 0,
        activeProductId: "socks",
        trail: initialRoom === "hall" ? ["hall"] : ["hall", initialRoom],
        visitedItems: new Set(),
        syncingLang: false
    };

    const dom = {
        breadcrumb: document.getElementById("breadcrumb"),
        roomCounter: document.getElementById("room-counter"),
        globalProgressText: document.getElementById("global-progress-text"),
        globalProgressFill: document.getElementById("global-progress-fill"),
        roomTitle: document.getElementById("room-title"),
        roomDesc: document.getElementById("room-description"),
        viewport: document.getElementById("room-viewport"),
        camera: document.getElementById("room-camera"),
        svgContainer: document.getElementById("room-svg-container"),
        hotspots: document.getElementById("room-hotspots"),
        doorsBar: document.getElementById("room-doors-bar"),
        langBtn: document.getElementById("btn-toggle-lang"),
        langFlag: document.getElementById("lang-flag"),
        langLabel: document.getElementById("lang-label"),
        comfortBtn: document.getElementById("btn-comfort"),
        themeBtn: document.getElementById("btn-theme"),
        themeIcon: document.getElementById("theme-icon"),
        mapModal: document.getElementById("museum-map-modal"),
        mapBlueprint: document.getElementById("map-blueprint-wrap"),
        mapGrid: document.getElementById("museum-map-grid"),
        openMapBtn: document.getElementById("btn-open-map"),
        closeMapBtn: document.getElementById("btn-close-map"),
        decathlonModal: document.getElementById("decathlon-modal"),
        openDecathlonBtn: document.getElementById("btn-open-decathlon"),
        closeDecathlonBtn: document.getElementById("btn-close-decathlon"),
        decathlonRoot: document.getElementById("decathlon-product-root"),
        decathlonTabs: document.querySelectorAll(".decathlon-tab"),
        crossingSlot: document.getElementById("traversee-slot"),
        toggleCrossingBtn: document.getElementById("btn-toggle-crossing"),
        openQuizBtn: document.getElementById("btn-open-quiz"),
        hudZoomIn: document.getElementById("hud-zoom-in"),
        hudZoomOut: document.getElementById("hud-zoom-out"),
        hudPanLeft: document.getElementById("hud-pan-left"),
        hudPanRight: document.getElementById("hud-pan-right"),
        hudReset: document.getElementById("hud-reset"),
        hudAudio: document.getElementById("hud-audio")
    };

    const cartel = createCartelController(
        {
            modal: document.getElementById("cartel-modal"),
            year: document.getElementById("cartel-year"),
            category: document.getElementById("cartel-category"),
            position: document.getElementById("cartel-position"),
            title: document.getElementById("cartel-title"),
            inventor: document.getElementById("cartel-inventor"),
            summary: document.getElementById("cartel-summary"),
            humor: document.getElementById("cartel-humor"),
            decathlonCta: document.getElementById("cartel-decathlon-cta"),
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
                    updateCounters();
                }
            }
        }
    );

    function applyCameraTransform() {
        const maxPan = Math.max(0, (state.zoom - 1) * 180 + 40);
        state.panX = Math.max(-maxPan, Math.min(maxPan, state.panX));
        state.panY = Math.max(-maxPan * 0.55, Math.min(maxPan * 0.55, state.panY));
        dom.camera.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    }

    function resetCamera() {
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        applyCameraTransform();
    }

    function speakCurrentRoom() {
        if (!("speechSynthesis" in window)) {
            return;
        }
        window.speechSynthesis.cancel();
        const room = findRoomBySlug(state.rooms, state.currentRoomSlug);
        if (!room) {
            return;
        }
        const text = `${getLocalizedField(room, "name", state.lang)}. ${getLocalizedField(room, "description", state.lang)}`;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = state.lang === "en" ? "en-US" : "fr-FR";
        window.speechSynthesis.speak(utterance);
    }

    function updateCounters() {
        const roomItems = getItemsForRoom(state.items, state.currentRoomSlug);
        const visitedInRoom = roomItems.filter((item) => state.visitedItems.has(item.id)).length;
        dom.roomCounter.textContent = `${visitedInRoom} / ${roomItems.length} ${getTranslation("itemsObserved", state.lang)}`;

        const totalItems = state.items.length;
        const totalVisited = state.visitedItems.size;
        const pct = totalItems > 0 ? Math.round((totalVisited / totalItems) * 100) : 0;
        dom.globalProgressText.textContent = `${totalVisited} / ${totalItems} ${getTranslation("globalProgressSuffix", state.lang)}`;
        dom.globalProgressFill.style.width = `${pct}%`;
    }

    function updateThemeButton() {
        const isDark = state.theme === "dark";
        document.documentElement.setAttribute("data-theme", state.theme);
        document.body.classList.toggle("tunnel-dark", isDark);
        document.body.classList.toggle("theme-dark", isDark);
        dom.themeBtn.setAttribute("aria-pressed", String(isDark));
        dom.themeIcon.textContent = isDark ? "☀️" : "🌙";
        const labelSpan = dom.themeBtn.querySelector("[data-i18n]");
        if (labelSpan) {
            labelSpan.textContent = getTranslation(isDark ? "themeButtonDay" : "themeButton", state.lang);
        }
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
        updateThemeButton();
    }

    function renderHotspots() {
        const room = findRoomBySlug(state.rooms, state.currentRoomSlug);
        if (!room) {
            return;
        }
        const roomItems = getItemsForRoom(state.items, room.slug);
        dom.hotspots.replaceChildren();

        roomItems.forEach((item, index) => {
            const visited = state.visitedItems.has(item.id);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "hotspot hotspot--item";
            if (visited) {
                btn.classList.add("is-visited");
            }
            const pos = toPercentCoords(item.x, item.y);
            btn.style.left = pos.left;
            btn.style.top = pos.top;

            const badgeText = document.createElement("span");
            badgeText.textContent = visited ? "✓" : item.decathlon_slug ? "⚡" : String(index + 1);
            btn.appendChild(badgeText);

            const title = getLocalizedField(item, "title", state.lang);
            const tooltip = document.createElement("span");
            tooltip.className = "hotspot-tooltip";
            tooltip.setAttribute("aria-hidden", "true");
            tooltip.textContent = `${title} (${item.year})`;
            btn.appendChild(tooltip);

            btn.setAttribute("aria-label", `${getTranslation("inspectPrefix", state.lang)} ${title}`);

            btn.addEventListener("click", () => {
                state.visitedItems.add(item.id);
                if (item.decathlon_slug) {
                    openDecathlonModal(item.decathlon_slug);
                } else {
                    cartel.open(item, state.lang, roomItems, btn);
                }
                renderHotspots();
                updateCounters();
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
            btn.textContent = `▲ ${doorLabel}`;
            btn.setAttribute("aria-label", `${getTranslation("enterDoorPrefix", state.lang)} ${doorLabel}`);
            btn.addEventListener("click", () => goToRoom(door.target));
            dom.hotspots.appendChild(btn);
        }
    }

    function renderMapContents() {
        const onSelect = (targetSlug) => {
            closeMapModal();
            goToRoom(targetSlug);
        };
        renderMuseumBlueprint(
            dom.mapBlueprint,
            state.rooms,
            state.items,
            state.visitedItems,
            state.currentRoomSlug,
            state.lang,
            onSelect
        );
        renderMuseumMap(
            dom.mapGrid,
            state.rooms,
            state.currentRoomSlug,
            state.lang,
            onSelect,
            state.items,
            state.visitedItems
        );
    }

    async function renderRoom() {
        const room = findRoomBySlug(state.rooms, state.currentRoomSlug);
        if (!room) {
            return;
        }
        state.currentRoomSlug = room.slug;
        updateUrlParams(room.slug, state.lang);
        resetCamera();

        dom.roomTitle.textContent = getLocalizedField(room, "name", state.lang);
        dom.roomDesc.textContent = getLocalizedField(room, "description", state.lang);

        const trail = buildBreadcrumbTrail(state.trail, state.rooms, state.lang);
        renderBreadcrumb(dom.breadcrumb, trail, goToRoom);
        renderDoorsBar(dom.doorsBar, room, state.lang, goToRoom);
        renderMapContents();
        renderHotspots();
        updateCounters();

        dom.viewport.classList.add("is-transitioning");
        try {
            const svgEl = await fetchSvgDocument(room.svg);
            dom.svgContainer.replaceChildren(svgEl.cloneNode(true));
        } catch {
            dom.svgContainer.replaceChildren();
        } finally {
            window.requestAnimationFrame(() => {
                dom.viewport.classList.remove("is-transitioning");
            });
        }
    }

    async function goToRoom(slug) {
        cartel.close();
        state.trail = pushBreadcrumbSlug(state.trail, slug);
        state.currentRoomSlug = slug;
        await renderRoom();
    }

    async function setLang(nextLang, { syncCrossing = true } = {}) {
        state.lang = normalizeLang(nextLang);
        await loadExternalTranslations(state.lang);
        applyDomTranslations(document, state.lang);
        updateLangButton();
        if (syncCrossing && !state.syncingLang) {
            state.syncingLang = true;
            try {
                await loadCrossingLang(state.lang);
            } catch {
                // Ignore si le fichier i18n n'est pas joignable
            } finally {
                state.syncingLang = false;
            }
        }
        await renderRoom();

        if (!dom.decathlonModal.hidden) {
            await mountProduct(state.activeProductId, dom.decathlonRoot);
        }

        const openItem = cartel.getActiveItem();
        if (openItem) {
            const roomItems = getItemsForRoom(state.items, state.currentRoomSlug);
            cartel.render(openItem, state.lang, roomItems);
        }
    }

    function setTheme(nextTheme) {
        state.theme = nextTheme === "dark" ? "dark" : "light";
        updateThemeButton();
    }

    function openMapModal() {
        renderMapContents();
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

    async function openDecathlonModal(productId = state.activeProductId) {
        state.activeProductId = productId;
        dom.decathlonTabs.forEach((tab) => {
            tab.classList.toggle("is-active", tab.dataset.productId === productId);
        });
        dom.decathlonModal.hidden = false;
        await mountProduct(productId, dom.decathlonRoot);
        dom.closeDecathlonBtn.focus();
    }

    function closeDecathlonModal() {
        if (dom.decathlonModal.hidden) {
            return;
        }
        dom.decathlonModal.hidden = true;
        dom.openDecathlonBtn.focus();
    }

    // HUD Caméra dynamique (façon visite virtuelle Louvre)
    dom.hudZoomIn.addEventListener("click", () => {
        state.zoom = Math.min(2.2, Number((state.zoom + 0.25).toFixed(2)));
        applyCameraTransform();
    });
    dom.hudZoomOut.addEventListener("click", () => {
        state.zoom = Math.max(1, Number((state.zoom - 0.25).toFixed(2)));
        applyCameraTransform();
    });
    dom.hudPanLeft.addEventListener("click", () => {
        if (state.zoom === 1) {
            state.zoom = 1.25;
        }
        state.panX += 90;
        applyCameraTransform();
    });
    dom.hudPanRight.addEventListener("click", () => {
        if (state.zoom === 1) {
            state.zoom = 1.25;
        }
        state.panX -= 90;
        applyCameraTransform();
    });
    dom.hudReset.addEventListener("click", resetCamera);
    dom.hudAudio.addEventListener("click", speakCurrentRoom);

    // Drag-to-pan sur la galerie
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    dom.viewport.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) {
            return;
        }
        isDragging = true;
        dragStartX = e.clientX - state.panX;
        dragStartY = e.clientY - state.panY;
    });
    window.addEventListener("pointermove", (e) => {
        if (!isDragging) {
            return;
        }
        state.panX = e.clientX - dragStartX;
        state.panY = e.clientY - dragStartY;
        applyCameraTransform();
    });
    window.addEventListener("pointerup", () => {
        isDragging = false;
    });

    // Actions principales
    dom.langBtn.addEventListener("click", () => {
        setLang(state.lang === "fr" ? "en" : "fr");
    });
    dom.comfortBtn.addEventListener("click", () => {
        state.comfort = !state.comfort;
        document.body.classList.toggle("comfort-mode", state.comfort);
        dom.comfortBtn.setAttribute("aria-pressed", String(state.comfort));
    });
    dom.themeBtn.addEventListener("click", () => {
        setTheme(state.theme === "dark" ? "light" : "dark");
    });
    dom.openMapBtn.addEventListener("click", openMapModal);
    dom.closeMapBtn.addEventListener("click", closeMapModal);
    dom.mapModal.addEventListener("click", (event) => {
        if (event.target === dom.mapModal) {
            closeMapModal();
        }
    });

    // Decathlon Caméléon
    dom.openDecathlonBtn.addEventListener("click", () => openDecathlonModal());
    dom.closeDecathlonBtn.addEventListener("click", closeDecathlonModal);
    dom.decathlonModal.addEventListener("click", (event) => {
        if (event.target === dom.decathlonModal) {
            closeDecathlonModal();
        }
    });
    dom.decathlonTabs.forEach((tab) => {
        tab.addEventListener("click", () => openDecathlonModal(tab.dataset.productId));
    });
    document.getElementById("btn-launch-decathlon-from-cartel")?.addEventListener("click", () => {
        const active = cartel.getActiveItem();
        cartel.close();
        openDecathlonModal(active?.decathlon_slug || "bike");
    });

    // Traversée & Quiz (Aeryn)
    dom.toggleCrossingBtn.addEventListener("click", () => {
        const nextHidden = !dom.crossingSlot.hidden;
        dom.crossingSlot.hidden = nextHidden;
        dom.toggleCrossingBtn.setAttribute("aria-expanded", String(!nextHidden));
    });
    dom.openQuizBtn.addEventListener("click", () => openQuiz());

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            cartel.close();
            closeMapModal();
            closeDecathlonModal();
        } else if (cartel.getActiveItem()) {
            if (event.key === "ArrowLeft") {
                cartel.cycle(-1);
            } else if (event.key === "ArrowRight") {
                cartel.cycle(1);
            }
        }
    });

    try {
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.register("/sw.js").catch(() => {});
        }
        await loadExternalTranslations(state.lang);
        await loadCrossingLang(state.lang).catch(() => {});
        onLangChange((nextLang) => {
            if (!state.syncingLang && nextLang !== state.lang) {
                setLang(nextLang, { syncCrossing: false });
            }
        });
        initNetwork();
        initCrossing();

        applyDomTranslations(document, state.lang);
        updateLangButton();

        const payload = await loadMuseumData();
        state.rooms = payload.rooms;
        state.items = payload.items;
        await renderRoom();
    } catch {
        dom.roomDesc.textContent = getTranslation("loadError", state.lang);
    }

    window.MuseumApp = {
        goToRoom,
        setLang,
        setTheme,
        openDecathlonModal,
        getState: () => ({
            currentRoomSlug: state.currentRoomSlug,
            lang: state.lang,
            theme: state.theme,
            comfort: state.comfort,
            zoom: state.zoom,
            visitedCount: state.visitedItems.size
        })
    };
}

if (typeof document !== "undefined") {
    initMuseumApp();
}
