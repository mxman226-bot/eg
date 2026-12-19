const VERSION = "v1"
const SHELL = `chem-shell-${VERSION}`
const RUNTIME = `chem-runtime-${VERSION}`
const SHELL_FILES = ["./", "./index.html", "./app.js", "./db.js", "./firebase.js", "./styles.css", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"]
const STATIC_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com", "www.gstatic.com"]

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()))
})

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![SHELL, RUNTIME].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener("fetch", (e) => {
  const req = e.request
  if (req.method !== "GET") return
  const url = new URL(req.url)

  // Same-origin app files: network first, fall back to cache (updates arrive, offline still opens)
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)) }
          return res
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    )
    return
  }

  // Fonts / icons / Firebase SDK scripts: stale-while-revalidate
  // (Firestore, Auth and Storage API calls are never touched)
  if (STATIC_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.open(RUNTIME).then((cache) =>
        cache.match(req).then((hit) => {
          const net = fetch(req).then((res) => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res }).catch(() => hit)
          return hit || net
        })
      )
    )
  }
})
