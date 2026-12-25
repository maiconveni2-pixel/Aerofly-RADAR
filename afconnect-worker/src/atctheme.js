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
 if(reg&&!falhou.has(reg)){const i=document.createElement('img');i.alt='';i.onerror=()=>{falhou.add(reg);i.remove()};i.src='/efb/logo?reg='+encodeURIComponent(reg);b.append(i)}}}
async function ler(){try{const r=await fetch('/api/traffic?lat=0&lon=0&radius_miles=25000',{headers:{'X-API-Key':'atc-logos'}});
 for(const a of (await r.json()).aircraft||[]){const reg=String(a.airplane_livery||a.livery||'').trim().toUpperCase();
  if(a.callsign&&/^[A-Z0-9-]{4,10}$/.test(reg)&&reg!=='TOWER')regs[String(a.callsign).toUpperCase()]=reg}}catch(e){}pintar();setTimeout(ler,5000)}
new MutationObserver(()=>{clearTimeout(pintar.t);pintar.t=setTimeout(pintar,150)}).observe(document.body,{childList:true,subtree:true});ler()})();
</script>`;
