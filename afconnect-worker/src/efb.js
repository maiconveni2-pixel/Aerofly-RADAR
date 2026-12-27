// EFB (tablet do piloto). Feito para o projeto Aerofly Connect (MIT, (c) Cayden).
const PAGINA = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=720"><title>AeroFly EFB</title><style>
body{margin:0;background:#030a16;color:#eaf2ff;font:15px system-ui,sans-serif;display:flex;min-height:100vh}
nav{width:104px;margin:8px;border:1px solid #1b2c49;border-radius:12px;display:flex;flex-direction:column;gap:6px;padding:6px}
button,a.b{font:inherit;color:inherit;background:#0b1628;border:1px solid #24406a;border-radius:10px;padding:9px;text-decoration:none;display:inline-block}
nav button{border-color:transparent;background:none;font-size:13px;padding:14px 2px}nav b{display:block;font-size:22px}nav .on{background:#0e3a75;border-color:#2f7bd9}
main{flex:1;padding:8px;min-width:0}header{font-size:22px;margin-bottom:8px}header small{color:#4da3ff}
section{display:none}section.on{display:block}.c{background:#0a1424;border:1px solid #1b2c49;border-radius:12px;padding:12px;margin-bottom:8px;overflow-wrap:anywhere}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}h4{margin:0 0 8px;font-size:12px;color:#9fb3d1}.n{font-size:26px;color:#4da3ff}small{color:#8ea0bd}
.rota{display:flex;justify-content:space-between;align-items:center;text-align:center}.rota b{font-size:26px;display:block}
.fix{display:flex;justify-content:space-between;padding:6px 0 6px 12px;border-left:3px solid #2f7bd9}
input,textarea{font:inherit;width:100%;box-sizing:border-box;background:#08111f;color:inherit;border:1px solid #24406a;border-radius:10px;padding:10px;margin:4px 0}
#img{width:100%}

/* menu lateral parado; só o conteúdo rola */
html,body{height:100%;overflow:hidden}body{min-height:0}
nav{flex:none;height:calc(100% - 16px);box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;gap:4px}
nav button{flex:none;padding:8px 2px}
main{height:100%;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain}
</style><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"><script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script></head><body><nav></nav><main><header>AEROFLY <small>EFB</small></header>
<section id="inicio"><div class="c rota"><div><b id="de">----</b><small>Partida</small></div><div>✈ - - - - <span id="fl"></span> - - - -</div><div><b id="para">----</b><small>Chegada</small></div></div>
<div class="g"><div class="c"><h4>CONDIÇÕES NO DESTINO</h4><div class="n" id="temp">-</div><small id="vento">Informe o destino</small></div>
<div class="c"><h4>COMBUSTÍVEL (SIMBRIEF)</h4><div class="n" id="fuel">-</div><small>Total de rampa</small></div>
<div class="c"><h4>CINTOS</h4><div class="n" id="luz">OFF</div><button id="cinto">Ligar / desligar</button></div></div>
<div class="g" style="grid-template-columns:1fr 1fr"><div class="c"><h4>PLANO DE VOO</h4><div id="fixos"><small>Importe em Plano.</small></div><b id="total"></b></div><div><div class="c"><h4>MAPA</h4><div id="mapa" style="height:240px;border-radius:10px"></div></div><div class="c"><h4>AERONAVE</h4><div id="aviao"><small>Preencha a matrícula no app.</small></div></div></div></div>
<div class="g"><div class="c"><h4>STATUS DO VOO</h4><div id="status">Sem plano</div><small id="prox"></small></div>
<div class="c"><h4>CARTA ATUAL</h4><img id="mini" alt=""><button data-a="cartas">Abrir cartas</button></div>
<div class="c"><h4>DOCUMENTOS</h4><button data-a="cartas">Cartas</button> <button data-a="notas">Anotações</button> <a class="b" href="https://aisweb.decea.mil.br" target="_blank">AISWEB</a></div></div>
<div class="g"><div class="c" style="grid-column:span 2"><h4>PESO E BALANÇO (digite em kg)</h4><input id="p1" type="number" placeholder="Peso vazio"><input id="p2" type="number" placeholder="Carga e passageiros"><input id="p3" type="number" placeholder="Combustível"><input id="p4" type="number" placeholder="Máximo de decolagem"><div class="n" id="peso">-</div></div>
<div class="c"><h4>CHECKLIST</h4><div id="check"></div></div></div>
<div class="c"><h4>ACESSO RÁPIDO</h4><div class="g"><button id="calc">Calculadora</button><button id="conv">Conversor</button><button id="crono">Cronômetro</button>
<button data-a="notas">Anotações</button><button id="clima">Clima</button><a class="b" href="https://aisweb.decea.mil.br/?i=notam" target="_blank">NOTAMs</a></div><div class="n" id="res"></div></div></section>
<section id="plano"><div class="c"><h4>SIMBRIEF</h4><input id="user" placeholder="Usuário ou Pilot ID"><button id="importar">Importar</button><div id="ofp"></div></div></section>
<section id="cartas"><div class="c"><h4>CARTAS</h4><input id="icao" maxlength="4" placeholder="Aeroporto (ICAO)"><button id="buscar">Buscar</button> <button id="add">Adicionar imagem</button><input id="arq" type="file" accept="image/*" hidden><div id="lista"></div><img id="img" alt=""></div></section>
<section id="notas"><div class="c"><h4>ANOTAÇÕES</h4><textarea id="txt" rows="12"></textarea></div></section>
<section id="fichas"><div class="c"><h4>FICHAS DOS PILOTOS ONLINE</h4><small id="quantos">Carregando...</small></div><div id="pilotos"></div></section></main>
<script>
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search);
const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e};
const abas=[['inicio','⌂','Início'],['plano','☰','Plano'],['cartas','▤','Cartas'],['notas','✎','Notas'],['fichas','☷','Fichas']];
function ir(id){for(const s of document.querySelectorAll('section'))s.classList.toggle('on',s.id===id);
 for(const b of document.querySelectorAll('nav button'))b.classList.toggle('on',b.dataset.a===id)}
for(const [id,i,n] of abas){const b=el('button',n);b.dataset.a=id;b.prepend(el('b',i));document.querySelector('nav').append(b)}
for(const b of document.querySelectorAll('[data-a]'))b.onclick=()=>ir(b.dataset.a);ir('inicio');
const perguntar=titulo=>new Promise(ok=>{const f=el('div',''),c=el('div',titulo),i=el('input',''),s=el('button','OK'),n=el('button','Cancelar');
 f.style.cssText='position:fixed;inset:0;background:#000a;z-index:2000;padding:60px 20px';c.className='c';c.append(i,s,n);f.append(c);document.body.append(f);i.focus();
 const fim=v=>{f.remove();ok(v)};s.onclick=()=>fim(i.value);n.onclick=()=>fim(null);i.onkeydown=e=>{if(e.key==='Enter')fim(i.value)}});
let plano=null,mapa,linha,trafego;const ler=k=>{try{return localStorage[k]||''}catch(e){return''}},gravar=(k,v)=>{try{localStorage[k]=v}catch(e){}};
async function clima(k){if(k.length!==4)return;try{const m=await(await fetch('/efb/metar?icao='+k)).json();
 $('temp').textContent=m.temp+' °C';$('vento').textContent='Vento '+m.wdir+'° / '+m.wspd+' kt'}catch(e){$('vento').textContent='Sem METAR para '+k}}
function rota(de,para,alt){$('de').textContent=de||'----';$('para').textContent=para||'----';$('fl').textContent=alt>999?'FL'+String(Math.round(alt/100)).padStart(3,'0'):'';clima(para||'')}
const nm=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return 6880*Math.asin(Math.sqrt(x))};
function desenhar(f){if(!mapa){setTimeout(()=>mapa&&desenhar(f),500);return}linha.clearLayers();
 const p=f.map(x=>[x.lat,x.lon]);L.polyline(p,{color:'#22d3c5',weight:3}).addTo(linha);
 const enquadrar=()=>{const c=mapa.getContainer();if(!c.clientWidth||!c.clientHeight){setTimeout(enquadrar,500);return}mapa.invalidateSize();mapa.fitBounds(p,{padding:[20,20],maxZoom:11})};enquadrar()}
function mostrar(p){plano=p;const f=p.fixos,v=n=>(p.resumo.find(r=>r[0]===n)||[])[1];let t=0;$('fixos').textContent='';
 f.forEach((x,i)=>{const d=i?nm(f[i-1],x):0;t+=d;const l=el('div','');l.className='fix';l.append(el('b',x.n),el('small',i?d.toFixed(0)+' NM':''));$('fixos').append(l)});
 desenhar(f);$('status').textContent='Plano carregado';$('prox').textContent=f[1]?'Primeiro ponto: '+f[1].n:'';
 $('total').textContent='Distância total: '+t.toFixed(0)+' NM';$('fuel').textContent=v('Combustível')||'-';
 $('ofp').textContent='';for(const [n,x] of p.resumo)$('ofp').append(el('small',n),el('div',x||'-'));
 rota(f[0].n,f[f.length-1].n,+v('Nível (ft)')||0)}
$('importar').onclick=async()=>{const u=$('user').value.trim();if(!u)return;$('ofp').textContent='Buscando...';
 try{const r=await fetch('/efb/simbrief?u='+encodeURIComponent(u));if(!r.ok)throw 0;const p=await r.json();gravar('sb',u);gravar('ofp',JSON.stringify(p));mostrar(p)}catch(e){$('ofp').textContent='Não encontrei o plano.'}};
let cinto=false;$('cinto').onclick=()=>{cinto=!cinto;$('luz').textContent=cinto?'ON':'OFF';
 try{const a=new AudioContext(),o=a.createOscillator();o.frequency.value=660;o.connect(a.destination);o.start();o.stop(a.currentTime+.5)}catch(e){}};
let ini=0,rel;$('crono').onclick=()=>{if(rel){clearInterval(rel);rel=0;return}ini=Date.now();rel=setInterval(()=>{const s=Math.floor((Date.now()-ini)/1000);$('res').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},500)};
$('calc').onclick=async()=>{const c=await perguntar('Conta, ex.: 450/7');if(!c)return;const m=c.replace(/,/g,'.').match(/^ *([0-9.]+) *([-+*/x]) *([0-9.]+) *$/);
 if(!m){$('res').textContent='Use número, sinal e número';return}const a=+m[1],b=+m[3];$('res').textContent=+({'+':a+b,'-':a-b,'*':a*b,x:a*b,'/':a/b}[m[2]]).toFixed(2)};
$('conv').onclick=async()=>{const n=parseFloat(await perguntar('Valor para converter'));if(isNaN(n))return;
 $('res').textContent=(n*0.3048).toFixed(0)+' m (de pés) | '+(n*1.852).toFixed(0)+' km/h (de kt) | '+(n*0.4536).toFixed(0)+' kg (de lb)'};
$('clima').onclick=async()=>{const k=(await perguntar('Aeroporto (ICAO)')||'').toUpperCase();if(k)clima(k)};
$('txt').value=ler('notas');$('txt').oninput=()=>gravar('notas',$('txt').value);
const bd=new Promise((ok,no)=>{const r=indexedDB.open('efb',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>ok(r.result);r.onerror=no});
const op=async(m,f)=>{const d=await bd;return new Promise((ok,no)=>{const r=f(d.transaction('c',m).objectStore('c'));r.onsuccess=()=>ok(r.result);r.onerror=no})};
const cod=()=>$('icao').value.trim().toUpperCase();
async function buscar(){const k=cod(),l=$('lista');l.textContent='';$('img').removeAttribute('src');if(k.length!==4)return;
 for(const n of await op('readonly',s=>s.getAllKeys()))if(n.startsWith(k+' ')){const b=el('button',n.slice(5));b.onclick=async()=>{$('img').src=URL.createObjectURL(await op('readonly',s=>s.get(n)))};l.append(b)}
 try{for(const c of await(await fetch('/efb/cartas?icao='+k)).json()){const a=el('a',c.nome);a.className='b';a.href=c.link;a.target='_blank';l.append(a)}}catch(e){}
 const a=el('a','Cartas oficiais (AISWEB)');a.className='b';a.target='_blank';a.href='https://aisweb.decea.mil.br/?i=aerodromos&codigo='+k;l.append(a)}
$('buscar').onclick=buscar;$('add').onclick=()=>{if(cod().length===4)$('arq').click()};
$('arq').onchange=async()=>{const f=$('arq').files[0];if(f){const n=await perguntar('Nome da carta, ex.: ILS')||'Carta';await op('readwrite',s=>s.put(f,cod()+' '+n));buscar()}};
const fases=['Before Start','After Start','Before Taxi','Before Takeoff','After Takeoff'];let feitos={};try{feitos=JSON.parse(ler('check')||'{}')}catch(e){}
for(const f of fases){const b=el('button',''),pinta=()=>b.textContent=(feitos[f]?'✅ ':'○ ')+f;pinta();b.style.cssText='display:block;width:100%;margin:3px 0;text-align:left';
 b.onclick=()=>{feitos[f]=!feitos[f];pinta();gravar('check',JSON.stringify(feitos))};$('check').append(b)}
function pesar(){const v=['p1','p2','p3','p4'].map(i=>+$(i).value||0);['p1','p2','p3','p4'].forEach(i=>gravar(i,$(i).value));
 const t=v[0]+v[1]+v[2];$('peso').textContent=t?t.toLocaleString('pt-BR')+' kg'+(v[3]?(t>v[3]?' ⚠ acima do máximo':' ✓ dentro do máximo'):''):'-'}
for(const i of ['p1','p2','p3','p4']){$(i).value=ler(i);$(i).oninput=pesar}pesar();
op('readonly',s=>s.getAllKeys()).then(async k=>{if(k.length)$('mini').src=URL.createObjectURL(await op('readonly',s=>s.get(k[k.length-1])))}).catch(()=>{});
if(window.Tablet){for(const [n,i,t] of [[-2,'←','Voltar'],[1,'◉','Rádio ATC'],[2,'✈','Voo'],[4,'☑','Lista'],[-1,'✕','Fechar']]){
 const b=el('button',t);b.prepend(el('b',i));b.onclick=()=>window.Tablet.ir(n);document.querySelector('nav').append(b)}}
if(window.L){mapa=L.map('mapa',{zoomControl:false,attributionControl:true}).setView([-15,-50],3);
 L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'© Esri'}).addTo(mapa);
 linha=L.layerGroup().addTo(mapa);trafego=L.layerGroup().addTo(mapa);
 // o seu avião (pelo indicativo) desenha o caminho; os outros aparecem como pontos
 const eu=(q.get('callsign')||'').trim().toUpperCase(),rastro=L.polyline([],{color:'#ffb454',weight:4}).addTo(mapa);
 let meu=null,centrado=false;
 const ver=async()=>{if(!document.hidden)try{const r=await fetch('/api/traffic?lat=0&lon=0&radius_miles=25000',{headers:{'X-API-Key':'efb-mapa'}});
  trafego.clearLayers();for(const a of (await r.json()).aircraft||[]){if(a.positions||!isFinite(a.latitude))continue;
   const p=[+a.latitude,+a.longitude],nome=String(a.callsign||'').toUpperCase();
   if(eu&&nome===eu){const icone=L.divIcon({className:'',iconSize:[30,30],html:'<svg viewBox="0 0 24 24" width="30" height="30" style="transform:rotate('+(+a.heading_true||0)+'deg)"><path fill="#fff" stroke="#000" d="M12 1l1.6 3v5l9 5.5v2.2l-9-2.8v5l2.6 2v1.8L12 21.6l-4.2 1.1v-1.8l2.6-2v-5l-9 2.8v-2.2l9-5.5V4z"/></svg>'});
    if(!meu)meu=L.marker(p,{icon:icone}).addTo(mapa);else meu.setLatLng(p).setIcon(icone);
    const u=rastro.getLatLngs().slice(-1)[0];if(!u||Math.abs(u.lat-p[0])+Math.abs(u.lng-p[1])>.002)rastro.addLatLng(p);
    if(!linha.getLayers().length){if(!centrado){mapa.setView(p,9);centrado=true}else mapa.panTo(p)}}
   else L.circleMarker(p,{radius:5,color:'#4da3ff'}).bindTooltip(String(a.nick||nome).replace(/[<>&]/g,'')).addTo(trafego)}}catch(e){}setTimeout(ver,4000)};ver()}
const reg=(q.get('livery')||'').trim().toUpperCase();
if(reg.length>3){const l=el('img','');l.style.cssText='height:56px;border-radius:10px;margin:4px 0;display:block';l.onerror=()=>{l.remove();c2.remove()};
 const c2=el('a','Logos provided by Logo.dev');c2.href='https://logo.dev';c2.target='_blank';c2.style.cssText='display:block;font-size:11px;color:#8ea0bd';
 l.src='/efb/logo?reg='+encodeURIComponent(reg)+'&cs='+encodeURIComponent(q.get('callsign')||'');$('aviao').before(l,c2)}
if(reg.length>3)fetch('https://api.planespotters.net/pub/photos/reg/'+encodeURIComponent(reg)).then(r=>r.json()).then(j=>{const f=j.photos&&j.photos[0],c=$('aviao');c.textContent='';
 if(!f){c.textContent='Sem foto para '+reg;return}const a=el('a',''),i=el('img','');a.href=f.link;a.target='_blank';i.src=f.thumbnail_large.src;i.style.cssText='width:100%;border-radius:10px';a.append(i);
 c.append(el('b',reg),a,el('small','© '+f.photographer+' / Planespotters.net'))}).catch(()=>{$('aviao').textContent='Não consegui buscar a foto.'});
const campo=e=>e.target.matches&&e.target.matches('input:not([type=file]),textarea');
if(window.Tablet&&window.Tablet.teclado){let t;document.addEventListener('focusin',e=>{if(campo(e)){clearTimeout(t);window.Tablet.teclado(true)}});
 document.addEventListener('focusout',e=>{if(campo(e))t=setTimeout(()=>window.Tablet.teclado(false),300)})}
// no tablet, radar e sites externos abrem no navegador (pesados demais para a janela flutuante)
if(window.Tablet){const fora=u=>{if(window.Tablet.navegador)window.Tablet.navegador(u);else alert('Atualize o app para abrir o radar.')};
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const u=new URL(a.getAttribute('href'),location.origin);
  if(u.origin!==location.origin||u.pathname.startsWith('/atc')){e.preventDefault();fora(u.href)}},true);}
// fichas: só leitura, sem funções de controlador
let fichasAntes='';
async function fichas(){if($('fichas').classList.contains('on')&&!document.hidden)try{
 const r=await fetch('/api/traffic?lat=0&lon=0&radius_miles=25000',{headers:{'X-API-Key':'efb-fichas'}});if(!r.ok)throw 0;
 const l=((await r.json()).aircraft||[]).filter(a=>!a.positions&&isFinite(a.latitude)).sort((a,b)=>String(a.callsign).localeCompare(String(b.callsign)));
 $('quantos').textContent=l.length?l.length+(l.length===1?' piloto no ar':' pilotos no ar'):'Nenhum piloto no ar agora.';
 const chave=JSON.stringify(l.map(a=>[a.callsign,Math.round(a.altitude_ft/100),Math.round(a.ground_speed/5),a.departure_airport,a.arrival_airport]));
 if(chave!==fichasAntes){fichasAntes=chave;const caixa=$('pilotos');caixa.textContent='';
  for(const a of l){const c=el('div','');c.className='c';c.style.cssText='display:flex;gap:10px;align-items:center';
   const cs=String(a.callsign||'').toUpperCase(),q2=el('div',cs.slice(0,3)),t=el('div','');
   q2.style.cssText='flex:none;width:52px;height:52px;border-radius:10px;background:#10233f;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;font-weight:700';
   const i=el('img','');i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fff';i.onerror=()=>i.remove();
   i.src='/efb/logo?cs='+encodeURIComponent(cs)+'&reg='+encodeURIComponent(a.airplane_livery||a.livery||'');q2.append(i);
   const n=el('b',cs+(a.nick&&a.nick!==cs?'  •  '+a.nick:''));
   t.append(n,el('div',(a.departure_airport||'----')+' → '+(a.arrival_airport||'----')),
    el('small',(a.airplane_model||'Aeronave')+'  •  '+Math.round(a.altitude_ft||0)+' ft  •  '+Math.round(a.ground_speed||0)+' kt'));
   c.append(q2,t);caixa.append(c)}}}
 catch(e){$('quantos').textContent='Sem conexão com o servidor.'}
 setTimeout(fichas,4000)}
fichas();
$('user').value=ler('sb');try{if(ler('ofp'))mostrar(JSON.parse(ler('ofp')))}catch(e){}
if(q.get('arr')||q.get('dep'))rota(q.get('dep'),q.get('arr'),+q.get('alt')||0);
</script></body></html>`;

const DOMINIOS = Object.fromEntries(("TAM:latamairlines.com LAN:latamairlines.com LA:latamairlines.com JJ:latamairlines.com " +
  "AZU:voeazul.com.br AD:voeazul.com.br GLO:voegol.com.br G3:voegol.com.br PTB:voepass.com.br AAL:aa.com DAL:delta.com " +
  "UAL:united.com AFR:airfrance.com KLM:klm.com DLH:lufthansa.com BAW:britishairways.com TAP:flytap.com IBE:iberia.com " +
  "UAE:emirates.com QTR:qatarairways.com QFA:qantas.com ARG:aerolineas.com.ar AVA:avianca.com CMP:copaair.com " +
  "SWA:southwest.com JBU:jetblue.com ACA:aircanada.com SWR:swiss.com THY:turkishairlines.com RYR:ryanair.com " +
  "EZY:easyjet.com AMX:aeromexico.com SKU:skyairline.com").split(" ").map((x) => x.split(":")));

const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { "content-type": "application/json" } });

async function simbrief(u) {
  const campo = /^\d+$/.test(u) ? "userid" : "username";
  const r = await fetch(`https://www.simbrief.com/api/xml.fetcher.php?${campo}=${encodeURIComponent(u)}&json=v2`);
  if (!r.ok) return json({ erro: true }, 502);
  const d = await r.json();
  const fixos = Array.isArray(d.navlog) ? d.navlog : d.navlog?.fix || [];
  const ponto = (x, n) => ({ n: x[n], lat: +x.pos_lat, lon: +x.pos_long });
  return json({
    resumo: [["Partida", `${d.origin.icao_code} pista ${d.origin.plan_rwy || "-"}`],
      ["Chegada", `${d.destination.icao_code} pista ${d.destination.plan_rwy || "-"}`],
      ["Rota", d.general?.route], ["Nível (ft)", d.general?.initial_altitude],
      ["Combustível", d.fuel?.plan_ramp && `${d.fuel.plan_ramp} ${d.params?.units || ""}`]],
    fixos: [ponto(d.origin, "icao_code"), ...fixos.map((f) => ponto(f, "ident"))],
  });
}

// Só lista cartas se AISWEB_KEY e AISWEB_PASS estiverem configuradas no Worker.
async function cartas(icao, env) {
  if (!env.AISWEB_KEY || !/^[A-Z0-9]{4}$/.test(icao)) return json([]);
  const q = new URLSearchParams({ apiKey: env.AISWEB_KEY, apiPass: env.AISWEB_PASS, area: "cartas", IcaoCode: icao });
  const xml = await (await fetch("https://api.decea.mil.br/aisweb/?" + q)).text();
  const tag = (s, t) => (s.match(new RegExp(`<${t}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${t}>`)) || [])[1] || "";
  return json(xml.split("<item").slice(1)
    .map((i) => ({ nome: `${tag(i, "tipo")} ${tag(i, "nome")}`, link: tag(i, "link").replace(/&amp;/g, "&").trim() }))
    .filter((c) => c.link.startsWith("http")));
}

export default async function efb(url, env) {
  try {
    if (url.pathname === "/efb/simbrief") return await simbrief(url.searchParams.get("u") || "");
    if (url.pathname === "/efb/metar") {
      const id = encodeURIComponent(url.searchParams.get("icao") || "");
      const r = await fetch("https://aviationweather.gov/api/data/metar?format=json&ids=" + id);
      return json((await r.json())[0] || null, r.ok ? 200 : 502);
    }
    // logo da companhia: primeiro pelo indicativo, depois pela matrícula
    if (url.pathname === "/efb/logo") {
      if (!env.LOGO_TOKEN) return new Response("Falta LOGO_TOKEN", { status: 404 });
      const reg = (url.searchParams.get("reg") || "").toUpperCase();
      const cs = (url.searchParams.get("cs") || "").toUpperCase();
      let dominio = DOMINIOS[cs.slice(0, 3)] || DOMINIOS[cs.slice(0, 2)], nome;
      if (!dominio && /^[A-Z0-9-]{4,10}$/.test(reg)) {
        const r = await fetch("https://api.adsbdb.com/v0/aircraft/" + reg);
        const av = r.ok ? (await r.json()).response?.aircraft : null;
        dominio = DOMINIOS[av?.registered_owner_operator_flag_code];
        nome = av?.registered_owner;
      }
      if (!dominio && !nome) return new Response("Companhia não encontrada", { status: 404 });
      return Response.redirect("https://img.logo.dev/" + (dominio || "name/" + encodeURIComponent(nome)) +
        "?size=128&format=png&fallback=404&token=" + env.LOGO_TOKEN, 302);
    }
    if (url.pathname === "/efb/cartas") return await cartas((url.searchParams.get("icao") || "").toUpperCase(), env);
  } catch (e) {
    return json({ erro: true }, 502);
  }
  return new Response(PAGINA, { headers: { "content-type": "text/html; charset=utf-8" } });
}
