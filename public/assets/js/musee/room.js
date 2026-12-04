// Affichage d'une salle : scène en perspective, fil d'Ariane, portes, compteurs et plan.
import { localized, t } from "../i18n.js";
import {
    buildBreadcrumbTrail,
    findRoomBySlug,
    getItemsForRoom,
    renderBreadcrumb,
    renderDoorsBar,
    renderMuseumBlueprint,
    renderMuseumMap
} from "./navigation.js";
import { createScene } from "./scene.js";

const FOCUS_DELAY = 750; // le temps que la caméra s'approche de l'œuvre

/**
 * @param dom     éléments de la page
 * @param state   { rooms, items, currentRoomSlug, trail, visitedItems }
 * @param actions { goToRoom(slug), openItem(item, roomItems, triggerBtn) }
 */
export function createRoomView(dom, state, actions) {
    const currentRoom = () => findRoomBySlug(state.rooms, state.currentRoomSlug);
    const currentItems = () => getItemsForRoom(state.items, state.currentRoomSlug);

    const scene = createScene(dom.scene, {
        goToRoom: (slug) => actions.goToRoom(slug),
        openItem(item, btn) {
            scene.lookAt(item.place);
            markVisited(item, { rebuild: false });
            setTimeout(() => actions.openItem(item, currentItems(), btn), FOCUS_DELAY);
        }
    });

    function renderCounters() {
        const items = currentItems();
        const seenHere = items.filter((item) => state.visitedItems.has(item.id)).length;
        dom.roomCounter.textContent = `${seenHere} / ${items.length} ${t("itemsObserved")}`;

        const total = state.items.length;
        const seen = state.visitedItems.size;
        dom.globalProgressText.textContent = `${seen} / ${total} ${t("globalProgressSuffix")}`;
        dom.globalProgressFill.style.width = `${total ? Math.round((seen / total) * 100) : 0}%`;
    }

    function renderMap() {
        const select = (slug) => actions.goToRoom(slug);
        renderMuseumBlueprint(dom.mapBlueprint, state.rooms, state.items, state.visitedItems, state.currentRoomSlug, select);
        renderMuseumMap(dom.mapGrid, state.rooms, state.currentRoomSlug, select, state.items, state.visitedItems);
    }

    function markVisited(item) {
        state.visitedItems.add(item.id);
        renderCounters();
    }

    /** Textes de la page autour de la scène (changement de langue, nouvelle salle). */
    function renderTexts() {
        const room = currentRoom();
        if (!room) return;
        dom.roomTitle.textContent = localized(room, "name");
        dom.roomDesc.textContent = localized(room, "description");
        renderBreadcrumb(dom.breadcrumb, buildBreadcrumbTrail(state.trail, state.rooms), actions.goToRoom);
        renderDoorsBar(dom.doorsBar, room, actions.goToRoom);
        renderMap();
        renderCounters();
    }

    /** Reconstruit la scène (les étiquettes des œuvres changent avec la langue). */
    function rebuildScene() {
        const room = currentRoom();
        if (room) scene.build(room, currentItems(), state.visitedItems);
    }

    /** Entrée dans une salle, avec un fondu. */
    async function render() {
        const room = currentRoom();
        if (!room) return;
        state.currentRoomSlug = room.slug;
        dom.viewport.classList.add("is-transitioning");
        await new Promise((r) => setTimeout(r, 250));
        renderTexts();
        rebuildScene();
        requestAnimationFrame(() => dom.viewport.classList.remove("is-transitioning"));
    }

    return {
        render,
        renderTexts: () => {
            renderTexts();
            rebuildScene();
        },
        renderMap,
        markVisited,
        currentRoom,
        currentItems,
        scene
    };
}
