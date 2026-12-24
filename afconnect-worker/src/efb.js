// EFB (tablet do piloto). Feito para o projeto Aerofly Connect (MIT, (c) Cayden).
const PAGINA = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>EFB</title><style>
body{margin:0;font:15px system-ui,sans-serif;background:#0d1117;color:#e9edf2;padding-bottom:70px}
main{padding:12px}section{display:none}section.on{display:block}
input,button,a.b{font:inherit;padding:11px;border-radius:10px;border:1px solid #30363d;background:#161b22;color:inherit}
input{width:100%;box-sizing:border-box;margin:4px 0}button,a.b{display:inline-block;margin:4px 4px 4px 0;text-decoration:none}
.c{background:#161b22;border-radius:12px;padding:12px;margin:8px 0;overflow-wrap:anywhere}small{color:#8b949e;display:block}
#rolo{overflow:auto;max-height:70vh}#img{width:100%}#img.z{width:260%}svg{width:100%;background:#161b22;border-radius:12px}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#161b22;border-top:1px solid #30363d}
nav button{flex:1;margin:0;border:0;border-radius:0;padding:16px}nav .on{color:#ffb454}
</style></head><body><main>
<section id="cartas" class="on"><h2>Cartas</h2><input id="icao" maxlength="4" placeholder="Aeroporto (ICAO), ex.: SBSP">
<button id="buscar">Buscar</button><label class="b"><button id="add">Adicionar imagem</button></label><input id="arq" type="file" accept="image/*" hidden>
<div id="lista"></div><div id="rolo"><img id="img" alt=""></div></section>
<section id="plano"><h2>Plano de voo</h2><input id="user" placeholder="Usuário ou Pilot ID do SimBrief">
<button id="importar">Importar</button><div id="ofp"></div></section>
<section id="atc"><h2>ATC</h2><a class="b" href="/atc" target="_blank">Abrir radar do controlador</a>
<a class="b" href="/map" target="_blank">Abrir mapa dos pilotos</a></section>
<section id="cabine"><h2>Cabine</h2><button id="cinto">Ligar aviso de cintos</button><div id="luz" class="c">Aviso de cintos: desligado</div></section></main>
<nav><button data-a="cartas" class="on">Cartas</button><button data-a="plano">Plano</button><button data-a="atc">ATC</button><button data-a="cabine">Cabine</button></nav>
<script>
const $=i=>document.getElementById(i);
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{
 for(const x of document.querySelectorAll('section,nav button'))x.classList.toggle('on',x.id===b.dataset.a||x===b)};
const el=(t,txt)=>{const e=document.createElement(t);e.textContent=txt;return e};
// cartas salvas no próprio aparelho
const bd=new Promise((ok,no)=>{const r=indexedDB.open('efb',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>ok(r.result);r.onerror=no});
const op=async(modo,f)=>{const d=await bd;return new Promise((ok,no)=>{const r=f(d.transaction('c',modo).objectStore('c'));r.onsuccess=()=>ok(r.result);r.onerror=no})};
const cod=()=>$('icao').value.trim().toUpperCase();
async function buscar(){const k=cod(),l=$('lista');l.textContent='';$('img').removeAttribute('src');
 if(!/^[A-Z0-9]{4}$/.test(k)){l.textContent='Digite o código de 4 letras.';return}
 for(const n of await op('readonly',s=>s.getAllKeys()))if(n.startsWith(k+' ')){const b=el('button',n.slice(5));
  b.onclick=async()=>{$('img').src=URL.createObjectURL(await op('readonly',s=>s.get(n)))};l.append(b)}
 try{for(const c of await(await fetch('/efb/cartas?icao='+k)).json()){const a=el('a',c.nome);a.className='b';a.href=c.link;a.target='_blank';l.append(a)}}catch(e){}
 if(k.startsWith('SB')||k.startsWith('SD')||k.startsWith('SN')){const a=el('a','Cartas oficiais (AISWEB)');a.className='b';a.target='_blank';
  a.href='https://aisweb.decea.mil.br/?i=aerodromos&codigo='+k;l.append(a)}
 else if(!l.childNodes.length)l.textContent='Nenhuma carta salva para '+k+'.'}
$('buscar').onclick=buscar;
let cinto=false,audio;
function sino(){audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.frequency.value=660;
 g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+1.2);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.2)}
$('cinto').onclick=()=>{cinto=!cinto;sino();$('cinto').textContent=cinto?'Desligar aviso de cintos':'Ligar aviso de cintos';
 $('luz').textContent=cinto?'APERTE OS CINTOS':'Aviso de cintos: desligado';$('luz').style.color=cinto?'#ffb454':''};
$('add').onclick=()=>{if(!/^[A-Z0-9]{4}$/.test(cod()))return alert('Digite primeiro o aeroporto.');$('arq').click()};
$('arq').onchange=async()=>{const f=$('arq').files[0];if(!f)return;const n=prompt('Nome da carta','ILS');
 if(n){await op('readwrite',s=>s.put(f,cod()+' '+n));buscar()}$('arq').value=''};
$('img').onclick=()=>$('img').classList.toggle('z');
function mostrar(p){const o=$('ofp');o.textContent='';
 for(const [t,v] of p.resumo){const d=el('div','');d.className='c';d.append(el('small',t),el('b',v||'-'));o.append(d)}
 const f=p.fixos;if(!f.length)return;const la=f.map(x=>x.lat),lo=f.map(x=>x.lon);
 const a=Math.min(...lo),b=Math.min(...la),e=Math.max(Math.max(...lo)-a,Math.max(...la)-b)||1;
 const xy=x=>[20+(x.lon-a)/e*300,320-(x.lat-b)/e*300];
 const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'svg');g.setAttribute('viewBox','0 0 380 340');
 const novo=(t,at)=>{const n=document.createElementNS(ns,t);for(const k in at)n.setAttribute(k,at[k]);g.append(n);return n};
 novo('polyline',{points:f.map(x=>xy(x).join()).join(' '),fill:'none',stroke:'#ffb454','stroke-width':2});
 for(const x of f){const [px,py]=xy(x);novo('circle',{cx:px,cy:py,r:3,fill:'#fff'});novo('text',{x:px+5,y:py-4,fill:'#e9edf2','font-size':9}).textContent=x.n}
 o.append(g)}
$('importar').onclick=async()=>{const u=$('user').value.trim();if(!u)return;$('ofp').textContent='Buscando...';
 try{const r=await fetch('/efb/simbrief?u='+encodeURIComponent(u));if(!r.ok)throw 0;const p=await r.json();
  localStorage.sb=u;localStorage.ofp=JSON.stringify(p);mostrar(p)}
 catch(e){$('ofp').textContent='Não encontrei o plano. Confira o usuário.'}};
try{$('user').value=localStorage.sb||'';if(localStorage.ofp)mostrar(JSON.parse(localStorage.ofp))}catch(e){}
</script></body></html>`;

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
    if (url.pathname === "/efb/cartas") return await cartas((url.searchParams.get("icao") || "").toUpperCase(), env);
  } catch (e) {
    return json({ erro: true }, 502);
  }
  return new Response(PAGINA, { headers: { "content-type": "text/html; charset=utf-8" } });
}
