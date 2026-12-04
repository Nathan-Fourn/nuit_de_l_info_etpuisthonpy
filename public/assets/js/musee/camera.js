// Caméra de la salle : zoom, déplacement aux boutons et glisser à la souris / au doigt.

const ZOOM_STEP = 0.25;
const ZOOM_MAX = 2.2;
const PAN_STEP = 90;

export function createCamera({ viewport, camera, buttons }) {
    const view = { zoom: 1, x: 0, y: 0 };

    function apply() {
        // On limite le déplacement pour ne jamais perdre la salle de vue.
        const maxPan = Math.max(0, (view.zoom - 1) * 180 + 40);
        view.x = Math.max(-maxPan, Math.min(maxPan, view.x));
        view.y = Math.max(-maxPan * 0.55, Math.min(maxPan * 0.55, view.y));
        camera.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`;
    }

    function zoomBy(delta) {
        view.zoom = Math.min(ZOOM_MAX, Math.max(1, Number((view.zoom + delta).toFixed(2))));
        apply();
    }

    function panBy(dx) {
        if (view.zoom === 1) view.zoom = 1 + ZOOM_STEP; // sans zoom, rien à déplacer
        view.x += dx;
        apply();
    }

    function reset() {
        view.zoom = 1;
        view.x = 0;
        view.y = 0;
        apply();
    }

    buttons.zoomIn.addEventListener("click", () => zoomBy(ZOOM_STEP));
    buttons.zoomOut.addEventListener("click", () => zoomBy(-ZOOM_STEP));
    buttons.left.addEventListener("click", () => panBy(PAN_STEP));
    buttons.right.addEventListener("click", () => panBy(-PAN_STEP));
    buttons.reset.addEventListener("click", reset);

    // Glisser pour se déplacer (sauf si on clique sur un bouton de la salle).
    let drag = null;
    viewport.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        drag = { x: e.clientX - view.x, y: e.clientY - view.y };
    });
    window.addEventListener("pointermove", (e) => {
        if (!drag) return;
        view.x = e.clientX - drag.x;
        view.y = e.clientY - drag.y;
        apply();
    });
    window.addEventListener("pointerup", () => {
        drag = null;
    });

    return { reset, getZoom: () => view.zoom };
}
