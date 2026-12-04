// Point d'entrée du musée : charge les données et branche les modules entre eux.
import { getLang, loadLang, localized, normalizeLang, onLangChange, t } from "../i18n.js";
import { initNetwork } from "../network.js";
import { initCrossing } from "../crossing/crossing.js";
import { openQuiz } from "../quiz/quiz.js";
import { mountProduct } from "../products/renderer.js";
import { loadMuseumData } from "./api.js";
import { createCartelController, getAdjacentItem } from "./cartel.js";
import { createModal } from "./modal.js";
import { findRoomBySlug } from "./navigation.js";
import { initPreferences } from "./preferences.js";
import { createRoomView } from "./room.js";

const $ = (id) => document.getElementById(id);

/** Historique du fil d'Ariane : revenir au hall le réinitialise, revenir en arrière le coupe. */
function nextTrail(trail, slug) {
    if (slug === "hall") return ["hall"];
    const i = trail.indexOf(slug);
    return i === -1 ? [...trail, slug] : trail.slice(0, i + 1);
}

/** Garde l'adresse à jour pour pouvoir partager un lien vers une salle (?room=sport&lang=en). */
function updateUrl(room, lang) {
    const url = new URL(window.location.href);
    url.searchParams.set("room", room);
    url.searchParams.set("lang", lang);
    window.history.replaceState({}, "", url);
}

function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getLang() === "en" ? "en-US" : "fr-FR";
    window.speechSynthesis.speak(utterance);
}

async function start() {
    const params = new URLSearchParams(window.location.search);
    const room = params.get("room") || "hall";
    const state = {
        rooms: [],
        items: [],
        currentRoomSlug: room,
        trail: room === "hall" ? ["hall"] : ["hall", room],
        visitedItems: new Set(),
        activeProductId: "socks"
    };

    const dom = {
        breadcrumb: $("breadcrumb"),
        roomCounter: $("room-counter"),
        globalProgressText: $("global-progress-text"),
        globalProgressFill: $("global-progress-fill"),
        roomTitle: $("room-title"),
        roomDesc: $("room-description"),
        viewport: $("room-viewport"),
        scene: $("room-scene"),
        doorsBar: $("room-doors-bar"),
        mapBlueprint: $("map-blueprint-wrap"),
        mapGrid: $("museum-map-grid")
    };

    const preferences = initPreferences({
        langBtn: $("btn-toggle-lang"),
        langFlag: $("lang-flag"),
        langLabel: $("lang-label"),
        themeBtn: $("btn-theme"),
        themeIcon: $("theme-icon"),
        comfortBtn: $("btn-comfort")
    });

    // --- Fenêtres : plan, Decathlon, cartel ---
    const mapModal = createModal($("museum-map-modal"), {
        openButton: $("btn-open-map"),
        closeButton: $("btn-close-map"),
        onOpen: () => roomView.renderMap()
    });

    const decathlonTabs = document.querySelectorAll(".decathlon-tab");
    const showProduct = (id = state.activeProductId) => {
        state.activeProductId = id;
        decathlonTabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.productId === id));
        return mountProduct(id, $("decathlon-product-root"));
    };
    const decathlonModal = createModal($("decathlon-modal"), {
        openButton: $("btn-open-decathlon"),
        closeButton: $("btn-close-decathlon"),
        onOpen: showProduct
    });
    decathlonTabs.forEach((tab) => tab.addEventListener("click", () => showProduct(tab.dataset.productId)));

    const cartel = createCartelController(
        {
            modal: $("cartel-modal"),
            year: $("cartel-year"),
            category: $("cartel-category"),
            position: $("cartel-position"),
            art: $("cartel-art"),
            title: $("cartel-title"),
            inventor: $("cartel-inventor"),
            summary: $("cartel-summary"),
            humor: $("cartel-humor"),
            decathlonCta: $("cartel-decathlon-cta"),
            prevBtn: $("btn-prev-item"),
            nextBtn: $("btn-next-item"),
            closeBtn: $("btn-close-cartel")
        },
        {
            onCycle(direction, currentId) {
                const items = roomView.currentItems();
                const next = getAdjacentItem(items, currentId, direction);
                if (next) {
                    roomView.scene.lookAt(next.place);
                    roomView.markVisited(next);
                    cartel.render(next, items);
                }
            }
        }
    );
    $("btn-launch-decathlon-from-cartel").addEventListener("click", () => {
        const item = cartel.getActiveItem();
        cartel.close();
        decathlonModal.open(item?.decathlon_slug || "bike");
    });

    // --- Salle ---
    const roomView = createRoomView(dom, state, {
        goToRoom,
        openItem(item, roomItems, btn) {
            if (item.decathlon_slug) decathlonModal.open(item.decathlon_slug);
            else cartel.open(item, roomItems, btn);
        }
    });

    async function goToRoom(slug) {
        cartel.close();
        mapModal.close();
        state.trail = nextTrail(state.trail, slug);
        state.currentRoomSlug = slug;
        await roomView.render();
        updateUrl(state.currentRoomSlug, getLang());
    }

    // --- Contrôles de la visite ---
    const sceneCtl = roomView.scene;
    $("hud-zoom-in").addEventListener("click", () => sceneCtl.walk(140));
    $("hud-zoom-out").addEventListener("click", () => sceneCtl.walk(-140));
    $("hud-pan-left").addEventListener("click", () => sceneCtl.turn(-20));
    $("hud-pan-right").addEventListener("click", () => sceneCtl.turn(20));
    $("hud-reset").addEventListener("click", () => sceneCtl.reset());

    $("hud-audio").addEventListener("click", () => {
        const current = roomView.currentRoom();
        if (current) speak(`${localized(current, "name")}. ${localized(current, "description")}`);
    });

    // --- Traversée sous la Manche ---
    const crossingSlot = $("traversee-slot");
    $("btn-toggle-crossing").addEventListener("click", (e) => {
        crossingSlot.hidden = !crossingSlot.hidden;
        e.currentTarget.setAttribute("aria-expanded", String(!crossingSlot.hidden));
    });
    $("btn-open-quiz").addEventListener("click", () => openQuiz());

    // --- Clavier ---
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            cartel.close();
            mapModal.close();
            decathlonModal.close();
        } else if (cartel.getActiveItem() && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
            cartel.cycle(e.key === "ArrowLeft" ? -1 : 1);
        } else if (document.activeElement?.closest?.("#room-viewport")) {
            const moves = { ArrowLeft: () => sceneCtl.turn(-12), ArrowRight: () => sceneCtl.turn(12), ArrowUp: () => sceneCtl.walk(100), ArrowDown: () => sceneCtl.walk(-100) };
            if (moves[e.key]) {
                e.preventDefault();
                moves[e.key]();
            }
        }
    });

    // --- Changement de langue (bouton, ou contrôle britannique de la Traversée) ---
    onLangChange((lang) => {
        preferences.refresh();
        roomView.renderTexts();
        updateUrl(state.currentRoomSlug, lang);
        if (decathlonModal.isOpen()) showProduct();
        const item = cartel.getActiveItem();
        if (item) cartel.render(item, roomView.currentItems());
    });

    // --- Démarrage ---
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    initNetwork();
    initCrossing();
    try {
        const data = await loadMuseumData();
        state.rooms = data.rooms;
        state.items = data.items;
        if (findRoomBySlug(state.rooms, room)?.slug !== room) {
            state.currentRoomSlug = "hall";
            state.trail = ["hall"];
        }
        await loadLang(normalizeLang(params.get("lang")));
        await roomView.render();
        updateUrl(state.currentRoomSlug, getLang());
    } catch {
        dom.roomDesc.textContent = t("loadError");
    }
}

start();
