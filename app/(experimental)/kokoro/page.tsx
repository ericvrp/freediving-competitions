"use client";

import { useState, useEffect, useRef } from "react"; // Added useRef
import { Howl } from "howler";

import { type VOICES_TYPE, VOICES } from "@/lib/kokoro-js/voices";
import { toast } from "sonner";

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

// Enable the web worker
const USE_WEBWORKER = true;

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
// let isTTSLoadingStarted = false; // No longer needed, worker handles initialization
// let tts: any; // No longer needed, worker handles TTS instance

//
export default function App() {
  // Create a reference to the worker object.
  const worker = useRef<Worker | null>(null); // Use useRef to hold the worker instance

  const [inputText, setInputText] = useState(
    "Life is like a box of chocolates. You never know what you're gonna get."
  );
  const [selectedSpeaker, setSelectedSpeaker] = useState("af_sky");
  const [selectedSpeed, setSelectedSpeed] = useState("1.0");

  const [status, setStatus] = useState<PageStatus>("loading");
  const [results, setResults] = useState<ResultsType[]>([]);

  // Remove inline TTS loading logic
  // useEffect(() => { ... }, []);

  // We use the `useEffect` hook to setup the worker as soon as the `App` component is mounted.
  useEffect(() => {
    if (!USE_WEBWORKER) return;

    // Create the worker if it does not yet exist.
    if (!worker.current) {
      const msg1 = "Creating worker...";
      console.log(msg1);
      toast.info(msg1);
      // Use the path relative to the public directory root directly
      worker.current = new Worker("/kokoro-worker.js", {
        type: "module",
      });
      // Send init message to worker to start loading the model
      worker.current.postMessage({ type: "init" });
    }

    // Create a callback function for messages from the worker thread.
    const onMessageReceived = (e: MessageEvent) => {
      switch (e.data.status) {
        case "ready":
          const msg2 = "Worker ready";
          console.log(msg2);
          toast.success(msg2);
          setStatus("ready");
          break;

        case "complete":
          const { audio, text, voice, speed, generateDuration } = e.data;
          const msg3 = `Worker generated in ${generateDuration.toFixed(1)}s`;
          console.log(msg3);
          toast.success(msg3);
          const result: ResultsType = {
            voice: voice as VOICES_TYPE,
            speed,
            generateDuration,
            text,
            src: audio, // audio is already a URL.createObjectURL from the worker
          };
          setResults((prev) => [result, ...prev]);
          setStatus("ready");
          new Howl({ src: result.src, format: "mp3" }).play();
          break;

        case "error":
          const msg = `Worker error: ${e.data.data}`;
          console.error(msg);
          toast.error(msg);
          setStatus("ready"); // Allow user to try again
          break;
      }
    };

    const onErrorReceived = (e: ErrorEvent) => {
      const msg = `"Worker error event: ${e}`;
      console.error(msg);
      toast.error(msg);
      setStatus("ready"); // Allow user to try again
    };

    // Attach the callback function as an event listener.
    worker.current.addEventListener("message", onMessageReceived);
    worker.current.addEventListener("error", onErrorReceived);

    // Define a cleanup function for when the component is unmounted.
    return () => {
      console.log("Cleaning up worker...");
      worker.current?.removeEventListener("message", onMessageReceived);
      worker.current?.removeEventListener("error", onErrorReceived);
      // Optional: Terminate the worker if the component unmounts
      // worker.current?.terminate();
      // worker.current = null;
    };
  }, []);

  const handleSubmit = () => {
    // No async needed here anymore
    // e.preventDefault(); // Handled by form onSubmit
    // setStatus("generating"); // Handled by form onSubmit

    if (USE_WEBWORKER && worker.current) {
      const text = inputText.trim();
      const voice = selectedSpeaker as VOICES_TYPE;
      const speed = Math.max(MIN_SPEED, Number(selectedSpeed));

      const msg5 = "Posting generate message to worker...";
      console.log(msg5);
      toast.info(msg5);
      worker.current.postMessage({
        type: "generate",
        text,
        voice,
        speed,
      });
    } else if (!USE_WEBWORKER) {
      console.error("Inline TTS generation is no longer supported.");
      setStatus("ready");
      // Handle the case where the worker is not used (should not happen if USE_WEBWORKER is true)
      // Or re-implement the inline logic if needed as a fallback
    } else {
      const msg = "Worker not available";
      console.error(msg);
      toast.error(msg);
      setStatus("ready");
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
                {status === "loading" && "Loading Model..."}
                {status === "generating" && "Generating..."}
                {status === "ready" && "Generate"}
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
