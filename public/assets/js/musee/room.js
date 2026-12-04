// Affichage d'une salle : décor SVG, balises des œuvres, portes, fil d'Ariane, compteurs et plan.
import { localized, t } from "../i18n.js";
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

const svgCache = new Map();

async function loadSvg(path) {
    if (!svgCache.has(path)) {
        const res = await fetch(path);
        if (!res.ok) throw new Error(`SVG introuvable : ${path}`);
        const svg = new DOMParser().parseFromString(await res.text(), "image/svg+xml").documentElement;
        if (svg.nodeName.toLowerCase() !== "svg") throw new Error(`SVG invalide : ${path}`);
        svgCache.set(path, svg);
    }
    return svgCache.get(path).cloneNode(true);
}

function createItemHotspot(item, index, visited, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hotspot hotspot--item";
    btn.classList.toggle("is-visited", visited);
    const pos = toPercentCoords(item.x, item.y);
    btn.style.left = pos.left;
    btn.style.top = pos.top;

    const badge = document.createElement("span");
    badge.textContent = visited ? "✓" : item.decathlon_slug ? "⚡" : String(index + 1);

    const title = localized(item, "title");
    const tooltip = document.createElement("span");
    tooltip.className = "hotspot-tooltip";
    tooltip.setAttribute("aria-hidden", "true");
    tooltip.textContent = `${title} (${item.year})`;

    btn.append(badge, tooltip);
    btn.setAttribute("aria-label", `${t("inspectPrefix")} ${title}`);
    btn.addEventListener("click", () => onClick(btn));
    return btn;
}

function createDoorHotspot(door, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hotspot hotspot--door";
    const pos = toPercentCoords(door.x, door.y);
    btn.style.top = pos.top;
    // Les portes au bord du décor sont collées au bord pour ne pas être rognées.
    if (door.x <= 200) {
        btn.classList.add("hotspot--door-left");
        btn.style.left = "1.5%";
    } else if (door.x >= 1000) {
        btn.classList.add("hotspot--door-right");
        btn.style.right = "1.5%";
    } else {
        btn.style.left = pos.left;
    }
    const label = localized(door, "label") || door.target;
    btn.textContent = `▲ ${label}`;
    btn.setAttribute("aria-label", `${t("enterDoorPrefix")} ${label}`);
    btn.addEventListener("click", onClick);
    return btn;
}

/**
 * @param dom    éléments de la page
 * @param state  { rooms, items, currentRoomSlug, trail, visitedItems }
 * @param actions { goToRoom(slug), openItem(item, roomItems, triggerBtn) }
 */
export function createRoomView(dom, state, actions) {
    const currentRoom = () => findRoomBySlug(state.rooms, state.currentRoomSlug);
    const currentItems = () => getItemsForRoom(state.items, state.currentRoomSlug);

    function renderCounters() {
        const items = currentItems();
        const seenHere = items.filter((item) => state.visitedItems.has(item.id)).length;
        dom.roomCounter.textContent = `${seenHere} / ${items.length} ${t("itemsObserved")}`;

        const total = state.items.length;
        const seen = state.visitedItems.size;
        dom.globalProgressText.textContent = `${seen} / ${total} ${t("globalProgressSuffix")}`;
        dom.globalProgressFill.style.width = `${total ? Math.round((seen / total) * 100) : 0}%`;
    }

    function renderHotspots() {
        const room = currentRoom();
        if (!room) return;
        const items = currentItems();
        const buttons = items.map((item, i) =>
            createItemHotspot(item, i, state.visitedItems.has(item.id), (btn) => {
                markVisited(item);
                actions.openItem(item, items, btn);
            })
        );
        const doors = (room.doors ?? []).map((door) => createDoorHotspot(door, () => actions.goToRoom(door.target)));
        dom.hotspots.replaceChildren(...buttons, ...doors);
    }

    function renderMap() {
        const select = (slug) => actions.goToRoom(slug);
        renderMuseumBlueprint(dom.mapBlueprint, state.rooms, state.items, state.visitedItems, state.currentRoomSlug, select);
        renderMuseumMap(dom.mapGrid, state.rooms, state.currentRoomSlug, select, state.items, state.visitedItems);
    }

    function markVisited(item) {
        state.visitedItems.add(item.id);
        renderHotspots();
        renderCounters();
    }

    /** Textes seulement (changement de langue) : le décor SVG ne bouge pas. */
    function renderTexts() {
        const room = currentRoom();
        if (!room) return;
        dom.roomTitle.textContent = localized(room, "name");
        dom.roomDesc.textContent = localized(room, "description");
        renderBreadcrumb(dom.breadcrumb, buildBreadcrumbTrail(state.trail, state.rooms), actions.goToRoom);
        renderDoorsBar(dom.doorsBar, room, actions.goToRoom);
        renderMap();
        renderHotspots();
        renderCounters();
    }

    /** Salle complète : textes + décor SVG avec un petit fondu. */
    async function render() {
        const room = currentRoom();
        if (!room) return;
        state.currentRoomSlug = room.slug;
        renderTexts();
        dom.viewport.classList.add("is-transitioning");
        try {
            dom.svgContainer.replaceChildren(await loadSvg(room.svg));
        } catch {
            dom.svgContainer.replaceChildren();
        } finally {
            requestAnimationFrame(() => dom.viewport.classList.remove("is-transitioning"));
        }
    }

    return { render, renderTexts, renderMap, markVisited, currentRoom, currentItems };
}
