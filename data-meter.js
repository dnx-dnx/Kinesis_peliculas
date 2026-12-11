(function(){
  if(document.getElementById("kynesis-data-meter"))return;
  const box=document.createElement("aside");
  box.id="kynesis-data-meter";
  box.className="kynesis-data-meter";
  box.setAttribute("role","status");
  box.setAttribute("aria-live","off");
  box.innerHTML='<span class="kynesis-meter-arrow" aria-hidden="true">↓</span><span class="kynesis-meter-value">0.0</span><span class="kynesis-meter-unit">kbps</span>';
  document.body.appendChild(box);

  const value=box.querySelector(".kynesis-meter-value");
  let pendingBytes=0;
  let lastTick=performance.now();
  let externalFrame=false;
  const observedWindows=new WeakSet();

  function addEntries(perf){
    try{
      perf.getEntriesByType("resource").forEach(entry=>{
        const bytes=Number(entry.transferSize)||0;
        if(bytes>0)pendingBytes+=bytes;
      });
    }catch(e){}
  }

  function observeWindow(win){
    try{
      if(observedWindows.has(win))return;
      observedWindows.add(win);
      addEntries(win.performance);
      const observer=new win.PerformanceObserver(list=>{
        list.getEntries().forEach(entry=>{
          const bytes=Number(entry.transferSize)||0;
          if(bytes>0)pendingBytes+=bytes;
        });
      });
      observer.observe({type:"resource",buffered:true});
    }catch(e){}
  }

  observeWindow(window);

  function inspectFrames(){
    externalFrame=false;
    document.querySelectorAll("iframe").forEach(frame=>{
      const raw=frame.getAttribute("src")||"";
      if(!raw||raw==="about:blank")return;
      try{
        const frameUrl=new URL(raw,location.href);
        if(frameUrl.origin!==location.origin){
          externalFrame=true;
          return;
        }
        if(frame.contentWindow)observeWindow(frame.contentWindow);
      }catch(e){externalFrame=true;}
    });
    if(externalFrame){
      value.textContent="N/D";
      box.title="El reproductor externo no permite a KYNESIS leer su consumo de red. La cifra exacta no está disponible desde esta página.";
      box.classList.remove("is-active");
      box.classList.add("is-unavailable");
    }else{
      box.title="Consumo de datos medible por KYNESIS en esta página.";
      box.classList.remove("is-unavailable");
    }
  }

  document.addEventListener("load",event=>{
    if(event.target&&event.target.tagName==="IFRAME")inspectFrames();
  },true);
  const frameObserver=new MutationObserver(inspectFrames);
  frameObserver.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
  inspectFrames();

  function tick(){
    inspectFrames();
    if(externalFrame)return;
    const now=performance.now();
    const elapsed=Math.max(250,now-lastTick);
    const kbps=(pendingBytes*8/1000)/(elapsed/1000);
    value.textContent=kbps.toFixed(1);
    box.classList.toggle("is-active",kbps>=1);
    pendingBytes=0;
    lastTick=now;
  }
  setInterval(tick,1000);
})();