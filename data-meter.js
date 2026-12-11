(function(){
  if(document.getElementById("kynesis-data-meter"))return;
  const box=document.createElement("aside");
  box.id="kynesis-data-meter";box.className="kynesis-data-meter";
  box.setAttribute("role","status");box.setAttribute("aria-live","off");
  box.innerHTML='<span class="kynesis-meter-arrow" aria-hidden="true">↓</span><span class="kynesis-meter-value">0.0</span><span class="kynesis-meter-unit">kbps</span>';
  document.body.appendChild(box);
  const value=box.querySelector(".kynesis-meter-value");
  let pendingBytes=0,lastTick=performance.now(),externalFrame=false;
  const observedWindows=new WeakSet();
  function addBytes(bytes){const n=Number(bytes)||0;if(n>0)pendingBytes+=n;}
  window.KynesisMeter={addBytes};
  function observeWindow(win){
    try{
      if(observedWindows.has(win))return;
      observedWindows.add(win);
      const add=list=>list.getEntries().forEach(entry=>addBytes(entry.transferSize||entry.encodedBodySize||0));
      add(win.performance.getEntriesByType("resource"));
      const observer=new win.PerformanceObserver(list=>add(list));
      observer.observe({type:"resource",buffered:true});
    }catch(e){}
  }
  observeWindow(window);
  function inspectFrames(){
    externalFrame=false;
    document.querySelectorAll("iframe").forEach(frame=>{
      const raw=frame.getAttribute("src")||"";
      if(!raw||raw==="about:blank")return;
      try{const u=new URL(raw,location.href);if(u.origin!==location.origin)externalFrame=true;else if(frame.contentWindow)observeWindow(frame.contentWindow);}
      catch(e){externalFrame=true;}
    });
    if(externalFrame){
      value.textContent="N/D";box.title="El proveedor externo no permite medir los bytes del video desde KYNESIS.";
      box.classList.remove("is-active");box.classList.add("is-unavailable");
    }else{
      box.title="Velocidad de datos medida por el reproductor o por los recursos accesibles.";
      box.classList.remove("is-unavailable");
    }
  }
  document.addEventListener("load",e=>{if(e.target&&e.target.tagName==="IFRAME")inspectFrames();},true);
  new MutationObserver(inspectFrames).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
  inspectFrames();
  setInterval(()=>{
    inspectFrames();if(externalFrame)return;
    const now=performance.now(),elapsed=Math.max(250,now-lastTick);
    const kbps=(pendingBytes*8/1000)/(elapsed/1000);
    value.textContent=kbps.toFixed(1);box.classList.toggle("is-active",kbps>=1);
    pendingBytes=0;lastTick=now;
  },1000);
})();