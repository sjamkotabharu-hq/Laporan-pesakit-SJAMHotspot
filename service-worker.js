
/* =========================================================
   SJAM AMBULANS HOTSPOT 999
   SERVICE WORKER - VERSION 2
   NETWORK FIRST + CACHE UPDATE
   ========================================================= */

const CACHE_NAME = "sjam-ambulans-v2";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

/* =========================================================
   1. INSTALL
   ========================================================= */

self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE))
  );

  self.skipWaiting();

});


/* =========================================================
   2. ACTIVATE
   ========================================================= */

self.addEventListener("activate", event => {

  event.waitUntil(

    caches.keys().then(keys =>

      Promise.all(

        keys
          .filter(key =>
            key.startsWith("sjam-ambulans-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))

      )

    )

  );

  self.clients.claim();

});


/* =========================================================
   3. FETCH - NETWORK FIRST
   ========================================================= */

self.addEventListener("fetch", event => {

  const request = event.request;
  const url = new URL(request.url);

  // Abaikan selain GET
  if (request.method !== "GET") return;

  // Abaikan permintaan luar domain
  if (url.origin !== self.location.origin) return;

  event.respondWith(

    fetch(request)

      .then(response => {

        // Kemas kini cache apabila server berjaya memberi respons
        if (
          response &&
          response.status === 200 &&
          response.type === "basic"
        ) {

          const responseCopy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, responseCopy);
          });

        }

        return response;

      })

      .catch(async () => {

        // Cuba dapatkan fail daripada cache
        const cachedResponse = await caches.match(request);

        if (cachedResponse) {
          return cachedResponse;
        }

        // Fallback untuk halaman utama
        if (request.mode === "navigate") {

          const offlinePage = await caches.match("./index.html");

          if (offlinePage) {
            return offlinePage;
          }

        }

        return new Response(
          "Tiada sambungan internet. Sila cuba semula.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=UTF-8"
            }
          }
        );

      })

  );

});

/* =========================================================
   TAMAT SERVICE WORKER
   ========================================================= */
