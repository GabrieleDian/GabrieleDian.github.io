// Light or dark: the saved choice, else the system's. Loaded in the head, before the first paint; the key is shared with the main site.
(function () {
  var root = document.documentElement, key = "theme", dark = matchMedia("(prefers-color-scheme: dark)"), saved = null;
  function read() { try { var t = localStorage.getItem(key); return t === "dark" || t === "light" ? t : null; } catch (e) { return null; } }
  function apply() {
    var t = saved || (dark.matches ? "dark" : "light"); root.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === "dark" ? "#0b191c" : "#ffffff";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) { b.setAttribute("aria-label", "Switch to the " + (t === "dark" ? "light" : "dark") + " theme"); });
    document.dispatchEvent(new CustomEvent("themechange"));
  }
  saved = read(); apply();
  document.addEventListener("DOMContentLoaded", apply);
  dark.addEventListener("change", apply);
  addEventListener("storage", function (e) { if (e.key === key || e.key === null) { saved = read(); apply(); } });
  addEventListener("pageshow", function (e) { if (e.persisted) { saved = read(); apply(); } });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-theme-toggle]")) return;
    saved = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; try { localStorage.setItem(key, saved); } catch (err) { /* private mode: this page only */ } apply();
  });
})();
