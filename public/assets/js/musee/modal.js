// Fenêtre modale simple : ouverture, fermeture (bouton, clic sur le fond) et retour du focus.

export function createModal(modal, { openButton, closeButton, onOpen } = {}) {
    function open(...args) {
        modal.hidden = false;
        onOpen?.(...args);
        closeButton?.focus();
    }

    function close() {
        if (modal.hidden) return;
        modal.hidden = true;
        openButton?.focus();
    }

    openButton?.addEventListener("click", () => open());
    closeButton?.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) close();
    });

    return { open, close, isOpen: () => !modal.hidden };
}
