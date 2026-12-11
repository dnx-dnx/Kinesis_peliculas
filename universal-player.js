/* KYNESIS Universal Player
   Motor automático: Video.js (archivos), hls.js (HLS/M3U8),
   Shaka Player (DASH), dash.js (respaldo DASH), iframe (embed/preview).
*/
(function(){
  const root=document.getElementById("kynesis-player");
  if(!root)return;
  const status=root.querySelector("[data-player-status]");
  const engineLabel=root.querySelector("[data-player-engine]");
  const video=root.querySelector("video");
  const frame=root.querySelector("iframe");
  const playlistBox=root.querySelector("[data-playlist-box]");
  const playlistSelect=root.querySelector("[data-playlist-select]");
  const errorBox=root.querySelector("[data-player-error]");
  let activeEngine=null, activeInstance=null, activeUrl="", measuredBytes=0;
  const scripts={};

  function setStatus(text,engine){
    if(status)status.textContent=text;
    if(engineLabel)engineLabel.textContent=engine||"Detectando";
  }
  function showError(text){
    if(errorBox){errorBox.hidden=false;errorBox.textContent=text;}
    setStatus("No se pudo iniciar","Error");
  }
  function clearError(){if(errorBox){errorBox.hidden=true;errorBox.textContent="";}}
  function emitBytes(bytes){
    const n=Number(bytes)||0;
    if(n>0&&window.KynesisMeter&&typeof window.KynesisMeter.addBytes==="function")window.KynesisMeter.addBytes(n);
  }
  function destroy(){
    try{
      if(activeEngine==="videojs"&&window.videojs&&activeInstance){activeInstance.dispose();}
      else if(activeEngine==="hls"&&activeInstance){activeInstance.destroy();}
      else if(activeEngine==="shaka"&&activeInstance){activeInstance.destroy();}
      else if(activeEngine==="dash"&&activeInstance){activeInstance.reset();}
    }catch(e){}
    activeInstance=null;activeEngine=null;
    video.hidden=true;frame.hidden=true;
    try{video.pause();video.removeAttribute("src");video.load();}catch(e){}
    frame.src="about:blank";
    if(playlistBox)playlistBox.hidden=true;
  }
  function loadScript(key,url){
    if(window[key])return Promise.resolve(window[key]);
    if(scripts[url])return scripts[url];
    scripts[url]=new Promise((resolve,reject)=>{
      const s=document.createElement("script");s.src=url;s.async=true;
      s.onload=()=>resolve(window[key]);
      s.onerror=()=>{delete scripts[url];reject(new Error("No se pudo cargar "+key));};
      document.head.appendChild(s);
    });
    return scripts[url];
  }
  function loadStyle(url){
    if(document.querySelector('link[data-kynesis-style="'+url+'"]'))return;
    const l=document.createElement("link");l.rel="stylesheet";l.href=url;l.dataset.kynesisStyle=url;document.head.appendChild(l);
  }
  function validHttp(url){try{const u=new URL(url,location.href);return ["http:","https:"].includes(u.protocol)?u.href:"";}catch(e){return "";}}
  function classify(url){
    const u=url.toLowerCase().split("?")[0].split("#")[0];
    if(/\.m3u(?:$|\?)/i.test(u))return "m3u";
    if(/\.m3u8$/i.test(u))return "hls";
    if(/\.mpd$/i.test(u))return "dash";
    if(/\.(mp4|m4v|webm|ogv|ogg|mov|mp3|m4a|aac|wav)$/i.test(u))return "file";
    if(/drive\.google\.com\/(file\/d\/|open\?|uc\?)/i.test(url))return "embed";
    if(/mega\.nz\/(embed|file)\//i.test(url))return "embed";
    if(/youtube\.com\/(embed\/|watch\?)|youtu\.be\//i.test(url))return "embed";
    return "embed";
  }
  function normalizeEmbed(url){
    let u=url;
    let m=u.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
    if(m)return "https://drive.google.com/file/d/"+m[1]+"/preview";
    m=u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([^&#]+)/i);
    if(m)return "https://drive.google.com/file/d/"+m[1]+"/preview";
    m=u.match(/mega\.nz\/(?:file|embed)\/([^#?]+)(?:#([^?]+))?/i);
    if(m)return "https://mega.nz/embed/"+m[1]+(m[2]?"#"+m[2]:"");
    m=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]+)/i);
    if(m)return "https://www.youtube.com/embed/"+m[1];
    return u;
  }
  async function playFile(url){
    clearError();video.hidden=false;frame.hidden=true;
    video.classList.add("video-js");
    const ext=url.toLowerCase().split("?")[0].split("#")[0];
    if(/\.(mp3|m4a|aac|wav|ogg)$/.test(ext))video.setAttribute("data-setup",'{"fluid":true}');
    setStatus("Preparando archivo","Video.js");
    await loadScript("videojs","https://vjs.zencdn.net/8.24.1/video.min.js");
    loadStyle("https://vjs.zencdn.net/8.24.1/video-js.css");
    activeEngine="videojs";
    activeInstance=window.videojs(video,{controls:true,responsive:true,fluid:true,preload:"metadata",sources:[{src:url,type:guessMime(url)}]});
    activeInstance.ready(()=>setStatus("Reproductor listo","Video.js"));
    activeInstance.on("error",()=>showError("Video.js no pudo reproducir este archivo. Comprueba el enlace, el formato y los permisos CORS."));
  }
  function guessMime(url){
    const p=url.toLowerCase().split("?")[0];
    if(p.endsWith(".webm"))return "video/webm";
    if(p.endsWith(".ogv"))return "video/ogg";
    if(p.endsWith(".mp3"))return "audio/mpeg";
    if(p.endsWith(".m3u8"))return "application/x-mpegURL";
    if(p.endsWith(".mpd"))return "application/dash+xml";
    return "video/mp4";
  }
  async function playHls(url){
    clearError();video.hidden=false;frame.hidden=true;
    setStatus("Cargando manifiesto HLS","hls.js");
    await loadScript("Hls","https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.min.js");
    if(window.Hls&&Hls.isSupported()){
      activeEngine="hls";
      activeInstance=new Hls({enableWorker:true,lowLatencyMode:false});
      activeInstance.on(Hls.Events.FRAG_LOADED,(event,data)=>{
        const stats=data&&data.stats;
        if(stats)emitBytes(stats.loaded||stats.total||0);
      });
      activeInstance.on(Hls.Events.MANIFEST_PARSED,()=>setStatus("HLS listo","hls.js"));
      activeInstance.on(Hls.Events.ERROR,(event,data)=>{
        if(data&&data.fatal)showError("HLS no pudo reproducir el flujo. Puede faltar acceso CORS o el servidor puede bloquear la transmisión.");
      });
      activeInstance.loadSource(url);activeInstance.attachMedia(video);
    }else if(video.canPlayType("application/vnd.apple.mpegurl")){
      activeEngine="native-hls";video.src=url;video.load();setStatus("HLS nativo del navegador","HTML5");
    }else throw new Error("Este navegador no admite HLS.");
  }
  async function playDash(url){
    clearError();video.hidden=false;frame.hidden=true;
    setStatus("Intentando DASH con Shaka","Shaka Player");
    try{
      await loadScript("shaka","https://cdnjs.cloudflare.com/ajax/libs/shaka-player/5.3.6/shaka-player.compiled.js");
      shaka.polyfill.installAll();
      if(shaka.Player.isBrowserSupported()){
        activeEngine="shaka";
        activeInstance=new shaka.Player();
        await activeInstance.attach(video);
        // Se registrará el filtro de bytes después de adjuntar el elemento.
      }
    }catch(e){}
    if(activeEngine==="shaka"){
      try{
        activeInstance.getNetworkingEngine().registerResponseFilter((type,response)=>{
          if(response&&response.data)emitBytes(response.data.byteLength||0);
        });
        await activeInstance.load(url);setStatus("DASH listo","Shaka Player");return;
      }catch(e){try{await activeInstance.destroy();}catch(x){}activeInstance=null;activeEngine=null;}
    }
    setStatus("Usando respaldo DASH","dash.js");
    await loadScript("dashjs","https://cdn.dashjs.org/v5.3.0/modern/umd/dash.all.min.js");
    activeEngine="dash";
    activeInstance=dashjs.MediaPlayer().create();
    activeInstance.on(dashjs.MediaPlayer.events.FRAGMENT_LOADING_COMPLETED,e=>{
      const bytes=e&&e.request&&e.request.bytesLoaded;
      if(bytes)emitBytes(bytes);
    });
    activeInstance.initialize(video,url,false);
    setStatus("DASH listo","dash.js");
  }
  function playEmbed(url){
    clearError();frame.hidden=false;video.hidden=true;
    activeEngine="iframe";frame.src=normalizeEmbed(url);
    setStatus("Reproductor externo","Embed / Preview");
  }
  function parseM3u(text,baseUrl){
    const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/);
    const entries=[];let title="";
    for(const raw of lines){
      const line=raw.trim();if(!line)continue;
      if(line.startsWith("#EXTINF")){
        title=line.split(",").slice(1).join(",").trim()||"Canal / video";
      }else if(!line.startsWith("#")){
        try{entries.push({title:title||line,url:new URL(line,baseUrl).href});}catch(e){}
        title="";
      }
    }
    return entries;
  }
  async function playM3u(url){
    clearError();setStatus("Leyendo lista M3U","Lista M3U");
    let response;
    try{response=await fetch(url,{mode:"cors"});if(!response.ok)throw new Error("HTTP "+response.status);}
    catch(e){throw new Error("No se pudo leer la lista M3U. El servidor debe permitir CORS. Si el enlace es M3U8, usa la URL del manifiesto HLS directamente.");}
    const text=await response.text();
    if(/#EXT-X-(?:VERSION|TARGETDURATION|STREAM-INF|MEDIA-SEQUENCE|ENDLIST)/i.test(text)){
      return playHls(url);
    }
    const entries=parseM3u(text,url);
    if(!entries.length)throw new Error("La lista no contiene enlaces reproducibles EXTINF.");
    playlistSelect.innerHTML="";
    entries.forEach((item,index)=>{
      const option=document.createElement("option");option.value=item.url;option.textContent=item.title;playlistSelect.appendChild(option);
    });
    playlistBox.hidden=false;
    playlistSelect.onchange=()=>route(playlistSelect.value).then(()=>{playlistBox.hidden=false;}).catch(e=>showError(e.message));
    setStatus(entries.length+" elementos encontrados","Lista M3U");
    await route(entries[0].url);
    playlistBox.hidden=false;
  }
  async function route(rawUrl){
    const url=validHttp(rawUrl);if(!url)throw new Error("El enlace no es una URL HTTP o HTTPS válida.");
    destroy();activeUrl=url;
    const type=classify(url);
    if(type==="m3u")return playM3u(url);
    if(type==="hls")return playHls(url);
    if(type==="dash")return playDash(url);
    if(type==="file")return playFile(url);
    return playEmbed(url);
  }
  window.KynesisUniversalPlayer={
    load:async url=>{try{await route(url);}catch(e){showError(e.message||"Error de reproducción.");}},
    get engine(){return activeEngine;},
    get source(){return activeUrl;}
  };
  window.addEventListener("pagehide",destroy);
})();