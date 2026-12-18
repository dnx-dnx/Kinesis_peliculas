(() => {
  "use strict";

  const PROJECT_URL = "https://qwjkwynnmsdpaqokrzal.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_sCcYVm-vJsZahhEcq3ufVQ_vJboDppV";
  const FUNCTION_URL = PROJECT_URL + "/functions/v1/kinesis-visitor-counter";
  const STORAGE_KEY = "kynesis_visitor_id_v1";
  const STATS_KEY = "kynesis_visitor_stats_v1";

  function getVisitorId() {
    try {
      let id = localStorage.getItem(STORAGE_KEY);
      if (!id) {
        id = (crypto.randomUUID
          ? crypto.randomUUID()
          : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
              const r = Math.random() * 16 | 0;
              return (c === "x" ? r : (r & 3 | 8)).toString(16);
            }));
        localStorage.setItem(STORAGE_KEY, id);
      }
      return id;
    } catch {
      return null;
    }
  }

  function mountCounter() {
    if (document.getElementById("kynesisVisitorCounter")) return;

    const counter = document.createElement("div");
    counter.id = "kynesisVisitorCounter";
    counter.setAttribute("role", "status");
    counter.setAttribute("aria-label", "Estadísticas de visitas");
    counter.setAttribute("aria-live", "polite");
    counter.style.cssText = "position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:10px;padding:9px 13px;border:1px solid rgba(110,190,255,.32);border-radius:999px;background:rgba(8,18,34,.92);box-shadow:0 4px 18px rgba(0,0,0,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#eaf5ff;font:600 12px/1.2 system-ui,sans-serif;letter-spacing:.2px;white-space:nowrap;pointer-events:none";
    counter.innerHTML = '<span>V <strong data-total>—</strong></span><span aria-hidden="true" style="width:1px;height:15px;background:rgba(180,210,240,.35)"></span><span>H <strong data-today>—</strong></span>';
    document.body.appendChild(counter);

    // Mostrar inmediatamente el último dato válido mientras se consulta el servidor.
    try {
      const cached = JSON.parse(localStorage.getItem(STATS_KEY) || "null");
      if (cached && Number.isFinite(Number(cached.total)) && Number.isFinite(Number(cached.today))) {
        renderStats(cached);
      }
    } catch {
      // La caché es opcional; la consulta al servidor sigue siendo la fuente oficial.
    }
  }

  function renderStats(stats) {
    const root = document.getElementById("kynesisVisitorCounter");
    if (!root) return;
    root.querySelector("[data-total]").textContent = Number(stats.total).toLocaleString("es-GT");
    root.querySelector("[data-today]").textContent = Number(stats.today).toLocaleString("es-GT");
  }

  async function registerVisit() {
    let visitorId;
    try {
      visitorId = getVisitorId();
      if (!visitorId) return;

      const response = await fetch(FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": PUBLISHABLE_KEY
        },
        body: JSON.stringify({ visitorId }),
        cache: "no-store",
        credentials: "omit"
      });

      if (!response.ok) throw new Error("Visitor counter request failed");
      const stats = await response.json();
      renderStats(stats);
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify({
          total: Number(stats.total),
          today: Number(stats.today)
        }));
      } catch {
        // No impedir que el contador funcione si el almacenamiento está bloqueado.
      }
    } catch (error) {
      console.warn("KYNESIS visitor counter:", error);
    }
  }

  function start() {
    mountCounter();
    registerVisit();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();