import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://qwjkwynnmsdpaqokrzal.supabase.co";
const SUPABASE_KEY = "sb_publishable_sCcYVm-vJsZahhEcq3ufVQ_vJboDppV";
const BUCKET = "kynesis-subtitle-source";
const FUNCTION_URL = SUPABASE_URL + "/functions/v1/kynesis-transcribe";
const client = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const root = document.querySelector("[data-anime-transcription]");
if (root) {
  const login = root.querySelector("[data-at-login]");
  const email = root.querySelector("[data-at-email]");
  const password = root.querySelector("[data-at-password]");
  const loginButton = root.querySelector("[data-at-login-button]");
  const logoutButton = root.querySelector("[data-at-logout]");
  const uploadArea = root.querySelector("[data-at-upload-area]");
  const fileInput = root.querySelector("[data-at-file]");
  const runButton = root.querySelector("[data-at-run]");
  const status = root.querySelector("[data-at-status]");
  const transcript = root.querySelector("[data-at-transcript]");
  const copyButton = root.querySelector("[data-at-copy]");
  let admin = false;

  const say = (message) => { status.textContent = message; };
  const context = () => window.KYNESIS_SUBTITLE_CONTEXT || {};
  const setAdmin = (value) => {
    admin = value;
    login.hidden = value;
    uploadArea.hidden = !value;
    logoutButton.hidden = !value;
  };

  async function refreshAdmin() {
    const { data: { user } } = await client.auth.getUser();
    const allowed = !!user && user.app_metadata?.role === "kynesis_subtitles_admin";
    setAdmin(allowed);
    if (user && !allowed) say("Esta cuenta no tiene permisos de administración de subtítulos.");
    return allowed;
  }

  loginButton.addEventListener("click", async () => {
    loginButton.disabled = true;
    say("Validando acceso…");
    try {
      const { error } = await client.auth.signInWithPassword({
        email: email.value.trim(),
        password: password.value
      });
      if (error) throw error;
      if (!(await refreshAdmin())) {
        await client.auth.signOut();
        throw new Error("La cuenta no tiene el rol administrativo requerido.");
      }
      password.value = "";
      say("Acceso administrativo confirmado.");
    } catch (error) {
      say(error.message || "No se pudo iniciar sesión.");
    } finally {
      loginButton.disabled = false;
    }
  });

  logoutButton.addEventListener("click", async () => {
    await client.auth.signOut();
    setAdmin(false);
    say("Sesión cerrada.");
  });

  runButton.addEventListener("click", async () => {
    const file = fileInput.files?.[0];
    const ctx = context();
    if (!admin || !file) return say("Inicia sesión y selecciona un archivo.");
    if (file.size > 25 * 1024 * 1024) return say("El archivo supera el límite de 25 MB.");
    if (!/\.(mp3|mp4|m4a|mpeg|mpga|wav|webm|ogg|flac)$/i.test(file.name)) {
      return say("Formato no admitido. Usa MP3, MP4, M4A, WAV, WebM, OGG o FLAC.");
    }
    if (!ctx.contentId || !ctx.season || !ctx.episode) return say("Selecciona un episodio de anime antes de continuar.");

    runButton.disabled = true;
    transcript.value = "";
    say("Subiendo archivo privado…");
    const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-100);
    const path = "anime/" + String(ctx.contentId).replace(/[^a-zA-Z0-9_-]/g, "_") +
      "/s" + ctx.season + "e" + ctx.episode + "-" + Date.now() + "-" + safeName;
    try {
      const { error: uploadError } = await client.storage.from(BUCKET).upload(path, file, {
        cacheControl: "0", upsert: false, contentType: file.type || "application/octet-stream"
      });
      if (uploadError) throw uploadError;

      say("Archivo recibido. Solicitando transcripción a OpenAI…");
      const { data, error } = await client.functions.invoke("kynesis-transcribe", {
        body: { path }
      });
      if (error) throw error;
      if (!data?.success || typeof data.transcript !== "string") {
        throw new Error(data?.error || "No se recibió la transcripción.");
      }
      transcript.value = data.transcript;
      say("Transcripción generada para " + (ctx.title || "anime") +
        " · T" + ctx.season + " E" + ctx.episode +
        ". Los tiempos SRT aún están pendientes.");
    } catch (error) {
      say(error.message || "No se pudo completar la transcripción.");
    } finally {
      runButton.disabled = false;
    }
  });

  copyButton.addEventListener("click", async () => {
    if (!transcript.value) return;
    try {
      await navigator.clipboard.writeText(transcript.value);
      say("Transcripción copiada.");
    } catch (_) {
      say("No se pudo copiar automáticamente; selecciona el texto.");
    }
  });

  refreshAdmin().then((allowed) => {
    if (allowed) say("Sesión administrativa activa. Selecciona un episodio y carga un archivo autorizado.");
  }).catch(() => setAdmin(false));
}
