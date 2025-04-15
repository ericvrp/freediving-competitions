# Plan: Integrate Service Worker for Kokoro TTS Page

**Goal:** Implement a service worker for the Kokoro TTS experimental page (`app/(experimental)/kokoro/page.tsx`) primarily for caching assets (like the model) to improve load times and potentially enable offline functionality.

**Context:** The Kokoro TTS page loads a machine learning model which can be large. Caching this model via a service worker can significantly enhance user experience on subsequent visits.

**Proposed Strategy:**

1.  **Create a Dedicated Service Worker File:**

    - **Location:** `public/kokoro-sw.js`
    - **Language:** Plain JavaScript (`.js`). This avoids potential complexities with TypeScript transpilation within the Next.js build process specifically for service workers and ensures easy browser accessibility.
    - **Content:** Include basic service worker lifecycle event handlers (`install`, `activate`, `fetch`). Initially, focus on logging to confirm registration and activation. Caching logic for specific assets (e.g., the ONNX model) can be added later.

    ```javascript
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
                  console.log(
                    "[Service Worker] Deleting old cache:",
                    cacheName
                  );
                  return caches.delete(cacheName);
                }
              })
            );
          })
          .then(() => self.clients.claim())
      );
    });

    self.addEventListener("fetch", (event) => {
      console.log("[Service Worker] Fetching:", event.request.url);
      // TODO: Implement caching strategy (e.g., Cache First, Network First)
      // event.respondWith(
      //   caches.match(event.request).then((response) => {
      //     return response || fetch(event.request);
      //   })
      // );
    });
    ```

2.  **Register the Service Worker:**

    - **Location:** `app/(experimental)/kokoro/page.tsx`
    - **Method:** Use a `useEffect` hook to run the registration logic only on the client-side after the component mounts.
    - **Code:** Check for `navigator.serviceWorker` support and call `register`.

    ```typescript
    // Inside the App component in app/(experimental)/kokoro/page.tsx
    import { useEffect } from "react";

    // ... other imports and component code

    useEffect(() => {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .register("/kokoro-sw.js") // Path relative to origin
          .then((registration) => {
            console.log(
              "Service Worker registered with scope:",
              registration.scope
            );
          })
          .catch((error) => {
            console.error("Service Worker registration failed:", error);
          });
      } else {
        console.log("Service Worker not supported in this browser.");
      }
    }, []); // Empty dependency array ensures this runs only once on mount
    ```

**Alternative (Fallback/Less Recommended): Embedding SW Code as a String**

- **Concept:** Instead of a separate file, the service worker code could be defined as a JavaScript string within `page.tsx` and registered using a Blob URL.
- **Drawbacks:**
  - Harder to read, maintain, and debug.
  - Less efficient caching by the browser for the SW script itself.
  - Goes against standard practices.
- **When to Consider:** Only if placing the file in `public/` proves problematic due to specific build or deployment constraints (which is unlikely in a standard Next.js setup).

**Next Steps (Implementation):**

1.  Create the `public/kokoro-sw.js` file with the initial structure.
2.  Add the `useEffect` hook to `app/(experimental)/kokoro/page.tsx` to register the service worker.
3.  Test registration and lifecycle logs in the browser's developer console.
4.  Identify the exact URLs of the Kokoro model files and other assets to be cached.
5.  Update `urlsToCache` in `kokoro-sw.js`.
6.  Implement a suitable caching strategy within the `fetch` event listener (e.g., Cache First for static assets).
