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

//
serwist.addEventListeners();
