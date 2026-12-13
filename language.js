(function () {
  "use strict";

  const BASE_URL = "https://semyon-git-hub.github.io/pocketfinanceai/";
  const LANGUAGE_STORAGE_KEY = "pocketfinance-language";
  const MOBILE_CSS_URL = BASE_URL + "mobile-menu.css?v=20261213";

  const PAGES = {
    en: {
      home: "index.html",
      cases: "use-cases.html",
      updates: "updates.html",
      faq: "faq.html"
    },
    ru: {
      home: "ru.html",
      cases: "ru-cases.html",
      updates: "ru-updates.html",
      faq: "ru-faq.html"
    }
  };

  function getPageTarget(label, href) {
    const text = (label || "").trim().toLowerCase();

    if (text.includes("use cases") || text.includes("use-cases") ||
        text.includes("кейc") || text.includes("кейс")) {
      return "cases";
    }
    if (text.includes("updates") || text.includes("обновлен")) {
      return "updates";
    }
    if (text.includes("faq") || text.includes("чаво") || text.includes("вопрос")) {
      return "faq";
    }
    if (text === "home" || text.includes("home") ||
        text.includes("главная") || text.includes("дом")) {
      return "home";
    }

    // Fallback: determine the destination from the existing link URL.
    try {
      const path = new URL(href, BASE_URL).pathname.toLowerCase();
      if (path.includes("cases")) return "cases";
      if (path.includes("updates")) return "updates";
      if (path.includes("faq")) return "faq";
      if (path.endsWith("/") || path.endsWith("index.html") || path.endsWith("ru.html")) {
        return "home";
      }
    } catch (error) {
      // Leave links that cannot be identified unchanged.
    }

    return null;
  }

  function getLinkLanguage(label, href) {
    const text = label || "";
    if (/[А-Яа-яЁё]/.test(text)) return "ru";

    try {
      const path = new URL(href, BASE_URL).pathname.toLowerCase();
      if (/\/ru(?:-|\.html|\/)/.test(path) || path.endsWith("/ru.html")) {
        return "ru";
      }
    } catch (error) {
      // English is the safe default for the English-labelled links.
    }

    return "en";
  }

  function loadMobileStyles() {
    if (document.querySelector('link[data-pocketfinance-mobile-menu="true"]')) return;

    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = MOBILE_CSS_URL;
    stylesheet.setAttribute("data-pocketfinance-mobile-menu", "true");
    document.head.appendChild(stylesheet);
  }

  function prepareNavigation() {
    const currentFile = location.pathname.split("/").pop() || "index.html";
    const currentLanguage = currentFile.toLowerCase().startsWith("ru") ? "ru" : "en";

    // Keep the language preference in sync with the actual page being viewed.
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, currentLanguage);
    } catch (error) {
      // Navigation works even when browser storage is unavailable.
    }

    document.querySelectorAll('nav[data-hook="menu-root"]').forEach(function (nav) {
      const menu = nav.closest(".menu");
      const presetWrapper = menu ? menu.closest(".wix-presets-wrapper") : null;

      if (menu) menu.classList.add("pf-mobile-menu");
      if (presetWrapper) {
        presetWrapper.classList.add("pf-mobile-menu-wrapper");
        if (presetWrapper.parentElement) {
          presetWrapper.parentElement.classList.add("pf-mobile-header-grid");
        }
      }

      nav.querySelectorAll('li[data-part="menu-item"] a[data-part="menu-item-link"]').forEach(function (link) {
        const labelElement = link.querySelector('[data-part="label"]');
        const label = labelElement ? labelElement.textContent : link.textContent;
        const target = getPageTarget(label, link.getAttribute("href") || "");
        if (!target) return;

        const language = getLinkLanguage(label, link.getAttribute("href") || "");
        link.href = new URL(PAGES[language][target], BASE_URL).href;
      });
    });
  }

  loadMobileStyles();
  prepareNavigation();
})();
