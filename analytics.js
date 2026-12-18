(() => {
  "use strict";

  const PROJECT_URL = "https://qwjkwynnmsdpaqokrzal.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_sCcYVm-vJsZahhEcq3ufVQ_vJboDppV";
  const FUNCTION_URL = PROJECT_URL + "/functions/v1/kinesis-visitor-counter";
  const STORAGE_KEY = "kynesis_visitor_id_v1";
  const REQUEST_KEY = "kynesis_visit_sent_v1";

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
    const footer = document.querySelector("footer");
    if (!footer || document.getElementById("kynesisVisitorCounter")) return;

    const counter = document.createElement("div");
    counter.id = "kynesisVisitorCounter";
    counter.setAttribute("aria-live", "polite");
    counter.style.cssText = "margin:14px auto 0;text-align:center;color:#9ba8b8;font:12px/1.6 system-ui,sans-serif;display:flex;justify-content:center;gap:18px;flex-wrap:wrap";
    counter.innerHTML = '<span>Visitantes: <strong data-total>—</strong></span><span>Hoy: <strong data-today>—</strong></span>';
    footer.appendChild(counter);
  }

  async function registerVisit() {
    let visitorId;
    try {
      visitorId = getVisitorId();
      if (!visitorId) return;

      const today = new Date().toISOString().slice(0, 10);
      const requestMarker = today + ":" + visitorId;
      if (sessionStorage.getItem(REQUEST_KEY) === requestMarker) return;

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
      const root = document.getElementById("kynesisVisitorCounter");
      if (root) {
        root.querySelector("[data-total]").textContent = Number(stats.total).toLocaleString("es-GT");
        root.querySelector("[data-today]").textContent = Number(stats.today).toLocaleString("es-GT");
      }
      sessionStorage.setItem(REQUEST_KEY, requestMarker);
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