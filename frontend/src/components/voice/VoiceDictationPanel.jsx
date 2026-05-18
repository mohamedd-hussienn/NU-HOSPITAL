// // import { useState } from "react";
// // import VoiceDictationButton from "./VoiceDictationButton";

// // export default function VoiceDictationPanel({ fields = [], onTranscript }) {
// //   const [selectedField, setSelectedField] = useState(fields[0]?.key || "");
// //   const activeLabel = fields.find((field) => field.key === selectedField)?.label || "Select a field";

// //   const handleFieldChoice = (fieldKey) => {
// //     setSelectedField(fieldKey);
// //   };

// //   const handleTranscript = (text) => {
// //     if (!selectedField) {
// //       return;
// //     }
// //     onTranscript?.(selectedField, text);
// //   };

// //   return (
// //     <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
// //       <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
// //         <div>
// //           <p className="text-sm font-semibold text-slate-900">Dictate to one field</p>
// //           <p className="mt-1 text-xs text-slate-500">
// //             Choose the field below, then start dictation to append text automatically.
// //           </p>
// //         </div>
// //         <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">
// //           Target: <span className="font-semibold text-slate-900">{activeLabel}</span>
// //         </div>
// //       </div>

// //       <div className="mb-4 flex flex-wrap gap-2">
// //         {fields.map((field) => (
// //           <button
// //             key={field.key}
// //             type="button"
// //             onClick={() => handleFieldChoice(field.key)}
// //             className={`rounded-full border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-clinic-500 ${
// //               selectedField === field.key
// //                 ? "border-clinic-600 bg-clinic-600/10 text-clinic-700"
// //                 : "border-slate-200 bg-white text-slate-600 hover:border-clinic-300 hover:bg-clinic-50"
// //             }`}
// //           >
// //             {field.label}
// //           </button>
// //         ))}
// //       </div>

// //       <VoiceDictationButton onTranscript={handleTranscript} />
// //     </div>
// //   );
// // }
// import { useEffect, useRef, useState } from "react";
// import VoiceDictationButton from "./VoiceDictationButton";

// export default function VoiceDictationPanel({ fields = [], onTranscript }) {
//   const selectedFieldRef = useRef(fields[0]?.key || "");
//   const [selectedFieldUI, setSelectedFieldUI] = useState(fields[0]?.key || "");

//   const activeLabel =
//     fields.find((field) => field.key === selectedFieldUI)?.label || "Select a field";

//   useEffect(() => {
//     if (fields.length && !selectedFieldRef.current) {
//       selectedFieldRef.current = fields[0].key;
//       setSelectedFieldUI(fields[0].key);
//     }
//   }, [fields]);

//   const handleFieldChoice = (fieldKey) => {
//     selectedFieldRef.current = fieldKey;   // ✅ real-time value (important)
//     setSelectedFieldUI(fieldKey);         // UI only
//   };

//   const handleTranscript = (text) => {
//     if (!selectedFieldRef.current) return;

//     onTranscript?.(selectedFieldRef.current, text);
//   };

//   return (
//     <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
//       <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <p className="text-sm font-semibold text-slate-900">Dictate to one field</p>
//           <p className="mt-1 text-xs text-slate-500">
//             Choose the field below, then start dictation.
//           </p>
//         </div>

//         <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">
//           Target: <span className="font-semibold text-slate-900">{activeLabel}</span>
//         </div>
//       </div>

//       <div className="mb-4 flex flex-wrap gap-2">
//         {fields.map((field) => (
//           <button
//             key={field.key}
//             type="button"
//             onClick={() => handleFieldChoice(field.key)}
//             className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
//               selectedFieldUI === field.key
//                 ? "border-clinic-600 bg-clinic-600/10 text-clinic-700"
//                 : "border-slate-200 bg-white text-slate-600 hover:border-clinic-300 hover:bg-clinic-50"
//             }`}
//           >
//             {field.label}
//           </button>
//         ))}
//       </div>

//       <VoiceDictationButton onTranscript={handleTranscript} />
//     </div>
//   );
// }