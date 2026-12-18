(()=>{"use strict";
const CATALOG_URL="../catalogos/catalogo.json",grid=document.getElementById("grid"),status=document.getElementById("status"),search=document.getElementById("search"),count=document.getElementById("count");
let items=[],visible=[],focusIndex=0;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function poster(item){return item.poster?'<img loading="lazy" src="'+esc(item.poster)+'" alt="" onerror="this.remove()">':""}
function render(){
 const q=search.value.trim().toLocaleLowerCase("es");
 visible=items.filter(x=>(x.tipo||"Película")==="Película"&&(!q||[x.titulo,x.tituloOriginal,...(x.generos||[])].join(" ").toLocaleLowerCase("es").includes(q)));
 count.textContent=visible.length+" títulos";
 grid.innerHTML=visible.map((x,i)=>'<button class="card" type="button" data-index="'+i+'" aria-label="Reproducir '+esc(x.titulo)+'"><span class="poster">'+poster(x)+'<span class="fallback">K</span></span><span class="info"><h3>'+esc(x.titulo)+'</h3><span class="meta">'+esc((x.generos||[]).slice(0,2).join(" · "))+(x.anio?" · "+esc(x.anio):"")+'</span></span></button>').join("");
 status.hidden=visible.length>0;
 if(!visible.length){status.textContent="No se encontraron títulos.";status.className="status";}
 focusIndex=Math.min(focusIndex,Math.max(0,visible.length-1));
}
function focusCard(i){const cards=[...grid.querySelectorAll(".card")];if(!cards.length)return;focusIndex=(i+cards.length)%cards.length;cards[focusIndex].focus({preventScroll:true});cards[focusIndex].scrollIntoView({block:"nearest",inline:"nearest"});}
function play(i){const item=visible[i];if(!item)return;location.href="../ver.html?id="+encodeURIComponent(item.id);}
grid.addEventListener("click",e=>{const card=e.target.closest(".card");if(card)play(Number(card.dataset.index));});
grid.addEventListener("focusin",e=>{const card=e.target.closest(".card");if(card)focusIndex=Number(card.dataset.index);});
search.addEventListener("input",()=>{render();});
document.getElementById("browse").addEventListener("click",()=>{document.getElementById("movies").scrollIntoView();focusCard(0);});
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x===b));if(b.dataset.view==="movies"){document.getElementById("movies").scrollIntoView();focusCard(0)}else window.scrollTo({top:0,behavior:"smooth"})}));
function back(){if(document.activeElement===search&&search.value){search.value="";render();return}if(search===document.activeElement){search.blur();focusCard(focusIndex);return}if(window.scrollY>0){window.scrollTo({top:0,behavior:"smooth"});return}if(history.length>1){history.back();return}try{window.close()}catch(_){}}
document.addEventListener("keydown",e=>{
 const key=e.key,active=document.activeElement;
 if(key==="Escape"||key==="Backspace"||key==="BrowserBack"||key==="GoBack"||e.keyCode===461){e.preventDefault();back();return}
 if(active===search){if(key==="ArrowDown"){e.preventDefault();focusCard(0)}return}
 const cards=[...grid.querySelectorAll(".card")];if(!cards.length)return;
 if(key==="ArrowRight"||key==="ArrowLeft"||key==="ArrowDown"||key==="ArrowUp"){
  e.preventDefault();const cols=window.innerWidth>1500?6:window.innerWidth>1100?5:window.innerWidth>760?4:2;
  focusCard(focusIndex+(key==="ArrowRight"?1:key==="ArrowLeft"?-1:key==="ArrowDown"?cols:-cols));return;
 }
 if(key==="Enter"&&active.classList.contains("card")){e.preventDefault();play(Number(active.dataset.index))}
});
fetch(CATALOG_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(data=>{const raw=Array.isArray(data)?data:[],seen=new Set();items=raw.filter(item=>{const key=String(item.id||item.titulo||"").trim().toLocaleLowerCase("es");if(!key||seen.has(key))return false;seen.add(key);return true;});status.hidden=true;render();}).catch(err=>{status.textContent="No se pudo cargar el catálogo. Comprueba la conexión e inténtalo de nuevo.";status.className="status error";console.error(err)});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();