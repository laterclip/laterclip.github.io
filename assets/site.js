// LaterClip site script: picks the language and fills the contact email.
// Language order: ?lang=en|zh-Hans|zh-Hant  →  the browser's languages  →  English.

const CONTACT_EMAIL = "laterclip@icloud.com";

(function () {
  const supported = ["en", "zh-Hans", "zh-Hant"];

  function fromBrowser() {
    for (const raw of navigator.languages || [navigator.language || "en"]) {
      const tag = raw.toLowerCase();
      if (!tag.startsWith("zh")) { if (tag.startsWith("en")) return "en"; continue; }
      // Traditional: zh-Hant, or Taiwan / Hong Kong / Macau without a script tag
      if (tag.includes("hant") || /-(tw|hk|mo)\b/.test(tag)) return "zh-Hant";
      return "zh-Hans";
    }
    return "en";
  }

  function apply(lang) {
    const html = document.documentElement;
    html.classList.add("js");
    supported.forEach(l => html.classList.remove("lang-" + l));
    html.classList.add("lang-" + lang);
    html.lang = lang;
    document.querySelectorAll(".langs a").forEach(a => a.classList.toggle("on", a.dataset.set === lang));
    // Internal links keep the chosen language
    document.querySelectorAll("a[data-keep-lang]").forEach(a => {
      const url = new URL(a.getAttribute("href"), location.href);
      url.searchParams.set("lang", lang);
      a.href = url.pathname + url.search;
    });
    const title = document.querySelector('meta[name="title-' + lang + '"]');
    if (title) document.title = title.content;
  }

  const param = new URLSearchParams(location.search).get("lang");
  const lang = supported.includes(param) ? param : fromBrowser();
  apply(lang);

  document.addEventListener("DOMContentLoaded", () => {
    apply(lang);
    document.querySelectorAll(".langs a").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const url = new URL(location.href);
      url.searchParams.set("lang", a.dataset.set);
      history.replaceState(null, "", url);
      apply(a.dataset.set);
    }));
    document.querySelectorAll("[data-email]").forEach(el => {
      if (CONTACT_EMAIL) {
        const a = document.createElement("a");
        a.href = "mailto:" + CONTACT_EMAIL + "?subject=LaterClip";
        a.textContent = CONTACT_EMAIL;
        el.replaceChildren(a);
      }
    });
    const year = document.querySelector("[data-year]");
    if (year) year.textContent = new Date().getFullYear();
  });
})();
