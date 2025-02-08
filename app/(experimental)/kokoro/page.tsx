"use client";

import { useState, useEffect } from "react";
import { Howl } from "howler";

import { type VOICES_TYPE, VOICES } from "@/lib/kokoro-js/voices";

// import KokoroTTS from "@/lib/kokoro-js/kokoro";
// import dynamic from "next/dynamic";

// 1
// const KokoroTTS = dynamic(() => import("@/lib/kokoro-js/kokoro"), {
//   ssr: false,
// });

// 2
// const KokoroTTS = dynamic<typeof import("@/lib/kokoro-js/kokoro").default>(() =>
//   import("@/lib/kokoro-js/kokoro"), {
//   ssr: false,
// });

// 3
// const KokoroTTS = dynamic(
//   () => import("@/lib/kokoro-js/kokoro").then((mod) => mod.default),
//   { ssr: false }
// );

//
const USE_WEBWORKER = false;

const MIN_SPEED = 0.5;
const MAX_SPEED = 2.5;

//
type PageStatus = "loading" | "generating" | "ready";

type ResultsType = {
  voice: VOICES_TYPE;
  speed: number;
  generateDuration: number;
  text: string;
  src: string; // Blob
};

//
let isTTSLoadingStarted = false;
let tts: any;

//
export default function App() {
  // Create a reference to the worker object.
  // const worker = useRef<Worker | null>(null);

  const [inputText, setInputText] = useState(
    "Life is like a box of chocolates. You never know what you're gonna get."
  );
  const [selectedSpeaker, setSelectedSpeaker] = useState("af_sky");
  const [selectedSpeed, setSelectedSpeed] = useState("1.0");

  const [status, setStatus] = useState<PageStatus>("loading");
  const [results, setResults] = useState<ResultsType[]>([]);

  // inline the worker code here until we get the webworker file to work
  useEffect(() => {
    const loadModel = async () => {
      // const model_id = "onnx-community/Kokoro-82M-ONNX"; // https://huggingface.co/onnx-community/Kokoro-82M-ONNX
      const model_id = "onnx-community/Kokoro-82M-v1.0-ONNX";
      console.log(`Loading ${model_id}`);
      const start = Date.now();

      const { KokoroTTS } = await import("@/lib/kokoro-js/kokoro");
      // const instance = new KokoroTTS();
      // setTTSInstance(instance);

      tts = await KokoroTTS.from_pretrained(model_id, {
        dtype: "fp32", // "q8", // Options: "fp32", "fp16", "q8", "q4", "q4f16"
        device: "webgpu", // for webgpu fp32 is recommended by https://www.npmjs.com/package/kokoro-js
      });

      const duration = (Date.now() - start) / 1000;
      console.log(`Loaded  ${model_id} in ${duration.toFixed(1)}s`);
      setStatus("ready");
    };

    // make sure to load only once
    if (!isTTSLoadingStarted) {
      isTTSLoadingStarted = true;
      /* await */ loadModel();
    }
  }, []);

  // We use the `useEffect` hook to setup the worker as soon as the `App` component is mounted.
  // useEffect(() => {
  //   if (!USE_WEBWORKER) return;

  //   // Create the worker if it does not yet exist.
  //   worker.current ??= new Worker(
  //     new URL("/kokoro-worker.js", import.meta.url),
  //     {
  //       type: "module",
  //     }
  //   );

  //   // Create a callback function for messages from the worker thread.
  //   const onMessageReceived = (e: any) => {
  //     switch (e.data.status) {
  //       // TODO: WebGPU feature checking
  //       // case "feature-success":
  //       //   break;

  //       // case "feature-error":
  //       //   setError(e.data.data);
  //       //   break;

  //       case "ready":
  //         setStatus("ready");
  //         break;

  //       case "complete":
  //         const { audio, text } = e.data;
  //         // Generation complete: re-enable the "Generate" button
  //         setResults((prev) => [{ text, src: audio }, ...prev]);
  //         setStatus("ready");
  //         break;
  //     }
  //   };

  //   const onErrorReceived = (e: any) => {
  //     console.error("Worker error:", e);
  //   };

  //   // Attach the callback function as an event listener.
  //   worker.current.addEventListener("message", onMessageReceived);
  //   worker.current.addEventListener("error", onErrorReceived);

  //   // Define a cleanup function for when the component is unmounted.
  //   return () => {
  //     worker.current?.removeEventListener("message", onMessageReceived);
  //     worker.current?.removeEventListener("error", onErrorReceived);
  //   };
  // }, []);

  const handleSubmit = async () => {
    // e.preventDefault();
    // setStatus("generating");

    if (USE_WEBWORKER) {
      // worker.current?.postMessage({
      //   type: "generate",
      //   text: inputText.trim(),
      //   voice: selectedSpeaker,
      // });
    } else {
      // console.warn("WIP: generate, setResults and setState ready");

      const text = inputText.trim();
      const voice = selectedSpeaker as VOICES_TYPE;
      const speed = Math.max(MIN_SPEED, Number(selectedSpeed));

      // Generate speech
      console.log("Generating...");
      const start = Date.now();

      // const audio = await tts.generate(text, { voice });
      // console.log("generated audio");

      // setResults((prev) => [
      //   { text, src: URL.createObjectURL(audio.toBlob()) },
      //   ...prev,
      // ]);
      // setStatus("ready");

      tts.generate(text, { voice, speed }).then((audio: any) => {
        const generateDuration = (Date.now() - start) / 1000;
        console.log(`Generated in ${generateDuration.toFixed(1)}s`);

        const result: ResultsType = {
          voice,
          speed,
          generateDuration,
          text,
          src: URL.createObjectURL(audio.toBlob()),
        };

        setResults((prev) => [result, ...prev]);
        setStatus("ready");

        new Howl({ src: result.src, format: "mp3" }).play();
      });
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 to-gray-700 flex flex-col items-center justify-center overflow-hidden">
      <div className="max-w-3xl w-full space-y-4">
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStatus("generating");
              // delay the handleSubmit call to make sure the UI is updated first. (not required when using a Webwork later)
              setTimeout(handleSubmit, 0);
            }}
          >
            <textarea
              placeholder="Enter text..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full min-h-[100px] max-h-[300px] bg-gray-700/50 backdrop-blur-sm border-2 border-gray-600 rounded-xl resize-y text-gray-100 placeholder-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={Math.min(8, inputText.split("\n").length)}
            />
            <div className="flex gap-2">
              <select
                value={selectedSpeaker}
                onChange={(e) => setSelectedSpeaker(e.target.value)}
                className="w-full bg-gray-700/50 backdrop-blur-sm border-2 border-gray-600 rounded-xl text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {/* <option value="af">Default (American Female)</option> */}
                <option value="af_bella">Bella (American Female)</option>
                <option value="af_nicole">Nicole (American Female)</option>
                <option value="af_sarah">Sarah (American Female)</option>
                <option value="af_sky">Sky (American Female)</option>
                <option value="am_adam">Adam (American Male)</option>
                <option value="am_michael">Michael (American Male)</option>
                <option value="bf_emma">Emma (British Female)</option>
                <option value="bf_isabella">Isabella (British Female)</option>
                <option value="bm_george">George (British Male)</option>
                <option value="bm_lewis">Lewis (British Male)</option>
              </select>
              <input
                placeholder="Speed..."
                type="number"
                min={MIN_SPEED}
                max={MAX_SPEED}
                step={0.1}
                value={selectedSpeed}
                onChange={(e) => setSelectedSpeed(e.target.value)}
                className="w-3/12 bg-gray-700/50 backdrop-blur-sm border-2 border-gray-600 rounded-xl text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="submit"
                className="w-9/12 text-lg font-semibold bg-gradient-to-t from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-colors duration-300 rounded-xl text-white disabled:opacity-50"
                disabled={status !== "ready" || inputText.trim() === ""}
              >
                {
                  {
                    loading: "Loading...",
                    generating: "Generating...",
                    ready: "Generate",
                  }[status]
                }
              </button>
            </div>
          </form>
        </div>

        {results.length > 0 && (
          <div className="max-h-[400px] overflow-y-auto">
            {results.map((result, i) => (
              <div key={i}>
                <div className="text-white bg-gray-800/70 backdrop-blur-sm border border-gray-700 rounded-lg p-4 space-y-4">
                  <div className="flex justify-between">
                    <div className="font-bold">
                      [{VOICES[result.voice].name}]
                    </div>
                    <div className="text-muted-foreground text-sm">
                      #{results.length - i} (
                      {result.generateDuration.toFixed(1)}
                      s) {result.speed !== 1.0 && result.speed.toFixed(1) + "x"}
                    </div>
                  </div>
                  <div className="max-w-[95%]">{result.text}</div>
                  <audio controls src={result.src} className="w-full">
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
