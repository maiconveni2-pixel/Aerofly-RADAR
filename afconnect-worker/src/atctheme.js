// Novo visual do controlador e logo da companhia nas fichas. Não altera as funções.
export default `<style>
:root{--bg:#040b18;--panel:#0a1628;--fg:#eaf2ff;--dim:#8ea0bd;--faint:#1d3354;--amber:#ffb020;--red:#e5584d;--cy:#22d3c5;--grn:#22d3c5;--btn:#10233f;--btnfg:#eaf2ff;--gdk:#0f766e}
button,input,select,textarea{border-radius:10px!important}
.strip{position:relative;padding-left:62px!important;border-radius:14px!important;margin-bottom:8px!important;min-height:60px}
.strip .airlogo{position:absolute;left:8px;top:8px;width:46px;height:46px;border-radius:10px;border:1px solid var(--faint);background:#10233f;display:flex;align-items:center;justify-content:center;font:700 13px system-ui;color:var(--fg);overflow:hidden}
.airlogo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fff}
#logocred{position:fixed;right:6px;bottom:2px;z-index:9999;font:10px system-ui;color:#8ea0bd}
</style><a id="logocred" href="https://logo.dev" target="_blank">Logos provided by Logo.dev</a><script>
(()=>{let regs={};const falhou=new Set();
function pintar(){for(const s of document.querySelectorAll('.strip')){const cs=s.querySelector('.cs');if(!cs)continue;
 const nome=(cs.textContent.trim().split(' ')[0]||'').toUpperCase(),reg=regs[nome]||'',chave=nome+'|'+reg;
 let b=s.querySelector('.airlogo');if(b&&b.dataset.k===chave)continue;
 if(!b){b=document.createElement('div');b.className='airlogo';s.append(b)}
 b.dataset.k=chave;b.textContent=nome.slice(0,3);
 if(!falhou.has(chave)){const i=document.createElement('img');i.alt='';i.onerror=()=>{falhou.add(chave);i.remove()};i.src='/efb/logo?cs='+encodeURIComponent(nome)+'&reg='+encodeURIComponent(reg);b.append(i)}}}
async function ler(){try{const r=await fetch('/api/traffic?lat=0&lon=0&radius_miles=25000',{headers:{'X-API-Key':'atc-logos'}});
 for(const a of (await r.json()).aircraft||[]){const reg=String(a.airplane_livery||a.livery||'').trim().toUpperCase();
  if(a.callsign&&/^[A-Z0-9-]{4,10}$/.test(reg)&&reg!=='TOWER')regs[String(a.callsign).toUpperCase()]=reg}}catch(e){}pintar();setTimeout(ler,5000)}
new MutationObserver(()=>{clearTimeout(pintar.t);pintar.t=setTimeout(pintar,150)}).observe(document.body,{childList:true,subtree:true});ler()})();
</script>
<style>
#telaTit{padding:12px 16px 6px;font:700 24px system-ui;color:#eaf2ff}
#tabs{display:flex!important;gap:6px;padding:8px;background:#07132a;flex:0 0 auto}
#tabs button{flex:1;min-height:52px;background:none!important;border:0!important;color:#8ea0bd!important;border-radius:16px!important}
#tabs button.on{background:#0e3a75!important;color:#22d3c5!important}
#scope{background:#040b18!important}
body.v-radar #strips{display:none!important}body.v-radar #scope{flex:1 1 100%!important}
body.v-tela #scope{display:none!important}body.v-tela #strips{flex:1 1 100%!important;border:0!important;padding:10px 12px!important}
body.v-tela #main{flex-direction:column!important}
.strip{background:#0a1628!important;border:1px solid #1d3354!important;padding:14px 14px 14px 78px!important}
.strip .airlogo{width:56px;height:56px;left:11px;top:14px}
.strip .cs{font-size:21px!important;font-weight:700!important}
.pane button{min-height:44px}
</style><script>
(()=>{const q=i=>document.getElementById(i),faixa=q('strips'),abas=q('tabs'),main=q('main');if(!faixa||!abas||!main)return;
main.parentNode.insertBefore(abas,main.nextSibling);
const tit=document.createElement('div');tit.id='telaTit';main.parentNode.insertBefore(tit,main);
const nomes={traffic:'Fichas',aircraft:'Rádio',airport:'Torres',log:'Registro',me:'Eu'},titulos={traffic:'Fichas de voo',aircraft:'Rádio',airport:'Torres e posições',log:'Registro',me:'Meu perfil'};
for(const b of abas.querySelectorAll('button')){const k=b.dataset.tab;if(nomes[k]){const n=b.querySelector('span');b.textContent=nomes[k]+' ';if(n)b.append(n)}}
const radar=document.createElement('button');radar.textContent='Radar';abas.prepend(radar);
let noRadar=true;
function ver(){const k=(faixa.className.match(/t-([a-z]+)/)||[])[1];
 const dividir=noRadar&&k==='aircraft',soRadar=noRadar&&!dividir;
 document.body.classList.toggle('v-radar',soRadar);document.body.classList.toggle('v-tela',!noRadar);
 radar.classList.toggle('on',noRadar);if(noRadar)for(const b of abas.querySelectorAll('[data-tab]'))b.classList.remove('on');
 tit.textContent=noRadar?'Radar':titulos[k]||'';setTimeout(()=>dispatchEvent(new Event('resize')),60)}
radar.onclick=e=>{e.stopPropagation();noRadar=true;if(window.showTab)showTab('traffic');ver()};
abas.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){noRadar=false;setTimeout(ver,0)}},true);
new MutationObserver(ver).observe(faixa,{attributes:true,attributeFilter:['class']});ver()})();
</script>`;
