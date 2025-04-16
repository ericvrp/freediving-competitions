import { KokoroTTS } from "./kokoro.js"; // Use relative path

let tts = null;
let isInitializing = false;

async function initializeTTS() {
  if (tts || isInitializing) return; // Already initialized or initializing
  isInitializing = true;
  try {
    // const model_id = "onnx-community/Kokoro-82M-ONNX"; // v0
    const model_id = "onnx-community/Kokoro-82M-v1.0-ONNX"; // v1
    console.log(`[Worker] Loading ${model_id}`);
    const start = Date.now();
    tts = await KokoroTTS.from_pretrained(model_id, {
      dtype: "fp32", // "q8", // Options: "fp32", "fp16", "q8", "q4", "q4f16" - fp32 recommended for webgpu
      device: "webgpu", // Use webgpu if available
      // device: "wasm", // Use wasm for compatibility
    });
    const duration = (Date.now() - start) / 1000;
    console.log(`[Worker] Loaded ${model_id} in ${duration.toFixed(1)}s`);
    self.postMessage({ status: "ready" });
  } catch (error) {
    const msg = `[Worker] Error initializing TTS model: ${error}`;
    console.error(msg);
    self.postMessage({
      status: "error",
      data: msg,
    });
  } finally {
    isInitializing = false;
  }
}

// Listen for messages from the main thread
self.addEventListener("message", async (e) => {
  const { type, text, voice, speed } = e.data;

  if (type === "init") {
    await initializeTTS();
    return;
  }

  if (type === "generate") {
    if (!tts) {
      // Initialize if not already done (e.g., if 'init' message wasn't sent first)
      await initializeTTS();
      if (!tts) {
        // Initialization failed
        self.postMessage({ status: "error", data: "TTS model not ready." });
        return;
      }
    }

    // Generate speech
    console.log("[Worker] Generating...");
    const start = Date.now();
    const audio = await tts.generate(text, { voice, speed });
    const generateDuration = (Date.now() - start) / 1000;
    console.log(`[Worker] Generated in ${generateDuration.toFixed(1)}s`);

    // Send the audio file back to the main thread
    const blob = audio.toBlob();
    self.postMessage({
      status: "complete",
      audio: URL.createObjectURL(blob),
      text,
      voice,
      speed,
      generateDuration,
    });
  }
});

// Optionally, you can trigger initialization immediately if needed,
// but it's often better to let the main thread control it via the 'init' message.
// initializeTTS();
