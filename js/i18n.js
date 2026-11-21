// Language switching (TR / EN).
// Elements with data-i18n="key.path" get their text from /i18n/<lang>.json.
(function () {
  const SUPPORTED = ["tr", "en"];
  const STORAGE_KEY = "sautenis-lang";
  let dict = {};
  let lang = "tr";
  let loaded = false;

  function readStored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  }
  function store(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch { /* private mode etc. */ }
  }

  function initialLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (SUPPORTED.includes(fromUrl)) return fromUrl;
    const stored = readStored();
    return SUPPORTED.includes(stored) ? stored : "tr";
  }

  function t(key) {
    const value = key.split(".").reduce((obj, part) => (obj ? obj[part] : undefined), dict);
    return typeof value === "string" ? value : key;
  }

  function apply(root = document) {
    if (!loaded) return; // the first setLang() applies everything once the file is in
    root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    root.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    if (root === document) {
      document.documentElement.lang = lang;
      document.querySelectorAll("[data-set-lang]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.setLang === lang));
      });
      if (document.body.dataset.titleKey) document.title = t(document.body.dataset.titleKey);
    }
  }

  async function setLang(next) {
    if (!SUPPORTED.includes(next)) return;
    try {
      const res = await fetch(`i18n/${next}.json`);
      dict = await res.json();
    } catch {
      return; // keep the current language if the file can't be loaded
    }
    lang = next;
    loaded = true;
    store(next);
    apply();
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-set-lang]");
    if (btn) setLang(btn.dataset.setLang);
  });

  window.I18n = {
    t,
    apply,
    setLang,
    get lang() { return lang; },
    ready: setLang(initialLang()),
  };
})();
