import { useEffect, useState } from "react";
import { VESTA_CONFIG } from "@/config/vesta";

export function PromotionPopup() {
  const promo = VESTA_CONFIG.popup;
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!promo.enabled || !promo.title || typeof window === "undefined") return;
    const today = new Date().toISOString().slice(0, 10);
    if ((promo.startDate && today < promo.startDate) || (promo.endDate && today > promo.endDate)) return;
    const key = "vesta-popup-dismissed";
    const last = Number(localStorage.getItem(key) || 0);
    const days = Math.max(1, Number(promo.frequencyDays || 7));
    if (Date.now() - last < days * 86400000) return;
    const timer = window.setTimeout(() => setVisible(true), Math.max(1, Number(promo.delaySeconds || 6)) * 1000);
    return () => window.clearTimeout(timer);
  }, [promo]);
  const close = () => {
    localStorage.setItem("vesta-popup-dismissed", String(Date.now()));
    setVisible(false);
  };
  if (!visible) return null;
  return <div className="fixed inset-0 z-[120] grid place-items-center bg-night/70 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="vesta-popup-title" className="relative grid w-full max-w-3xl overflow-hidden rounded-2xl bg-ivory text-night shadow-2xl md:grid-cols-2">
      <button type="button" onClick={close} aria-label="Cerrar anuncio" className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-night/80 text-white">×</button>
      {promo.image && <img src={promo.image} alt={promo.imageAlt || ""} className="h-56 w-full object-cover md:h-full" />}
      <div className="p-7 sm:p-10"><p className="text-xs font-bold uppercase tracking-[.2em] text-terracotta">{promo.type}</p><h2 id="vesta-popup-title" className="mt-3 font-display text-4xl font-semibold">{promo.title}</h2><p className="mt-4 text-sm leading-7">{promo.body}</p>{promo.buttonLabel && <a href={promo.buttonLink || "/promociones"} onClick={close} className="mt-6 inline-flex rounded-full bg-night px-6 py-3 text-sm font-semibold text-ivory">{promo.buttonLabel}</a>}</div>
    </section>
  </div>;
}