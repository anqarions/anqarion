// Tells IndexNow engines (Bing, Yandex, Seznam, Naver; Bing also feeds ChatGPT search, Copilot and
// DuckDuckGo) that every URL in public/sitemap.xml changed. Run after a production deploy:
//   node scripts/indexnow.mjs
// The key file public/<KEY>.txt must be live on anqarion.com first.
import fs from "node:fs";

const KEY = "108fc3e31b74dab3f7c5b3cb9a5a81a8";
const HOST = "anqarion.com";

const sitemap = fs.readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok) process.exit(1);
