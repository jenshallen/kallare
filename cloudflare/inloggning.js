/* Visar en rad när Cloudflares inloggning har gått ut. Appen fungerar ändå, med senast hämtade data. */
(() => {
  "use strict";
  if (new URLSearchParams(location.search).has("login")) history.replaceState(null, "", "./");
  const rad = document.createElement("a");
  rad.href = "./?login=1";
  rad.textContent = "Logga in igen för att hämta nya viner och priser";
  rad.hidden = true;
  rad.style.cssText = "display:block;padding:calc(env(safe-area-inset-top) + 10px) 16px 10px;background:var(--gold-soft);color:var(--ink);font-size:14px;text-align:center";
  document.body.prepend(rad);
  let senast = 0;
  async function kolla() {
    if (!navigator.onLine || document.hidden || Date.now() - senast < 60e3) return;
    senast = Date.now();
    try {
      const r = await fetch("data.enc?login=1", { method: "HEAD", cache: "no-store", redirect: "manual" });
      const ute = r.type === "opaqueredirect" || r.status === 401 || r.status === 403;
      if (rad.hidden === ute) { rad.hidden = !ute; rad.style.display = ute ? "block" : "none"; }
    } catch (e) { /* inget nät */ }
  }
  rad.style.display = "none";
  addEventListener("online", kolla);
  document.addEventListener("visibilitychange", kolla);
  kolla();
})();
