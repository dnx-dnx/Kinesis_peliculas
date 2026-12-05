const GENRES = [
  ["Acción","✦"],["Aventura","➤"],["Drama","◈"],["Comedia","☺"],["Romance","♡"],["Suspenso","⌁"],
  ["Terror","☠"],["Ciencia ficción","✧"],["Fantasía","♢"],["Misterio","⌕"],["Crimen","▣"],["Thriller","⚡"],
  ["Animación","✿"],["Anime","ア"],["Documental","▤"],["Musical","♫"],["Familiar","⌂"],["Infantil","☆"],
  ["Superhéroes","✪"],["Artes marciales","拳"],["Guerra","⚔"],["Histórico","⌛"],["Western","♜"],["Deportes","◎"],
  ["Bélico","⚑"],["Biográfico","◉"],["Policíaco","⌖"],["Sobrenatural","☾"],["Distopía","⬡"],["Cortometrajes","▱"],
  ["Navidad","❄"],["Romance juvenil","♡"]
];
let catalog = [];
let activeType = "Todos";
let activeGenre = "Todos";
const MAX_CATALOG_ITEMS = 50;
const FEATURED_GENRES = ["Romance", "Acción", "Ciencia ficción", "Drama"];

const genreGrid = document.getElementById("genreGrid");
const movieGrid = document.getElementById("movieGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

function updateFilterUI(){
  document.querySelectorAll(".filter-chip").forEach(btn => {
    const selected = btn.dataset.filter === activeType;
    btn.classList.toggle("selected", selected);
    btn.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll(".genre-card").forEach(btn => {
    const selected = btn.dataset.genre === activeGenre;
    btn.classList.toggle("selected", selected);
    btn.setAttribute("aria-pressed", String(selected));
  });
  const moreSelect = document.getElementById("moreGenresSelect");
  if(moreSelect && moreSelect.value !== activeGenre){
    moreSelect.value = GENRES.some(([name]) => name === activeGenre && !FEATURED_GENRES.includes(name)) ? activeGenre : "Todos";
  }
  const title = document.getElementById("catalogTitle");
  if(activeGenre !== "Todos") title.textContent = activeGenre === "Romance" ? "Románticas" : activeGenre;
  else title.textContent = activeType === "Todos" ? "50 películas" : activeType === "Película" ? "Películas" : activeType === "Serie" ? "Series" : "Anime";
}
function renderGenres(){
  const featured = GENRES.filter(([name]) => FEATURED_GENRES.includes(name));
  const remaining = GENRES.filter(([name]) => !FEATURED_GENRES.includes(name));
  genreGrid.innerHTML = featured.map(([name,icon]) => {
    const label = name === "Romance" ? "Románticas" : name;
    return `<button class="genre-card" data-genre="${escapeHtml(name)}"><span class="genre-icon">${icon}</span><strong>${escapeHtml(label)}</strong></button>`;
  }).join("");
  const moreSelect = document.getElementById("moreGenresSelect");
  moreSelect.innerHTML = `<option value="Todos">Explorar todos los géneros</option>` +
    remaining.map(([name]) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");
  genreGrid.addEventListener("click", e => {
    const btn=e.target.closest("[data-genre]"); if(!btn)return;
    activeGenre=btn.dataset.genre;
    activeType="Todos";
    updateFilterUI();
    document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});
    renderCatalog();
  });
  moreSelect.addEventListener("change", () => {
    activeGenre=moreSelect.value;
    activeType="Todos";
    updateFilterUI();
    document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});
    renderCatalog();
  });
}
function escapeHtml(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function posterMarkup(item){
  const img=item.poster ? `<img src="${escapeHtml(item.poster)}" alt="Póster de ${escapeHtml(item.titulo)}" loading="lazy" onerror="this.remove()">` : "";
  return `<div class="poster">${img}<span class="poster-placeholder">K</span><span class="type-tag">${escapeHtml(item.tipo||"Película")}</span></div>`;
}
function renderCatalog(){
  const q=searchInput.value.trim().toLowerCase();
  const filtered=catalog.slice(0,MAX_CATALOG_ITEMS).filter(item=>{
    const typeOk=activeType==="Todos" || item.tipo===activeType;
    const genreOk=activeGenre==="Todos" || (item.generos||[]).includes(activeGenre);
    const textOk=!q || `${item.titulo} ${(item.generos||[]).join(" ")} ${item.descripcion||""}`.toLowerCase().includes(q);
    return typeOk && genreOk && textOk;
  });
  document.getElementById("resultCount").textContent=`${filtered.length} de ${MAX_CATALOG_ITEMS} espacios disponibles`;
  movieGrid.innerHTML=filtered.map(item=>`<article class="movie-card" data-id="${escapeHtml(item.id)}">${posterMarkup(item)}<div class="card-info"><h3>${escapeHtml(item.titulo)}</h3><div class="card-meta">${escapeHtml((item.generos||[]).slice(0,2).join(" · ")||"Sin género")}${item.anio?" · "+escapeHtml(item.anio):""}</div></div></article>`).join("");
  emptyState.hidden=filtered.length!==0;
}
function normalizeVideoUrl(url){
  if(!url)return "";
  const u=url.trim();

  // Google Drive: convierte el enlace compartido a vista previa embebible.
  const drive=u.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if(drive)return `https://drive.google.com/file/d/${drive[1]}/preview`;

  // MEGA: convierte el enlace compartido /file/ al reproductor /embed/.
  const mega=u.match(/mega\.nz\/file\/([^#?]+)(?:#([^?]+))?/i);
  if(mega)return `https://mega.nz/embed/${mega[1]}${mega[2]?"#"+mega[2]:""}`;

  // TeraBox: reconoce enlaces compartidos y los normaliza al formato web oficial.
  // Esta URL abre la página compartida; no es una URL directa MP4/HLS.
  let parsed;
  try { parsed=new URL(u); } catch { return u; }
  const host=parsed.hostname.toLowerCase();
  const isTeraBox=/(^|\.)(1024terabox|terabox|teraboxapp|1024tera|teraboxlink|terasharelink|freeterabox|4funbox|mirrobox|nephobox|momerybox|tibibox)\.(com|app|fun|net)$/i.test(host);
  if(isTeraBox){
    const share=u.match(/\/s\/1?([A-Za-z0-9_-]+)/i);
    const surl=share ? share[1] : parsed.searchParams.get("surl");
    if(surl)return `https://www.terabox.com/sharing/link?surl=${encodeURIComponent(surl)}`;
    return u;
  }

  // YouTube: convierte enlaces normales a formato embed.
  const yt=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]+)/i);
  if(yt)return `https://www.youtube.com/embed/${yt[1]}`;

  // Acepta URLs embed y enlaces directos de vídeo.
  return u;
}
function openPlayer(item){
  const url=normalizeVideoUrl(item.embedUrl||item.url);
  if(!url){alert("Este título todavía no tiene un enlace de reproducción.");return;}
  document.getElementById("playerTitle").textContent=item.titulo;
  document.getElementById("videoFrame").src=url;
  const sourceUrl=item.embedUrl||item.url||"";
  let isTeraBox=false;
  try { isTeraBox=/(^|\.)(1024terabox|terabox|teraboxapp|1024tera|teraboxlink|terasharelink|freeterabox|4funbox|mirrobox|nephobox|momerybox|tibibox)\.(com|app|fun|net)$/i.test(new URL(sourceUrl).hostname); } catch {}
  document.getElementById("playerNote").textContent=isTeraBox
    ? "Enlace TeraBox convertido al formato oficial de página compartida. La reproducción integrada depende de que TeraBox permita mostrar esa página dentro de KYNESIS. Para obtener un flujo MP4/HLS directo se requiere una integración API autorizada y un servicio backend."
    : (item.nota||"La reproducción depende de los permisos, el formato y la disponibilidad del enlace externo.");
  const modal=document.getElementById("playerModal");modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function closePlayer(){
  const modal=document.getElementById("playerModal");modal.classList.remove("open");modal.setAttribute("aria-hidden","true");
  document.getElementById("videoFrame").src="about:blank";document.body.style.overflow="";
}
movieGrid.addEventListener("click",e=>{const card=e.target.closest("[data-id]");if(!card)return;const item=catalog.find(x=>x.id===card.dataset.id);if(item)openPlayer(item);});
document.getElementById("closePlayer").addEventListener("click",closePlayer);
async function enterVideoFullscreen(){
  const target=document.getElementById("videoWrap");
  const frame=document.getElementById("videoFrame");
  try{
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    if(target.requestFullscreen){await target.requestFullscreen();}
    else if(frame.requestFullscreen){await frame.requestFullscreen();}
    else if(frame.webkitRequestFullscreen){frame.webkitRequestFullscreen();}
    else {alert("Este navegador no permite pantalla completa desde este reproductor. Usa el botón de pantalla completa del propio vídeo.");}
  }catch(err){
    alert("No se pudo activar la pantalla completa. Prueba el control de pantalla completa del reproductor.");
  }
}
document.getElementById("fullscreenBtn").addEventListener("click",enterVideoFullscreen);
document.getElementById("playerModal").addEventListener("click",e=>{if(e.target.dataset.close)closePlayer();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePlayer();});
searchInput.addEventListener("input",renderCatalog);
document.querySelectorAll(".filter-chip").forEach(btn=>btn.addEventListener("click",()=>{
  activeType=btn.dataset.filter;
  activeGenre="Todos";
  updateFilterUI();
  renderCatalog();
}));
document.getElementById("year").textContent=new Date().getFullYear();
renderGenres();
updateFilterUI();
fetch("catalogos/catalogo.json").then(r=>{if(!r.ok)throw new Error("No se pudo cargar el catálogo");return r.json();}).then(data=>{catalog=Array.isArray(data)?data:[];renderCatalog();}).catch(()=>{catalog=[];renderCatalog();});
