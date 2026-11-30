/* SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";
(() => {
  const script = document.currentScript;
  const button = document.getElementById("nepobok-random-article");
  if (!script || !button) return;
  const root = new URL(".", script.src);
  const current = button.dataset.currentArticle || "";

  // The manifest is generated from the same canonical articles as the site.
  // Fail closed if the local static asset is missing or malformed.
  async function initialize() {
    try {
      const response = await fetch(new URL("random-articles.json", root));
      if (!response.ok) return;
      const ids = await response.json();
      if (!Array.isArray(ids) || !ids.every(id =>
          typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) return;
      const others = [...new Set(ids)].filter(id => id !== current);
      if (!others.length) return;
      button.addEventListener("click", () => {
        const id = others[Math.floor(Math.random() * others.length)];
        window.location.assign(new URL("knowledge/" + id + "/", root).href);
      });
      button.disabled = false;
      button.hidden = false;
    } catch {
      // Ordinary browsing remains available without the optional feature.
    }
  }
  initialize();
})();
