# Vinkällaren

Krypterad offline-app för Jens vinkällare. Källardatan i `data.enc` är krypterad (AES-256-GCM) och kan bara läsas med lösenordet.

Cloudflare-versionen byggs av `cloudflare/bygg.mjs` till `dist/` (se `wrangler.jsonc`). Den använder samma filer som GitHub Pages-versionen, plus en egen service worker som klarar att inloggningen går ut.
