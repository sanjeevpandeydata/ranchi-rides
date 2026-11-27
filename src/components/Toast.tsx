"use client";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
type Toast = { id: number; message: string; kind: "success" | "error" };
const Ctx = createContext<(message: string, kind?: Toast["kind"]) => void>(() => {});
export const useToast = () => useContext(Ctx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((message: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  return <Ctx.Provider value={push}>{children}
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${t.kind === "success" ? "bg-[#0C0C0D] text-white" : "bg-red-600 text-white"}`}>{t.message}</div>
      ))}
    </div></Ctx.Provider>;
}
