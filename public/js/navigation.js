import { getLocalizedField, getTranslation } from "./i18n.js";

export const SVG_WIDTH = 1200;
export const SVG_HEIGHT = 700;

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

export function renderMuseumMap(container, rooms, currentSlug, lang, onSelectRoom) {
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

        if (isCurrent) {
            const badge = document.createElement("span");
            badge.className = "map-room-badge";
            badge.textContent = getTranslation("currentRoomBadge", lang);
            tile.appendChild(badge);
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
