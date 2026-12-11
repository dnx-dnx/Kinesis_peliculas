(function(){
  if(document.getElementById("kynesis-data-meter"))return;
  const box=document.createElement("aside");
  box.id="kynesis-data-meter";
  box.className="kynesis-data-meter";
  box.setAttribute("role","status");
  box.setAttribute("aria-live","off");
  box.innerHTML='<span class="kynesis-meter-arrow" aria-hidden="true">↓</span><span class="kynesis-meter-value">0.0</span><span class="kynesis-meter-unit">kbps</span>';
  document.body.appendChild(box);
  let pendingBytes=0;
  let lastTick=performance.now();
  function addEntry(entry){
    // transferSize cuenta bytes transferidos por red; 0 normalmente indica caché o falta de Timing-Allow-Origin.
    const bytes=Number(entry.transferSize)||0;
    if(bytes>0)pendingBytes+=bytes;
  }
  try{
    const nav=performance.getEntriesByType("navigation")[0];
    if(nav&&nav.transferSize>0)pendingBytes+=nav.transferSize;
    const observer=new PerformanceObserver(list=>list.getEntries().forEach(addEntry));
    observer.observe({type:"resource",buffered:true});
  }catch(e){}
  const value=box.querySelector(".kynesis-meter-value");
  function tick(){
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