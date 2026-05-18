// // import { useEffect, useRef, useState } from "react";
// // import { AlertTriangle, Mic, StopCircle } from "lucide-react";

// // export default function VoiceDictationButton({ onTranscript }) {
// //   const recognitionRef = useRef(null);
// //   const [supported, setSupported] = useState(false);
// //   const [isListening, setIsListening] = useState(false);
// //   const [finalTranscript, setFinalTranscript] = useState("");
// //   const [interimTranscript, setInterimTranscript] = useState("");
// //   const [error, setError] = useState("");

// //   useEffect(() => {
// //     if (typeof window === "undefined") {
// //       setSupported(false);
// //       return;
// //     }

// //     const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
// //     if (!SpeechRecognition) {
// //       setSupported(false);
// //       return;
// //     }

// //     const recognition = new SpeechRecognition();
// //     recognitionRef.current = recognition;
// //     recognition.continuous = true;
// //     recognition.interimResults = true;
// //     recognition.lang = "en-US";
// //     recognition.maxAlternatives = 1;

// //     recognition.onresult = (event) => {
// //       let interimText = "";
// //       let finalText = "";

// //       for (let i = event.resultIndex; i < event.results.length; i += 1) {
// //         const result = event.results[i];
// //         const transcriptSegment = result[0]?.transcript?.trim() || "";

// //         if (result.isFinal) {
// //           finalText += `${transcriptSegment} `;
// //         } else {
// //           interimText += `${transcriptSegment} `;
// //         }
// //       }

// //       if (finalText.trim()) {
// //         setFinalTranscript((current) => `${current} ${finalText}`.trim());
// //         onTranscript?.(finalText.trim());
// //       }

// //       setInterimTranscript(interimText.trim());
// //     };

// //     recognition.onerror = (event) => {
// //       const message = event.error === "not-allowed"
// //         ? "Microphone access denied. Please allow microphone use in your browser settings."
// //         : event.message || "Speech recognition failed. Please try again.";

// //       setError(message);
// //       setIsListening(false);
// //     };

// //     recognition.onend = () => {
// //       setIsListening(false);
// //     };

// //     setSupported(true);

// //     return () => {
// //       recognition.onresult = null;
// //       recognition.onerror = null;
// //       recognition.onend = null;
// //       recognition.stop?.();
// //     };
// //   }, []);

// //   const startListening = () => {
// //     if (!recognitionRef.current) {
// //       setError("Speech recognition is not available in this browser.");
// //       return;
// //     }

// //     setError("");
// //     setFinalTranscript("");
// //     setInterimTranscript("");

// //     try {
// //       recognitionRef.current.start();
// //       setIsListening(true);
// //     } catch (error) {
// //       setError("Unable to start dictation. Please refresh and try again.");
// //       setIsListening(false);
// //     }
// //   };

// //   const stopListening = () => {
// //     recognitionRef.current?.stop();
// //     setIsListening(false);
// //   };

// //   const handleToggle = () => {
// //     if (isListening) {
// //       stopListening();
// //       return;
// //     }

// //     if (!supported) {
// //       setError("Your browser does not support speech recognition.");
// //       return;
// //     }

// //     startListening();
// //   };

// //   const transcriptPreview = [finalTranscript, interimTranscript].filter(Boolean).join(" ").trim();

// //   return (
// //     <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
// //       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
// //         <div className="flex items-center gap-3">
// //           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clinic-600/10 text-clinic-700">
// //             {isListening ? (
// //               <StopCircle className="h-6 w-6 animate-pulse" />
// //             ) : (
// //               <Mic className="h-6 w-6" />
// //             )}
// //           </div>
// //           <div>
// //             <p className="text-sm font-semibold text-slate-900">Voice dictation</p>
// //             <p className="text-xs text-slate-500">
// //               {supported
// //                 ? isListening
// //                   ? "Listening... speak clearly into your microphone."
// //                   : "Press start and dictate your notes naturally."
// //                 : "Speech recognition is unavailable in this browser."}
// //             </p>
// //           </div>
// //         </div>

// //         <button
// //           type="button"
// //           onClick={handleToggle}
// //           disabled={!supported}
// //           className="inline-flex items-center justify-center rounded-xl bg-clinic-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-clinic-700 disabled:cursor-not-allowed disabled:bg-slate-300"
// //           aria-pressed={isListening}
// //           aria-label={isListening ? "Stop voice dictation" : "Start voice dictation"}
// //         >
// //           <span className="mr-2 text-lg">{isListening ? "⏹" : "🎤"}</span>
// //           {isListening ? "Stop Dictation" : "Start Dictation"}
// //         </button>
// //       </div>

// //       <div className="mt-4 flex flex-col gap-2">
// //         <div className="flex items-center gap-2 text-xs text-slate-500">
// //           <span className={`inline-flex h-2.5 w-2.5 rounded-full ${isListening ? "bg-rose-500 animate-pulse" : "bg-slate-300"}`} />
// //           <span>{isListening ? "Recording voice input" : "Microphone is idle"}</span>
// //         </div>

// //         {error && (
// //           <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
// //             <div className="flex items-start gap-2">
// //               <AlertTriangle className="mt-0.5 h-4 w-4" />
// //               <p>{error}</p>
// //             </div>
// //           </div>
// //         )}

// //         {transcriptPreview && (
// //           <div className="rounded-2xl bg-white p-3 text-sm leading-6 text-slate-700 shadow-sm">
// //             <p className="font-semibold text-slate-900">Live transcript</p>
// //             <p className="mt-1 break-words">{transcriptPreview}</p>
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }
// import { useEffect, useRef, useState } from "react";
// import { AlertTriangle, Mic, StopCircle } from "lucide-react";

// export default function VoiceDictationButton({ onTranscript }) {
//   const recognitionRef = useRef(null);

//   const [supported, setSupported] = useState(false);
//   const [isListening, setIsListening] = useState(false);

//   const finalTranscriptRef = useRef("");

//   const [interimTranscript, setInterimTranscript] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (typeof window === "undefined") return;

//     const SpeechRecognition =
//       window.SpeechRecognition || window.webkitSpeechRecognition;

//     if (!SpeechRecognition) {
//       setSupported(false);
//       return;
//     }

//     const recognition = new SpeechRecognition();
//     recognitionRef.current = recognition;

//     recognition.continuous = true;
//     recognition.interimResults = true;
//     recognition.lang = "en-US";

//     recognition.onresult = (event) => {
//       let interimText = "";
//       let finalText = "";

//       for (let i = event.resultIndex; i < event.results.length; i++) {
//         const result = event.results[i];
//         const transcript = result[0]?.transcript?.trim() || "";

//         if (result.isFinal) {
//           finalText += transcript + " ";
//         } else {
//           interimText += transcript + " ";
//         }
//       }

//       if (finalText.trim()) {
//         finalTranscriptRef.current =
//           (finalTranscriptRef.current + " " + finalText).trim();
//       }

//       setInterimTranscript(interimText.trim());
//     };

//     recognition.onerror = (event) => {
//       setError(
//         event.error === "not-allowed"
//           ? "Microphone access denied."
//           : "Speech recognition error."
//       );
//       setIsListening(false);
//     };

//     recognition.onend = () => {
//       setIsListening(false);
//     };

//     setSupported(true);

//     return () => {
//       recognition.stop?.();
//     };
//   }, []);

//   const startListening = () => {
//     if (!recognitionRef.current) return;

//     setError("");
//     finalTranscriptRef.current = "";
//     setInterimTranscript("");

//     recognitionRef.current.start();
//     setIsListening(true);
//   };

//   const stopListening = () => {
//     recognitionRef.current?.stop();
//     setIsListening(false);

//     // ✅ IMPORTANT: send full session transcript ON STOP
//     const finalText = finalTranscriptRef.current.trim();

//     if (finalText) {
//       onTranscript?.(finalText);
//     }
//   };

//   const handleToggle = () => {
//     if (isListening) stopListening();
//     else startListening();
//   };

//   const transcriptPreview = [
//     finalTranscriptRef.current,
//     interimTranscript,
//   ]
//     .filter(Boolean)
//     .join(" ")
//     .trim();

//   return (
//     <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-3">
//           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clinic-600/10 text-clinic-700">
//             {isListening ? (
//               <StopCircle className="h-6 w-6 animate-pulse" />
//             ) : (
//               <Mic className="h-6 w-6" />
//             )}
//           </div>

//           <div>
//             <p className="text-sm font-semibold">Voice dictation</p>
//             <p className="text-xs text-slate-500">
//               {isListening ? "Listening..." : "Click to start"}
//             </p>
//           </div>
//         </div>

//         <button
//           type="button"
//           onClick={handleToggle}
//           disabled={!supported}
//           className="rounded-xl bg-clinic-600 px-4 py-2 text-white"
//         >
//           {isListening ? "Stop" : "Start"}
//         </button>
//       </div>

//       {error && (
//         <div className="mt-3 flex items-center gap-2 text-sm text-rose-600">
//           <AlertTriangle className="h-4 w-4" />
//           {error}
//         </div>
//       )}

//       {transcriptPreview && (
//         <div className="mt-3 rounded-xl bg-white p-3 text-sm text-slate-700">
//           {transcriptPreview}
//         </div>
//       )}
//     </div>
//   );
// }