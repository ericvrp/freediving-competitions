"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Howl } from "howler";

import { type VOICES_TYPE } from "@/lib/kokoro-js/voices";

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

//
let isTTSLoadingStarted = false;
let tts: any;

type PageStatus = "loading" | "generating" | "ready";

//
export default function App() {
  // Create a reference to the worker object.
  // const worker = useRef<Worker | null>(null);

  const [inputText, setInputText] = useState(
    "Life is like a box of chocolates. You never know what you're gonna get."
  );
  const [selectedSpeaker, setSelectedSpeaker] = useState("af");

  const [status, setStatus] = useState<PageStatus>("loading");
  // const [error, _setError] = useState<string | null>(null);
  // const [loadingMessage, setLoadingMessage] = useState("Loading model...");

  const [results, setResults] = useState<any[]>([]);

  // inline the worker code here until we get the webworker file to work
  useEffect(() => {
    const loadModel = async () => {
      const model_id = "onnx-community/Kokoro-82M-ONNX";
      console.log(`Loading ${model_id}`);
      const start = Date.now();

      const { KokoroTTS } = await import("@/lib/kokoro-js/kokoro");
      // const instance = new KokoroTTS();
      // setTTSInstance(instance);

      tts = await KokoroTTS.from_pretrained(model_id, {
        dtype: "q8", // Options: "fp32", "fp16", "q8", "q4", "q4f16"
      });

      const duration = (Date.now() - start) / 1000;
      console.log(`Loaded  ${model_id} in ${duration.toFixed(1)}s`);
      // setLoadingMessage("Loaded model");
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

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setStatus("generating");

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

      tts.generate(text, { voice }).then((audio: any) => {
        const duration = (Date.now() - start) / 1000;
        console.log(`Generated in ${duration.toFixed(1)}s`);

        const src = URL.createObjectURL(audio.toBlob());
        setResults((prev) => [{ text, src }, ...prev]);
        setStatus("ready");

        new Howl({ src, format: "mp3" }).play();
      });
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-br from-gray-900 to-gray-700 flex flex-col items-center justify-center p-4 overflow-hidden font-sans">
      {/* <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: status === null ? 1 : 0 }}
        transition={{ duration: 0.5 }}
        className="absolute w-screen h-screen justify-center flex flex-col items-center z-10 bg-gray-800/95 backdrop-blur-md"
        style={{ pointerEvents: status === null ? "auto" : "none" }}
      >
        <p
          className={`text-3xl my-5 text-center ${
            error ? "text-red-500" : "text-white"
          }`}
        >
          {error ?? loadingMessage}
        </p>
      </motion.div> */}

      <div className="max-w-3xl w-full space-y-8 relative z-[2]">
        {/* <div className="text-center">
          <h1 className="text-5xl font-extrabold text-gray-100 mb-2 drop-shadow-lg font-heading">
            Kokoro Text-to-Speech
          </h1>
          <p className="text-2xl text-gray-300 font-semibold font-subheading">
            Powered by&nbsp;
            <a
              href="https://github.com/hexgrad/kokoro"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Kokoro
            </a>
            &nbsp;and&nbsp;
            <a
              href="https://huggingface.co/docs/transformers.js"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Transformers.js
            </a>
          </p>
        </div> */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              placeholder="Enter text..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full min-h-[100px] max-h-[300px] bg-gray-700/50 backdrop-blur-sm border-2 border-gray-600 rounded-xl resize-y text-gray-100 placeholder-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={Math.min(8, inputText.split("\n").length)}
            />
            <div className="flex flex-col items-center space-y-4">
              <select
                value={selectedSpeaker}
                onChange={(e) => setSelectedSpeaker(e.target.value)}
                className="w-full bg-gray-700/50 backdrop-blur-sm border-2 border-gray-600 rounded-xl text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="af">Default (American Female)</option>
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
              <button
                type="submit"
                className="inline-flex justify-center items-center px-6 py-2 text-lg font-semibold bg-gradient-to-t from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-colors duration-300 rounded-xl text-white disabled:opacity-50"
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
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="max-h-[250px] overflow-y-auto px-2 mt-4 space-y-6 relative z-[2]"
          >
            {results.map((result, i) => (
              <div key={i}>
                <div className="text-white bg-gray-800/70 backdrop-blur-sm border border-gray-700 rounded-lg p-4 z-10">
                  <span className="absolute right-5 font-bold">
                    #{results.length - i}
                  </span>
                  <p className="mb-3 max-w-[95%]">{result.text}</p>
                  <audio controls src={result.src} className="w-full">
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      <div className="bg-[#015871] pointer-events-none absolute left-0 w-full h-[5%] bottom-[-50px]">
        <div className="wave"></div>
        <div className="wave"></div>
      </div>
    </div>
  );
}
