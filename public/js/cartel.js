import { getLocalizedField, getTranslation } from "./i18n.js";

export function getAdjacentItem(items, currentItemId, direction) {
    if (!Array.isArray(items) || items.length === 0) {
        return null;
    }
    const index = items.findIndex((item) => item.id === currentItemId);
    if (index === -1) {
        return items[0];
    }
    const nextIndex = (index + direction + items.length) % items.length;
    return items[nextIndex];
}

export function createCartelController(elements, callbacks) {
    let activeItem = null;
    let lastTriggerEl = null;

    function render(item, lang, roomItems) {
        if (!item) {
            return;
        }
        activeItem = item;
        elements.year.textContent = String(item.year ?? "");
        elements.category.textContent = getLocalizedField(item, "category", lang);
        if (elements.position && Array.isArray(roomItems) && roomItems.length > 0) {
            const idx = roomItems.findIndex((entry) => entry.id === item.id);
            elements.position.textContent = `${idx + 1} / ${roomItems.length}`;
        }
        elements.title.textContent = getLocalizedField(item, "title", lang);
        elements.inventor.textContent = item.inventor ?? "";
        elements.summary.textContent = getLocalizedField(item, "summary", lang);
        elements.humor.textContent = getLocalizedField(item, "humor", lang);

        if (elements.decathlonCta) {
            elements.decathlonCta.hidden = !item.decathlon_slug;
        }

        const hasMultiple = Array.isArray(roomItems) && roomItems.length > 1;
        elements.prevBtn.disabled = !hasMultiple;
        elements.nextBtn.disabled = !hasMultiple;
        elements.closeBtn.setAttribute("aria-label", getTranslation("closeCartel", lang));
    }

    function open(item, lang, roomItems, triggerEl = null) {
        lastTriggerEl = triggerEl;
        render(item, lang, roomItems);
        elements.modal.hidden = false;
        elements.closeBtn.focus();
    }

    function close() {
        if (elements.modal.hidden) {
            return;
        }
        elements.modal.hidden = true;
        activeItem = null;
        if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
            lastTriggerEl.focus();
        }
    }

    function cycle(direction) {
        if (activeItem) {
            callbacks.onCycle(direction, activeItem.id);
        }
    }

    function getActiveItem() {
        return activeItem;
    }

    elements.closeBtn.addEventListener("click", close);
    elements.modal.addEventListener("click", (event) => {
        if (event.target === elements.modal) {
            close();
        }
    });
    elements.prevBtn.addEventListener("click", () => cycle(-1));
    elements.nextBtn.addEventListener("click", () => cycle(1));

    return { open, close, render, cycle, getActiveItem };
}
