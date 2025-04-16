// public/kokoro-sw.js (Initial Structure)
const CACHE_NAME = "kokoro-cache-v1";
// TODO: Add actual paths to model files and other assets once identified
const urlsToCache = [
  // '/', // Example: Cache the root page if needed
  // '/_next/static/...', // Example: Cache Next.js chunks if needed
  // '/models/kokoro/model.onnx' // Example: Hypothetical model path
];

self.addEventListener("install", (event) => {
  console.log("[Service Worker] Installing...");
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("[Service Worker] Opened cache:", CACHE_NAME);
        // return cache.addAll(urlsToCache); // Enable caching when URLs are known
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  console.log("[Service Worker] Activating...");
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log("[Service Worker] Deleting old cache:", cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Only handle requests for the Kokoro model/tokenizer assets from Hugging Face.
  // Exclude the voice .bin files as they are cached by the application code itself.
  if (
    url.origin === "https://huggingface.co" &&
    url.pathname.startsWith(
      "/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/"
    ) &&
    !url.pathname.endsWith(".bin") // Exclude voice files handled by voices.ts
  ) {
    console.log("[Service Worker] Handling fetch for:", url.pathname);
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        // Try to get the response from the cache.
        const cachedResponse = await cache.match(event.request);
        if (cachedResponse) {
          console.log("[Service Worker] Cache hit:", url.pathname);
          return cachedResponse;
        }

        // If not in cache, fetch from the network.
        console.log("[Service Worker] Cache miss, fetching:", url.pathname);
        const networkResponse = await fetch(event.request);

        // IMPORTANT: Clone the response. A response is a stream
        // and because we want the browser to consume the response
        // as well as the cache consuming the response, we need
        // to clone it so we have two streams.
        const responseToCache = networkResponse.clone();

        // Cache the fetched response.
        // Use put() instead of add() because add() fetches again.
        cache.put(event.request, responseToCache);
        console.log("[Service Worker] Cached:", url.pathname);

        // Return the network response.
        return networkResponse;
      })
    );
  } else {
    // For other requests (e.g., Next.js assets, API calls, voice .bin files),
    // let the browser handle them normally (Network First).
    // console.log("[Service Worker] Ignoring fetch:", event.request.url);
    // No event.respondWith() means default browser behavior.
  }
});
