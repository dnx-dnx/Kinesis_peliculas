(()=> {
  if(document.getElementById('kynesisDataMeter'))return;
  const panel=document.createElement('aside');
  panel.id='kynesisDataMeter';
  panel.setAttribute('role','status');
  panel.setAttribute('aria-live','polite');
  panel.innerHTML='<span class="kdm-label">DATOS EN VIVO</span><strong class="kdm-rate">0 kbps</strong><small class="kdm-total">0.00 MB detectados</small>';
  const style=document.createElement('style');
  style.textContent='#kynesisDataMeter{position:fixed;top:76px;right:12px;z-index:99990;display:grid;gap:3px;min-width:112px;padding:9px 11px;border:1px solid #39bdf077;border-radius:11px;background:rgba(5,16,28,.9);color:#e9f7ff;box-shadow:0 5px 20px #0006;backdrop-filter:blur(12px);font:12px system-ui,sans-serif;pointer-events:none}#kynesisDataMeter .kdm-label{font-size:8px;letter-spacing:1.2px;color:#7dcfff;font-weight:700}#kynesisDataMeter .kdm-rate{font-size:15px;color:#fff;font-variant-numeric:tabular-nums}#kynesisDataMeter .kdm-total{font-size:9px;color:#9bb6c8}@media(max-width:600px){#kynesisDataMeter{top:66px;right:8px;min-width:96px;padding:7px 9px}}';
  document.head.appendChild(style);
  document.body.appendChild(panel);
  const rate=panel.querySelector('.kdm-rate'),total=panel.querySelector('.kdm-total');
  let bytes=0,lastBytes=0,lastTime=performance.now(),pending=0;
  const seen=new WeakSet();
  function count(entry){
    if(!entry||seen.has(entry))return;
    seen.add(entry);
    // Los navegadores no exponen siempre el tamaño de streams cross-origin.
    const size=Number(entry.transferSize)||0;
    if(size>0)bytes+=size;
  }
  function render(){
    const now=performance.now(),elapsed=Math.max(250,now-lastTime);
    const delta=Math.max(0,bytes-lastBytes);
    const kbps=(delta*8/elapsed);
    rate.textContent=kbps<1?(kbps.toFixed(2)+' kbps'):(kbps.toFixed(1)+' kbps');
    total.textContent=(bytes/1048576).toFixed(2)+' MB detectados';
    lastBytes=bytes;lastTime=now;
  }
  try{
    performance.getEntriesByType('resource').forEach(count);
    const observer=new PerformanceObserver(list=>{list.getEntries().forEach(count);});
    observer.observe({type:'resource',buffered:true});
  }catch(error){panel.title='El navegador no permite medir todos los recursos.';}
  render();
  setInterval(render,1000);
  panel.title='Mide recursos cuyo tamaño expone el navegador. Algunas emisoras externas no publican sus bytes por restricciones del navegador.';
})();