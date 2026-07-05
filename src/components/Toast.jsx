import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";

const ToastContext = createContext(null);

let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const addToast = useCallback((type, message, duration = 4000) => {
    const id = ++toastIdCounter;
    const toast = { id, type, message, createdAt: Date.now(), duration };

    setToasts(prev => {
      const next = [toast, ...prev];
      // Keep max 3 visible
      if (next.length > 3) {
        const removed = next.slice(3);
        removed.forEach(t => {
          if (timers.current[t.id]) {
            clearTimeout(timers.current[t.id]);
            delete timers.current[t.id];
          }
        });
        return next.slice(0, 3);
      }
      return next;
    });

    timers.current[id] = setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  const toast = useCallback({
    success: (msg, dur) => addToast("success", msg, dur),
    error: (msg, dur) => addToast("error", msg, dur || 6000),
    info: (msg, dur) => addToast("info", msg, dur),
  }, [addToast]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach(clearTimeout);
    };
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}

// ─── Toast Container & Item ────────────────────────────────────────────────

const TOAST_STYLES = {
  success: {
    bg: "bg-[#DCFCE7]",
    border: "border-[#86EFAC]",
    text: "text-[#166534]",
    icon: "✓",
    iconBg: "bg-[#22C55E]",
    progressBg: "bg-[#22C55E]",
  },
  error: {
    bg: "bg-[#FEE2E2]",
    border: "border-[#FCA5A5]",
    text: "text-[#991B1B]",
    icon: "!",
    iconBg: "bg-[#EF4444]",
    progressBg: "bg-[#EF4444]",
  },
  info: {
    bg: "bg-[#F0F5FF]",
    border: "border-[#93C5FD]",
    text: "text-[#1E3A8A]",
    icon: "i",
    iconBg: "bg-[#3B82F6]",
    progressBg: "bg-[#3B82F6]",
  },
};

function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none" style={{ maxWidth: 380 }}>
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }) {
  const s = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const start = Date.now();
    const dur = toast.duration;
    const frame = () => {
      const elapsed = Date.now() - start;
      const pct = Math.max(0, 100 - (elapsed / dur) * 100);
      setProgress(pct);
      if (pct > 0) requestAnimationFrame(frame);
    };
    const raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [toast.duration]);

  return (
    <div
      className={`pointer-events-auto ${s.bg} border ${s.border} rounded-xl shadow-lg overflow-hidden animate-[slideIn_0.25s_ease-out]`}
      style={{ animation: "slideIn 0.25s ease-out" }}
    >
      <div className="flex items-start gap-3 p-3.5 pr-2">
        <div className={`w-6 h-6 rounded-full ${s.iconBg} text-white flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5`}>
          {s.icon}
        </div>
        <div className={`flex-1 ${s.text} text-[13px] font-semibold leading-snug`}>
          {toast.message}
        </div>
        <button
          onClick={onDismiss}
          className={`${s.text} opacity-50 hover:opacity-100 transition-opacity text-lg font-bold bg-transparent border-none cursor-pointer px-1.5 shrink-0`}
        >
          ×
        </button>
      </div>
      {/* Progress bar */}
      <div className="h-0.5 w-full bg-black/5">
        <div
          className={`h-full ${s.progressBg} opacity-40 transition-none`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
