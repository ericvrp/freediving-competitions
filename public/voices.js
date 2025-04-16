var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined")
    return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});

// lib/kokoro-js/voices.ts
var VOICES = Object.freeze({
  af_heart: {
    name: "Heart",
    language: "en-us",
    gender: "Female"
  },
  af_bella: {
    name: "Bella",
    language: "en-us",
    gender: "Female"
  },
  af_nicole: {
    name: "Nicole",
    language: "en-us",
    gender: "Female"
  },
  af_sarah: {
    name: "Sarah",
    language: "en-us",
    gender: "Female"
  },
  af_sky: {
    name: "Sky",
    language: "en-us",
    gender: "Female"
  },
  am_adam: {
    name: "Adam",
    language: "en-us",
    gender: "Male"
  },
  am_michael: {
    name: "Michael",
    language: "en-us",
    gender: "Male"
  },
  bf_emma: {
    name: "Emma",
    language: "en-gb",
    gender: "Female"
  },
  bf_isabella: {
    name: "Isabella",
    language: "en-gb",
    gender: "Female"
  },
  bm_george: {
    name: "George",
    language: "en-gb",
    gender: "Male"
  },
  bm_lewis: {
    name: "Lewis",
    language: "en-gb",
    gender: "Male"
  }
});
var VOICE_DATA_URL = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices";
async function getVoiceFile(id) {
  const url = `${VOICE_DATA_URL}/${id}.bin`;
  let cache;
  try {
    cache = await caches.open("kokoro-voices");
    const cachedResponse = await cache.match(url);
    if (cachedResponse) {
      return await cachedResponse.arrayBuffer();
    }
  } catch (e) {
    console.warn("Unable to open cache", e);
  }
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  if (cache) {
    try {
      await cache.put(url, new Response(buffer, {
        headers: response.headers
      }));
    } catch (e) {
      console.warn("Unable to cache file", e);
    }
  }
  return buffer;
}
var VOICE_CACHE = new Map;
async function getVoiceData(voice) {
  if (VOICE_CACHE.has(voice)) {
    return VOICE_CACHE.get(voice);
  }
  const buffer = new Float32Array(await getVoiceFile(voice));
  VOICE_CACHE.set(voice, buffer);
  return buffer;
}
export {
  getVoiceData,
  VOICES
};
