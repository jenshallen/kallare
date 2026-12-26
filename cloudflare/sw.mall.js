/* Service worker för Cloudflare-versionen. Skapas av cloudflare/bygg.mjs.
   Appen öppnas alltid från telefonen, även utan nät och när inloggningen har gått ut.
   Vindatan hämtas från nätet när det går, annars från telefonen.
   Adresser med ?login går alltid till nätet, så att inloggningen kan visas. */
const CACHE = "kallare-cf-__VERSION__", DATACACHE = "kallare-cf-data";
const SKAL = __SKAL__, DATA = __DATA__;
const bas = new URL("./", self.location).href;
const ok = r => r.ok && !r.redirected;

self.addEventListener("install", e => e.waitUntil((async () => {
  const skal = await caches.open(CACHE), data = await caches.open(DATACACHE);
  const hamta = async (c, f) => {
    const r = await fetch(bas + f.replace("./", ""), { cache: "no-store", redirect: "error" });
    if (!r.ok) throw new Error(f + " " + r.status);
    await c.put(bas + f.replace("./", ""), r);
  };
  await Promise.all([...SKAL.map(f => hamta(skal, f)), ...DATA.map(f => hamta(data, f))]);
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("kallare-cf-") && k !== CACHE && k !== DATACACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !u.href.startsWith(bas) || u.searchParams.has("login")) return;
  let f = u.pathname.slice(new URL(bas).pathname.length);
  if (f === "index.html") f = "";
  if (DATA.includes(f)) {
    e.respondWith((async () => {
      const c = await caches.open(DATACACHE);
      try {
        const r = await fetch(bas + f, { cache: "no-store", redirect: "error" });
        if (ok(r)) { await c.put(bas + f, r.clone()); return r; }
      } catch (fel) { /* inget nät eller utgången inloggning */ }
      return (await c.match(bas + f)) || Response.error();
    })());
  } else if (SKAL.includes(f || "./")) {
    e.respondWith((async () => (await (await caches.open(CACHE)).match(bas + f)) || fetch(e.request))());
  }
});
