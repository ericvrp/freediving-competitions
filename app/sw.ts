import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

// This declares the value of `injectionPoint` to TypeScript.
// `injectionPoint` is the string that will be replaced by the
// actual precache manifest. By default, this string is set to
// `"self.__SW_MANIFEST"`.
declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
  // customize...
  disableDevLogs: true,
});

// Background sync of POST requests... Currently not used because of https://github.com/serwist/serwist/issues/231

// Method 1 (recommended)
// another way. Let's see if this works on Brave too
// import { BackgroundSyncPlugin, NetworkOnly } from "serwist";

// const backgroundSync = new BackgroundSyncPlugin("myQueueName2", {
//   maxRetentionTime: 24 * 60, // Retry for a maximum of 24 Hours (specified in minutes)
// });

// serwist.registerCapture(
//   /.*/,
//   new NetworkOnly({
//     plugins: [backgroundSync],
//   }),
//   "POST"
// );

// Method 2 (less recommended)
// queue for failed POST requests (https://serwist.pages.dev/docs/serwist/core/background-sync-queue)
// note: this seems to work on Chrome but not on Brave
// import { BackgroundSyncQueue } from "serwist";

// const queue = new BackgroundSyncQueue("myQueueName");

// self.addEventListener("fetch", (event) => {
//   // Add in your own criteria here to return early if this
//   // isn't a request that should use background sync.
//   if (event.request.method !== "POST") {
//     return;
//   }

//   const backgroundSync = async () => {
//     try {
//       const response = await fetch(event.request.clone());
//       return response;
//     } catch (error) {
//       await queue.pushRequest({ request: event.request });
//       return Response.error();
//     }
//   };

//   event.respondWith(backgroundSync());
// });

// Push Notification Event Listener
self.addEventListener("push", (event) => {
  console.log("[Service Worker] Push Received.");
  console.log(`[Service Worker] Push had this data: "${event.data?.text()}"`);

  const pushData = event.data?.json() ?? {
    title: "Push Notification",
    body: "No data received",
  };

  const title = pushData.title || "Freediving Competitions";
  const options: NotificationOptions = {
    body: pushData.body || "You received a push notification.",
    icon: "/android-chrome-192x192.png", // Or your preferred icon path
    badge: "/favicon-32x32.png", // Optional: badge for Android
    // Add other options like actions, vibrate, etc. if needed
  };

  const notificationPromise = self.registration.showNotification(
    title,
    options
  );
  event.waitUntil(notificationPromise);
});

// Notification Click Event Listener
self.addEventListener("notificationclick", (event) => {
  console.log("[Service Worker] Notification click Received.");

  event.notification.close();

  // Example: Open the app's root URL or a specific page
  const urlToOpen = new URL("/", self.location.origin).href;

  const promiseChain = self.clients
    .matchAll({
      type: "window",
      includeUncontrolled: true,
    })
    .then((clientList: readonly Client[]) => {
      // Check if there's a window client available
      for (const client of clientList) {
        // Ensure it's a WindowClient and check if it's focused
        if (
          client.url === urlToOpen &&
          "focus" in client &&
          client.type === "window"
        ) {
          // If found and focused, focus it.
          // The 'focused' property check might not be strictly necessary
          // if we just want to focus *any* matching client, but it helps prioritize.
          // However, 'focused' itself isn't standard on WindowClient directly in all contexts,
          // so focusing the first match is more reliable.
          return (client as WindowClient).focus();
        }
      }
      // If no matching client was found or focused, open a new window.
      return self.clients.openWindow(urlToOpen);
    });

  event.waitUntil(promiseChain);
});

//
serwist.addEventListeners();
