import { getLocalizedField, getTranslation } from "./i18n.js";

export const SVG_WIDTH = 1200;
export const SVG_HEIGHT = 700;
const SVG_NS = "http://www.w3.org/2000/svg";

const MAP_LAYOUT = {
    sport: { x: 260, y: 20, w: 200, h: 82, color: "#10b981" },
    embarquement: { x: 20, y: 135, w: 200, h: 82, color: "#0284c7" },
    hall: { x: 260, y: 155, w: 200, h: 82, color: "#c28e2d" },
    automobile: { x: 500, y: 135, w: 200, h: 82, color: "#ef4444" }
};

const MAP_CORRIDORS = [
    [360, 102, 360, 155],
    [220, 176, 260, 192],
    [460, 192, 500, 176],
    [120, 135, 260, 62],
    [600, 135, 460, 62]
];

export function findRoomBySlug(rooms, slug) {
    if (!Array.isArray(rooms) || rooms.length === 0) {
        return null;
    }
    return rooms.find((room) => room.slug === slug) ?? rooms[0];
}

export function getItemsForRoom(items, roomSlug) {
    if (!Array.isArray(items)) {
        return [];
    }
    return items.filter((item) => item.room_slug === roomSlug);
}

export function getRoomVisitedStats(items, roomSlug, visitedSet) {
    const roomItems = getItemsForRoom(items, roomSlug);
    const visitedCount = roomItems.filter((item) => visitedSet?.has(item.id)).length;
    return { visitedCount, totalCount: roomItems.length };
}

export function toPercentCoords(x, y, width = SVG_WIDTH, height = SVG_HEIGHT) {
    const safeX = Number.isFinite(x) ? x : width / 2;
    const safeY = Number.isFinite(y) ? y : height / 2;
    const leftPercent = Math.max(4, Math.min(96, (safeX / width) * 100));
    const topPercent = Math.max(6, Math.min(94, (safeY / height) * 100));
    return {
        left: `${leftPercent.toFixed(2)}%`,
        top: `${topPercent.toFixed(2)}%`
    };
}

export function buildBreadcrumbTrail(historySlugs, rooms, lang) {
    const trail = Array.isArray(historySlugs) && historySlugs.length > 0 ? historySlugs : ["hall"];
    return trail.map((slug, index) => {
        const room = findRoomBySlug(rooms, slug);
        const label = room ? getLocalizedField(room, "name", lang) : slug;
        return {
            slug,
            label,
            isCurrent: index === trail.length - 1
        };
    });
}

export function renderBreadcrumb(container, trail, onNavigate) {
    if (!container) {
        return;
    }
    container.replaceChildren();
    trail.forEach((step, index) => {
        if (index > 0) {
            const sep = document.createElement("span");
            sep.className = "breadcrumb-sep";
            sep.setAttribute("aria-hidden", "true");
            sep.textContent = "›";
            container.appendChild(sep);
        }

        if (step.isCurrent) {
            const current = document.createElement("span");
            current.className = "breadcrumb-current";
            current.setAttribute("aria-current", "page");
            current.textContent = step.label;
            container.appendChild(current);
        } else {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "breadcrumb-link";
            btn.textContent = step.label;
            btn.addEventListener("click", () => onNavigate(step.slug));
            container.appendChild(btn);
        }
    });
}

export function renderDoorsBar(container, room, lang, onNavigate) {
    if (!container) {
        return;
    }
    container.replaceChildren();
    const doors = Array.isArray(room?.doors) ? room.doors : [];
    if (doors.length === 0) {
        return;
    }

    const label = document.createElement("span");
    label.className = "doors-bar-label";
    label.textContent = getTranslation("doorsBarLabel", lang);
    container.appendChild(label);

    for (const door of doors) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-secondary";
        const doorText = getLocalizedField(door, "label", lang) || door.target;
        btn.textContent = `🚪 ${doorText}`;
        btn.addEventListener("click", () => onNavigate(door.target));
        container.appendChild(btn);
    }
}

function createSvgElement(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
        el.setAttribute(key, String(value));
    }
    return el;
}

export function renderMuseumBlueprint(
    container,
    rooms,
    items,
    visitedSet,
    currentSlug,
    lang,
    onSelectRoom
) {
    if (!container) {
        return;
    }
    container.replaceChildren();

    const svg = createSvgElement("svg", {
        viewBox: "0 0 720 260",
        class: "map-blueprint-svg",
        role: "img",
        "aria-label": getTranslation("mapTitle", lang)
    });

    for (const [x1, y1, x2, y2] of MAP_CORRIDORS) {
        svg.appendChild(
            createSvgElement("line", {
                x1,
                y1,
                x2,
                y2,
                stroke: "#94a3b8",
                "stroke-width": 4,
                "stroke-dasharray": "6 4"
            })
        );
    }

    for (const room of rooms) {
        const box = MAP_LAYOUT[room.slug];
        if (!box) {
            continue;
        }
        const isCurrent = room.slug === currentSlug;
        const stats = getRoomVisitedStats(items, room.slug, visitedSet);

        const group = createSvgElement("g", { class: "map-node" });
        group.appendChild(
            createSvgElement("rect", {
                x: box.x,
                y: box.y,
                width: box.w,
                height: box.h,
                rx: 12,
                fill: isCurrent ? "#fef3c7" : "#ffffff",
                stroke: isCurrent ? "#d97706" : box.color,
                "stroke-width": isCurrent ? 3.5 : 2.5
            })
        );

        const titleText = createSvgElement("text", {
            x: box.x + box.w / 2,
            y: box.y + 34,
            "text-anchor": "middle",
            fill: "#0f172a",
            "font-family": "Georgia, serif",
            "font-size": "14",
            "font-weight": "700"
        });
        titleText.textContent = getLocalizedField(room, "name", lang);
        group.appendChild(titleText);

        const statusText = createSvgElement("text", {
            x: box.x + box.w / 2,
            y: box.y + 58,
            "text-anchor": "middle",
            fill: isCurrent ? "#b45309" : "#475569",
            "font-family": "system-ui, sans-serif",
            "font-size": "12",
            "font-weight": "700"
        });
        statusText.textContent = isCurrent
            ? `📍 ${getTranslation("currentRoomBadge", lang)} · ${stats.visitedCount}/${stats.totalCount}`
            : `${stats.visitedCount}/${stats.totalCount} ${getTranslation("itemsObservedShort", lang)}`;
        group.appendChild(statusText);

        group.addEventListener("click", () => onSelectRoom(room.slug));
        svg.appendChild(group);
    }

    container.appendChild(svg);
}

export function renderMuseumMap(
    container,
    rooms,
    currentSlug,
    lang,
    onSelectRoom,
    items = [],
    visitedSet = new Set()
) {
    if (!container) {
        return;
    }
    container.replaceChildren();
    for (const room of rooms) {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "map-room-tile";
        const isCurrent = room.slug === currentSlug;
        if (isCurrent) {
            tile.classList.add("is-current");
            tile.setAttribute("aria-current", "location");
        }

        const topRow = document.createElement("span");
        topRow.className = "map-room-top";

        if (isCurrent) {
            const badge = document.createElement("span");
            badge.className = "map-room-badge";
            badge.textContent = `📍 ${getTranslation("currentRoomBadge", lang)}`;
            topRow.appendChild(badge);
        }

        const stats = getRoomVisitedStats(items, room.slug, visitedSet);
        if (stats.totalCount > 0) {
            const prog = document.createElement("span");
            prog.className = "map-room-progress";
            prog.textContent = `${stats.visitedCount}/${stats.totalCount}`;
            topRow.appendChild(prog);
        }
        if (topRow.childNodes.length > 0) {
            tile.appendChild(topRow);
        }

        const nameEl = document.createElement("span");
        nameEl.className = "map-room-name";
        nameEl.textContent = getLocalizedField(room, "name", lang);
        tile.appendChild(nameEl);

        const descEl = document.createElement("span");
        descEl.className = "map-room-desc";
        descEl.textContent = getLocalizedField(room, "description", lang);
        tile.appendChild(descEl);

        tile.addEventListener("click", () => onSelectRoom(room.slug));
        container.appendChild(tile);
    }
}
