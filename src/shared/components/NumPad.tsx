import { useState } from "react";

interface NumPadProps {
  onKeyPress: (key: string) => void;
  onEnter?: () => void;
  showExtended?: boolean;
  variant?: "default" | "minimal";
}

export default function NumPad({ onKeyPress, onEnter, showExtended = false }: NumPadProps) {
  const [shift, setShift] = useState(false);

  const keys = showExtended
    ? [
        ["1", "2", "3"],
        ["4", "5", "6"],
        ["7", "8", "9"],
        [".", "0", "backspace"],
      ]
    : [
        ["1", "2", "3"],
        ["4", "5", "6"],
        ["7", "8", "9"],
        [shift ? "ABC" : "abc", "0", "backspace"],
      ];

  const extendedKeys = showExtended
    ? [
        ["http://", "https://", "del"],
        ["/", ":", "shift"],
        ["q", "w", "e"],
        ["r", "t", "y"],
      ]
    : [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ"],
        [shift ? "⬆" : "⬇", "z", "x", "c", "v", "b", "n", "m", "backspace"],
      ];

  const handleKey = (key: string) => {
    if (key === "backspace" || key === "del") {
      onKeyPress("backspace");
    } else if (key === "clear") {
      onKeyPress("clear");
    } else if (key === "http://") {
      onKeyPress("http://");
    } else if (key === "https://") {
      onKeyPress("https://");
    } else if (key === "shift") {
      setShift(!shift);
    } else if (key === "abc" || key === "ABC") {
      setShift(false);
    } else if (key === "⬆" || key === "⬇") {
      setShift(!shift);
    } else {
      onKeyPress(shift ? key.toUpperCase() : key);
    }
  };

  const btnBase =
    "flex items-center justify-center text-xl font-medium rounded-xl transition-all active:scale-95 select-none";
  const btnNumber =
    "bg-white border-2 border-slate-200 text-slate-800 hover:bg-slate-50 active:bg-slate-100";
  const btnAction =
    "bg-slate-100 text-slate-600 hover:bg-slate-200 active:bg-slate-300";
  const btnShift =
    shift ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600";

  return (
    <div className="bg-slate-50 rounded-2xl p-3">
      {showExtended && (
        <div className="grid grid-cols-10 gap-2 mb-2">
          {extendedKeys.flat().map((key, i) => (
            <button
              key={`ext-${i}`}
              onClick={() => handleKey(key)}
              className={`${btnBase} ${btnNumber} h-10 text-sm`}
            >
              {key === "backspace" ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
                </svg>
              ) : key === "shift" ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              ) : (
                key
              )}
            </button>
          ))}
        </div>
      )}

      <div className={`grid gap-2 ${showExtended ? "grid-cols-3" : "grid-cols-3"}`}>
        {keys.flat().map((key, i) => (
          <button
            key={`num-${i}`}
            onClick={() => handleKey(key)}
            className={`${btnBase} h-14 text-2xl ${
              key === "backspace"
                ? btnAction
                : key === "abc" || key === "ABC"
                ? btnShift
                : btnNumber
            }`}
          >
            {key === "backspace" ? (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
              </svg>
            ) : key === "abc" || key === "ABC" ? (
              <span className="text-sm font-bold">{key}</span>
            ) : key === "shift" || key === "⬆" || key === "⬇" ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            ) : (
              key
            )}
          </button>
        ))}
      </div>

      {onEnter && (
        <button
          onClick={onEnter}
          className="w-full mt-2 py-4 bg-green-600 hover:bg-green-700 text-white text-xl font-bold rounded-xl transition-all active:scale-[0.98]"
        >
          ACEPTAR
        </button>
      )}
    </div>
  );
}
