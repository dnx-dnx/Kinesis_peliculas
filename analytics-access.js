(()=>{
 "use strict";
 if(document.getElementById("kynesisAnalyticsAccess"))return;
 const style=document.createElement("style");
 style.textContent=`
 #kynesisAnalyticsAccess{position:fixed;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));z-index:2147483001;border:1px solid #4d8ca8;border-radius:999px;padding:10px 15px;background:linear-gradient(110deg,#11283c,#172044);color:#dffaff;font:700 11px system-ui;letter-spacing:1px;box-shadow:0 5px 22px #0008;cursor:pointer}
 #kynesisAnalyticsGate{position:fixed;inset:0;z-index:2147483002;display:none;place-items:center;padding:20px;background:#030812df;backdrop-filter:blur(12px)}
 #kynesisAnalyticsGate.open{display:grid}
 #kynesisAnalyticsGate .gate-card{width:min(100%,380px);padding:26px;border:1px solid #31516b;border-radius:18px;background:#101b2c;color:#edf7ff;font:14px system-ui;box-shadow:0 20px 70px #0009}
 #kynesisAnalyticsGate h2{margin:0 0 7px;font-size:22px}
 #kynesisAnalyticsGate p{color:#a8bad0;font-size:13px}
 #kynesisAnalyticsGate input{width:100%;padding:13px;border-radius:9px;border:1px solid #39536e;background:#081321;color:white;font-size:16px;margin:9px 0}
 #kynesisAnalyticsGate button{padding:12px 15px;border-radius:9px;border:1px solid #367c91;background:#12374a;color:white;font-weight:700;cursor:pointer}
 #kynesisAnalyticsGate .gate-actions{display:flex;gap:9px}
 #kynesisAnalyticsGate .gate-error{min-height:20px;color:#ffaaa7}
 @media(max-width:600px){#kynesisAnalyticsAccess{top:max(8px,env(safe-area-inset-top));right:8px;padding:8px 11px;font-size:10px}}
 `;
 document.head.append(style);
 const button=document.createElement("button");button.id="kynesisAnalyticsAccess";button.type="button";button.textContent="ANALYTICS";
 const gate=document.createElement("div");gate.id="kynesisAnalyticsGate";gate.innerHTML='<div class="gate-card" role="dialog" aria-modal="true" aria-labelledby="kynesisGateTitle"><h2 id="kynesisGateTitle">KYNESIS ANALYTICS</h2><p>Introduce la clave de acceso para abrir el panel privado.</p><form id="kynesisGateForm"><input id="kynesisGatePassword" type="password" autocomplete="current-password" placeholder="Clave de acceso" required><div class="gate-actions"><button type="submit">Ingresar</button><button type="button" id="kynesisGateCancel" style="background:#1b2534;border-color:#39475b">Cancelar</button></div><div class="gate-error" id="kynesisGateError" role="alert"></div></form></div>';
 document.body.append(button,gate);
 const close=()=>{gate.classList.remove("open");$("kynesisGatePassword").value="";$("kynesisGateError").textContent=""};
 const $=id=>document.getElementById(id);
 button.addEventListener("click",()=>{gate.classList.add("open");$("kynesisGatePassword").focus()});
 $("kynesisGateCancel").addEventListener("click",close);
 gate.addEventListener("click",e=>{if(e.target===gate)close()});
 $("kynesisGateForm").addEventListener("submit",async e=>{
  e.preventDefault();const submit=e.currentTarget.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent="Verificando…";$("kynesisGateError").textContent="";
  try{
   const response=await fetch("https://qwjkwynnmsdpaqokrzal.supabase.co/functions/v1/kinesis-visitor-counter",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"login",password:$("kynesisGatePassword").value}),cache:"no-store"});
   const data=await response.json();if(!response.ok||!data.token)throw new Error(data.error||"No se pudo validar la clave.");
   sessionStorage.setItem("kynesis_analytics_token",data.token);location.href="./analytics.html";
  }catch(err){$("kynesisGateError").textContent=err.message}
  finally{submit.disabled=false;submit.textContent="Ingresar"}
 });
})();