const GENRES = [
  ["Acción","✦"],["Aventura","➤"],["Drama","◈"],["Series","▣"],["Comedia","☺"],["Romance","♡"],["Suspenso","⌁"],
  ["Terror","☠"],["Ciencia ficción","✧"],["Fantasía","♢"],["Misterio","⌕"],["Crimen","▣"],["Thriller","⚡"],
  ["Animación","✿"],["Anime","ア"],["Documental","▤"],["Musical","♫"],["Familiar","⌂"],["Infantil","☆"],
  ["Superhéroes","✪"],["Artes marciales","拳"],["Guerra","⚔"],["Histórico","⌛"],["Western","♜"],["Deportes","◎"],
  ["Bélico","⚑"],["Biográfico","◉"],["Policíaco","⌖"],["Sobrenatural","☾"],["Distopía","⬡"],["Cortometrajes","▱"],
  ["Navidad","❄"],["Romance juvenil","♡"]
];
let catalog = [];
let activeType = "Película"; // El catálogo inicial pagina exclusivamente películas.
let activeGenre = "Todos";
const PAGE_SIZE = 50;
const pageParam = Number(new URLSearchParams(location.search).get("pagina"));
let currentPage = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
let previousFilterKey = null;
const FEATURED_GENRES = ["Romance", "Acción", "Ciencia ficción", "Series"];

const genreGrid = document.getElementById("genreGrid");
const movieGrid = document.getElementById("movieGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const premieresFilter = document.getElementById("premieresFilter");
const currentYear = new Date().getFullYear();
if(document.getElementById("premieresYear")) document.getElementById("premieresYear").textContent = currentYear;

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
  if(premieresFilter){premieresFilter.classList.toggle("selected",activeGenre==="Estrenos");premieresFilter.setAttribute("aria-pressed",String(activeGenre==="Estrenos"));}
  const moreSelect = document.getElementById("moreGenresSelect");
  if(moreSelect && moreSelect.value !== activeGenre){
    moreSelect.value = GENRES.some(([name]) => name === activeGenre && !FEATURED_GENRES.includes(name)) ? activeGenre : "Todos";
  }
  const title = document.getElementById("catalogTitle");
  if(activeGenre === "Estrenos") title.textContent = "Estrenos " + currentYear;
  else if(activeGenre !== "Todos") title.textContent = activeGenre === "Romance" ? "Románticas" : activeGenre;
  else title.textContent = activeGenre === "Series" || activeType === "Serie" ? "Series" : activeType === "Todos" ? "50 películas" : activeType === "Película" ? "Películas" : "Anime";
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
    activeType=activeGenre==="Series" ? "Serie" : "Todos";
    updateFilterUI();
    document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});
    renderCatalog();
  });
  moreSelect.addEventListener("change", () => {
    activeGenre=moreSelect.value;
    activeType=activeGenre==="Series" ? "Serie" : "Todos";
    updateFilterUI();
    document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});
    renderCatalog();
  });
  if(premieresFilter) premieresFilter.addEventListener("click",()=>{
    activeGenre="Estrenos";
    activeType="Película";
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
  const filtered=catalog.filter(item=>{
    const typeOk=activeType==="Todos" || item.tipo===activeType;
    const yearOk=activeGenre!=="Estrenos" || (item.tipo==="Película" && Number(item.anio)===currentYear);
    const genreOk=activeGenre==="Todos" || activeGenre==="Estrenos" || (activeGenre==="Series" ? item.tipo==="Serie" : (item.generos||[]).includes(activeGenre));
    const normalizeSearch=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const words=normalizeSearch(q).split(/\s+/).filter(Boolean);
    const haystack=normalizeSearch(`${item.titulo} ${(item.generos||[]).join(" ")} ${item.descripcion||""}`);
    const textOk=words.every(w=>haystack.includes(w));
    return typeOk && yearOk && genreOk && textOk;
  });
  const filterKey = JSON.stringify([q,activeType,activeGenre]);
  if(previousFilterKey !== null && filterKey !== previousFilterKey){currentPage=1;}
  previousFilterKey=filterKey;
  const pages=Math.ceil(filtered.length/PAGE_SIZE);
  currentPage=Math.min(Math.max(1,currentPage),Math.max(1,pages));
  const pageUrl=new URL(location.href);
  if(currentPage>1) pageUrl.searchParams.set("pagina",String(currentPage));
  else pageUrl.searchParams.delete("pagina");
  history.replaceState(null,"",pageUrl.pathname+pageUrl.search+pageUrl.hash);
  const visible=filtered.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
  const countType=activeType==="Serie"?"series":activeType==="Película"?"películas":activeType==="Anime"?"anime":"títulos";
  const title=document.getElementById("catalogTitle");
  if(activeGenre==="Todos")title.textContent=`${filtered.length} ${countType}`;
  document.getElementById("resultCount").textContent=filtered.length?`Mostrando ${(currentPage-1)*PAGE_SIZE+1}–${(currentPage-1)*PAGE_SIZE+visible.length} de ${filtered.length} ${countType}`:`0 resultados`;
  renderPagination(pages);
  movieGrid.innerHTML=visible.map(item=>`<article class="movie-card" data-id="${escapeHtml(item.id)}">${posterMarkup(item)}<div class="card-info"><h3>${escapeHtml(item.titulo)}</h3><div class="card-meta">${(item.generos||[]).map(g=>`<span class="genre-tag">${escapeHtml(g)}</span>`).join("")||`<span class="genre-tag genre-tag-missing">Sin género</span>`}${item.anio?`<span class="movie-year">${escapeHtml(item.anio)}</span>`:""}</div></div></article>`).join("");
  emptyState.hidden=filtered.length!==0;
  return filtered.length;
}
function renderPagination(total){
  const section=document.getElementById("catalogo");
  const grid=document.getElementById("movieGrid");
  const hint=section.querySelector(".catalog-hint");
  const empty=document.getElementById("emptyState");
  const cssId="kynesis-pagination-style";
  if(!document.getElementById(cssId)){
    const css=document.createElement("style");css.id=cssId;
    css.textContent=".catalog-section .kynesis-pagination{display:flex!important;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;width:100%;margin:16px 0 24px;clear:both}.catalog-section .kynesis-pagination button{min-width:42px;min-height:44px;padding:8px 12px;border:1px solid #b18b43;border-radius:8px;background:#21170f;color:#ffe1a0;cursor:pointer;font:inherit}.catalog-section .kynesis-pagination button[aria-current=page]{background:#c99b3c;color:#160f06;font-weight:700}.catalog-section .kynesis-pagination button:disabled{opacity:.4;cursor:default}.catalog-section .kynesis-pagination[hidden]{display:none!important}";
    document.head.appendChild(css);
  }
  function getNav(id,anchor,position){
    let nav=document.getElementById(id);
    if(!nav){
      nav=document.createElement("nav");nav.id=id;nav.className="kynesis-pagination";nav.setAttribute("aria-label","Páginas del catálogo");
      anchor.insertAdjacentElement(position,nav);
    }
    if(!nav.dataset.paginationBound){
      nav.dataset.paginationBound="true";
      nav.addEventListener("click",e=>{const btn=e.target.closest("button[data-page]");if(!btn||btn.disabled)return;currentPage=Number(btn.dataset.page);renderCatalog();section.scrollIntoView({behavior:"smooth",block:"start"});});
    }
    return nav;
  }
  const topNav=getNav("catalogPaginationTop",hint||grid,"beforeend");
  if(!topNav.isConnected||topNav.parentElement!==section||topNav.nextElementSibling!==grid)grid.before(topNav);
  const bottomNav=getNav("catalogPaginationBottom",empty||grid,"beforeend");
  if(!bottomNav.isConnected||bottomNav.parentElement!==section||bottomNav.previousElementSibling!==grid)grid.after(bottomNav);
  [topNav,bottomNav].forEach(nav=>{
    nav.hidden=total<=1;nav.replaceChildren();if(total<=1)return;
    const add=(label,page,disabled=false)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.dataset.page=page;b.disabled=disabled;if(page===currentPage&&/^\d+$/.test(label))b.setAttribute("aria-current","page");nav.appendChild(b);};
    add("‹ Anterior",currentPage-1,currentPage===1);
    const numbers=new Set([1,total]);for(let i=Math.max(1,currentPage-2);i<=Math.min(total,currentPage+2);i++)numbers.add(i);
    let last=0;[...numbers].sort((a,b)=>a-b).forEach(n=>{if(n-last>1){const gap=document.createElement("span");gap.textContent="…";nav.appendChild(gap);}add(String(n),n);last=n;});
    add("Siguiente ›",currentPage+1,currentPage===total);
  });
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

  // YouTube: convierte enlaces normales a formato embed.
  const yt=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]+)/i);
  if(yt)return `https://www.youtube.com/embed/${yt[1]}`;

  // Acepta URLs embed y enlaces directos de vídeo.
  return u;
}
function openPlayer(item){
  if(!item)return;
  const page=(item.tipo==="Serie" || item.tipo==="Anime") ? "serie.html" : "ver.html";
  window.location.href=`${page}?id=${encodeURIComponent(item.id)}`;
}
/* Reproductor modal conservado como respaldo para integraciones internas. */
function openPlayerModal(item){
  const url=normalizeVideoUrl(item.embedUrl||item.url);
  if(!url){alert("Este título todavía no tiene un enlace de reproducción.");return;}
  document.getElementById("playerTitle").textContent=item.titulo;
  document.getElementById("videoFrame").src=url;
  document.getElementById("playerNote").textContent=item.nota||"La reproducción depende de los permisos, el formato y la disponibilidad del enlace externo.";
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
const seriesNavLink=document.querySelector("[data-series-filter]");
if(seriesNavLink)seriesNavLink.addEventListener("click",e=>{
  e.preventDefault();
  activeType="Serie";
  activeGenre="Todos";
  updateFilterUI();
  renderCatalog();
  document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});
});
let searchAnalyticsTimer=null;
let lastTrackedSearch="";
function trackCatalogSearch(rawTerm,eventType="search_query"){
  const term=String(rawTerm||"").trim().toLocaleLowerCase("es").replace(/\\s+/g," ").slice(0,80);
  const key=eventType+"|"+term;
  if(term.length<2||key===lastTrackedSearch)return;
  lastTrackedSearch=key;
  try{
    const visitorId=localStorage.getItem("kynesis_visitor_id_v1");
    if(!visitorId)return;
    let sessionId=sessionStorage.getItem("kynesis_content_session_v1");
    if(!sessionId){sessionId=crypto.randomUUID();sessionStorage.setItem("kynesis_content_session_v1",sessionId);}
    fetch("https://qwjkwynnmsdpaqokrzal.supabase.co/functions/v1/kinesis-content-analytics",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({action:"track",visitorId,sessionId,eventType,contentId:"search",title:term,contentType:"Otro",provider:"catalog-search"}),
      cache:"no-store",credentials:"omit",keepalive:true
    }).catch(()=>{});
  }catch(_){}
}
searchInput.addEventListener("input",()=>{
  const resultCount=renderCatalog();
  if(searchAnalyticsTimer)clearTimeout(searchAnalyticsTimer);
  searchAnalyticsTimer=setTimeout(()=>trackCatalogSearch(searchInput.value,resultCount===0?"search_no_results":"search_query"),900);
});
document.querySelectorAll(".filter-chip").forEach(btn=>btn.addEventListener("click",()=>{
  activeType=btn.dataset.filter;
  activeGenre="Todos";
  updateFilterUI();
  renderCatalog();
}));
document.getElementById("year").textContent=new Date().getFullYear();
renderGenres();
updateFilterUI();
Promise.all([fetch("catalogos/catalogo.json",{cache:"no-store"}),fetch("catalogos/series.json",{cache:"no-store"})]).then(async responses=>{if(!responses[0].ok)throw new Error("No se pudo cargar el catálogo");const movies=await responses[0].json();const shows=responses[1].ok?await responses[1].json():[];catalog=[...(Array.isArray(movies)?movies:[]),...(Array.isArray(shows)?shows:[])];renderCatalog();}).catch(error=>{console.error("KYNESIS catalog:",error);catalog=[];renderCatalog();});
