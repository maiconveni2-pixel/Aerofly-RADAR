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
</script>
<style>
#bar{position:relative;display:flex!important;align-items:center;gap:8px;min-height:0!important;padding:4px 8px!important}
#mais3{width:30px;height:34px;padding:0!important;font-size:22px;line-height:1;flex:none}
#maisCaixa{display:none;position:absolute;left:6px;top:100%;z-index:3000;width:250px;flex-direction:column;gap:8px;padding:10px;background:#0a1628;border:1px solid #2f7bd9;border-radius:12px}
#maisCaixa.aberta{display:flex}#maisCaixa>*{width:100%;margin:0!important}
#telaTit{font-size:16px!important;padding:4px 10px!important}
#tabs{padding:4px!important}#tabs button{min-height:36px!important;font-size:12px!important}
</style><script>
(()=>{
// dentro do tablet, a página inteira fica menor
if(window.Tablet){const v=document.querySelector('meta[name=viewport]');if(v)v.content='width=600'}
const barra=document.getElementById('bar');if(!barra)return;
const mais=document.createElement('button'),caixa=document.createElement('div');
mais.id='mais3';mais.textContent='\u22ee';mais.title='Opções';caixa.id='maisCaixa';
while(barra.firstChild)caixa.append(barra.firstChild);
barra.append(mais,caixa);
mais.onclick=e=>{e.stopPropagation();caixa.classList.toggle('aberta')};
document.addEventListener('click',e=>{if(!caixa.contains(e.target))caixa.classList.remove('aberta')});
setTimeout(()=>dispatchEvent(new Event('resize')),200)})();
</script>
<script>
(()=>{
// teclado do celular nos campos do radar (dentro do tablet)
const campo=e=>e.target.matches&&e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea');
if(window.Tablet&&window.Tablet.teclado){let t;const abre=e=>{if(campo(e)){clearTimeout(t);window.Tablet.teclado(true)}};
 document.addEventListener('focusin',abre);document.addEventListener('click',abre,true);
 document.addEventListener('focusout',e=>{if(campo(e))t=setTimeout(()=>window.Tablet.teclado(false),300)})}
// a lista suspensa não abre na janela flutuante: vira botões
const alc=document.getElementById('range');
if(window.Tablet&&alc){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:4px';
 const marca=()=>{for(const b of g.children)b.style.background=b.dataset.v===alc.value?'#1665d8':''};
 for(const o of alc.options){const b=document.createElement('button');b.textContent=o.textContent.replace(/ ?nm/i,'');b.dataset.v=o.value;
  b.onclick=e=>{e.stopPropagation();alc.value=o.value;alc.dispatchEvent(new Event('change',{bubbles:true}));marca()};g.append(b)}
 alc.style.display='none';alc.after(g);marca()}
document.documentElement.classList.add('pronto')})();
</script>`;

// vai no <head>: esconde a barra antiga até os três pontinhos estarem prontos
export const CABECA = `<style>html:not(.pronto) #bar{visibility:hidden;height:40px;overflow:hidden}</style>`;
