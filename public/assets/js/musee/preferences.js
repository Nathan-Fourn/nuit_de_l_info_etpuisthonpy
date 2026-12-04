// Boutons d'affichage de l'en-tête : langue, mode nuit, mode confort.
import { getLang, loadLang, t } from "../i18n.js";

export function initPreferences({ langBtn, langFlag, langLabel, themeBtn, themeIcon, comfortBtn }) {
    let dark = false;
    let comfort = false;

    function renderThemeButton() {
        document.documentElement.dataset.theme = dark ? "dark" : "light";
        document.body.classList.toggle("theme-dark", dark);
        themeBtn.setAttribute("aria-pressed", String(dark));
        themeIcon.textContent = dark ? "☀️" : "🌙";
        themeBtn.querySelector("[data-i18n]").textContent = t(dark ? "themeButtonDay" : "themeButton");
    }

    function renderLangButton() {
        const fr = getLang() === "fr";
        langFlag.textContent = fr ? "🇫🇷" : "🇬🇧";
        langLabel.textContent = fr ? "FR → EN" : "EN → FR";
        langBtn.setAttribute("aria-label", t(fr ? "toggleLangToEn" : "toggleLangToFr"));
    }

    langBtn.addEventListener("click", () => loadLang(getLang() === "fr" ? "en" : "fr"));
    themeBtn.addEventListener("click", () => {
        dark = !dark;
        renderThemeButton();
    });
    comfortBtn.addEventListener("click", () => {
        comfort = !comfort;
        document.body.classList.toggle("comfort-mode", comfort);
        comfortBtn.setAttribute("aria-pressed", String(comfort));
    });

    // Le passage dans le tunnel (défi Traversée) active aussi le mode nuit.
    new MutationObserver(() => {
        const bodyDark = document.body.classList.contains("theme-dark");
        if (bodyDark !== dark) {
            dark = bodyDark;
            renderThemeButton();
        }
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

    return {
        refresh() {
            renderLangButton();
            renderThemeButton();
        }
    };
}
