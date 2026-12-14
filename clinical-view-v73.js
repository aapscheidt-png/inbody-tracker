(function(){
'use strict';
const api=window.HT73={getKey:()=>typeof loadRecoveryKeyV5==='function'?loadRecoveryKeyV5():null};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>typeof v==='number'?v.toLocaleString('pt-BR',{maximumFractionDigits:6}):String(v??'');
const css=document.createElement('style');
css.textContent='.ht73-open{display:block;margin:5px 0 8px auto;padding:8px 12px;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:600 12px system-ui;cursor:pointer;min-height:36px}.ht73-open:focus-visible,.ht73-view button:focus-visible{outline:2px solid #64bdb3;outline-offset:2px}.ht73-view{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:0;box-sizing:border-box;background:var(--bg,#101820);color:var(--text,#eaf1f2);overflow:hidden;z-index:2147483647}.ht73-view::backdrop{background:var(--bg,#101820)}.ht73-stage{position:absolute;inset:0;display:flex;flex-direction:column;padding:12px 16px;box-sizing:border-box;gap:8px}.ht73-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-shrink:0}.ht73-head strong{font:650 16px system-ui}.ht73-head button{min-height:44px;padding:8px 14px;border-radius:8px;color:inherit;background:transparent;border:1px solid currentColor;font:600 14px system-ui}.ht73-canvas{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:flex;align-items:center}.ht73-canvas svg{display:block;flex:none;max-width:none;height:100%;min-height:130px}.ht73-note{font:12px/1.35 system-ui;opacity:.8;flex-shrink:0;margin:0}.ht73-report-text{margin:12px 0;line-height:1.5}.ht73-report-text summary{cursor:pointer;font-weight:600;padding:10px 0}.ht73-report-text pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;line-height:1.55;margin:8px 0 16px}.ht73-report-text h4{margin:12px 0 4px}.ht73-report-label{font-size:12px;font-weight:650;margin:12px 0 5px;opacity:.85}.ht73-report-text .ht73-status{font-size:12px;opacity:.85}.ht73-report-text button{min-height:44px;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px;padding:8px}.ht73-report-text p{font-size:13px;line-height:1.45}@media(orientation:portrait){.ht73-stage{width:100dvh;height:100dvw;inset:auto;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg)}}';
document.head.append(css);
const selector='svg.chart, .ht6-chart svg, .chart-unit svg.graph';
const seriesAttr='data-ht73-series';
api.setSeries=(svg,series)=>{if(svg)svg.setAttribute(seriesAttr,JSON.stringify(series));};
function titleFor(svg){return svg.getAttribute('data-ht73-title')||svg.closest('.compare-chart')?.querySelector('.compare-chart-title')?.textContent?.trim()||svg.closest('.chart-unit')?.parentElement?.previousElementSibling?.querySelector('h2')?.textContent||svg.closest('article')?.querySelector('.evolution-number span,h2')?.textContent?.trim()||svg.closest('.ht6-chart')?.querySelector('h3')?.textContent?.trim()||svg.getAttribute('aria-label')||'Evolução histórica';}
const svgNS='http://www.w3.org/2000/svg';
function el(tag,attrs={},label){const node=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));if(label!==undefined)node.textContent=label;return node;}
function fullSeries(series,canvas,readout){
 const groups=(Array.isArray(series)?series:[series]).filter(g=>Array.isArray(g?.rows)&&g.rows.some(r=>Number.isFinite(r.v)));
 if(!groups.length)return false;
 const count=Math.max(...groups.map(g=>g.rows.length)),w=Math.max(640,100+count*84),rowH=groups.length>1?210:260,h=rowH*groups.length;
 const svg=el('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Evolução completa, por ordem de coleta'});
 svg.style.width='max(100%, '+w+'px)';svg.style.height='100%';if(groups.length>1){svg.style.height=Math.max(360,h/1.5)+'px';canvas.style.alignItems='flex-start';}
 groups.forEach((g,k)=>{
  const rows=g.rows.filter(r=>Number.isFinite(r.v)),base=k*rowH,L=56,R=44,T=base+36,B=base+rowH-43,vals=rows.map(r=>r.v);let lo=Math.min(...vals),hi=Math.max(...vals);const pad=Math.max((hi-lo)*.17,Math.abs(hi)*.025,.001);lo-=pad;hi+=pad;
  const x=i=>rows.length===1?(L+w-R)/2:L+(w-L-R)*i/(rows.length-1),y=v=>T+(B-T)*(hi-v)/(hi-lo);
  const color='#67bdb4';svg.append(el('text',{x:L,y:base+18,fill:'currentColor','font-size':13,'font-weight':650},g.title||g.unit||'Resultado'));
  for(let j=0;j<5;j++){const v=hi-(hi-lo)*j/4,yy=y(v);svg.append(el('line',{x1:L,x2:w-R,y1:yy,y2:yy,stroke:'currentColor',opacity:.15}),el('text',{x:L-6,y:yy+4,'text-anchor':'end',fill:'currentColor','font-size':10},fmt(Number(v.toPrecision(4)))));}
  for(let i=1;i<rows.length;i++){const mode=rows[i].line||'solid';if(mode!=='none'){const ln=el('line',{x1:x(i-1),x2:x(i),y1:y(rows[i-1].v),y2:y(rows[i].v),stroke:color,'stroke-width':2.5});if(mode==='dashed')ln.setAttribute('stroke-dasharray','6 5');svg.append(ln);}}
  rows.forEach((r,i)=>{const xx=x(i),yy=y(r.v),date=String(r.date||'');const dt=date.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);const label=dt?(dt[3]?dt[3]+'/'+dt[2]:dt[2])+'/'+dt[1]:date;const node=el('g',{tabindex:0,role:'button','aria-label':label+' · '+fmt(r.v)+' '+(g.unit||'')});node.append(el('circle',{cx:xx,cy:yy,r:4.5,fill:color}),el('text',{x:xx,y:yy-10,'text-anchor':'middle',fill:'currentColor','font-size':12,'font-weight':650},fmt(r.v)),el('circle',{cx:xx,cy:yy,r:16,fill:'transparent'}));const show=()=>{readout.textContent=(g.title?g.title+' · ':'')+label+' · '+fmt(r.v)+' '+(g.unit||'');};node.addEventListener('click',show);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}});svg.append(node,el('text',{x:xx,y:B+21,'text-anchor':'middle',fill:'currentColor','font-size':10},label));});
 });
 canvas.append(svg);return true;
}
function expand(svg){
 if(document.querySelector('.ht73-view'))return;
 const d=document.createElement('dialog');d.className='ht73-view';d.setAttribute('aria-label','Gráfico expandido');
 const stage=document.createElement('div');stage.className='ht73-stage';const head=document.createElement('div');head.className='ht73-head';const title=document.createElement('strong');title.textContent=titleFor(svg);const close=document.createElement('button');close.type='button';close.textContent='Fechar ×';head.append(title,close);
 const canvas=document.createElement('div');canvas.className='ht73-canvas';const note=document.createElement('p');note.className='ht73-note';note.textContent='Ordem de coleta; intervalos não proporcionais. Toque nos pontos e deslize para ver todas as datas. Traço interrompido: comparabilidade limitada.';
 let series;try{series=JSON.parse(svg.getAttribute(seriesAttr)||'null')}catch{}
 if(!fullSeries(series,canvas,note)){const clone=svg.cloneNode(true);clone.removeAttribute('id');clone.style.width='auto';clone.style.minWidth='100%';clone.querySelectorAll('[data-point]').forEach(n=>n.removeAttribute('data-point'));canvas.append(clone);note.textContent='Visualização ampliada do gráfico original. Consulte o histórico para os valores completos.';}
 stage.append(head,canvas,note);d.append(stage);document.body.append(d);
 let parentBar,oldDisplay;
 try{if(window.parent!==window){parentBar=window.parent.document.querySelector('#v7InApp > div:first-child');if(parentBar){oldDisplay=parentBar.style.display;parentBar.style.display='none';}}}catch{}
 const cleanup=()=>{if(parentBar)parentBar.style.display=oldDisplay;d.remove();};
 close.addEventListener('click',()=>d.close());d.addEventListener('close',cleanup,{once:true});d.addEventListener('cancel',e=>{e.preventDefault();d.close()});
 try{d.showModal();close.focus()}catch{cleanup()}
}
function decorate(){document.querySelectorAll(selector).forEach(svg=>{if(svg.closest('.ht73-view')||svg.previousElementSibling?.classList.contains('ht73-open'))return;const b=document.createElement('button');b.type='button';b.className='ht73-open';b.textContent='⛶ Expandir gráfico';b.setAttribute('aria-label','Expandir gráfico em tela cheia');b.addEventListener('click',e=>{e.stopPropagation();expand(svg)});svg.before(b);});}
let queued=false;const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;decorate()})}});observer.observe(document.body,{childList:true,subtree:true});decorate();
document.addEventListener('click',e=>{const svg=e.target.closest?.(selector);if(svg&&!svg.closest('.ht73-view')&&!e.target.closest('[data-point]')){e.stopPropagation();expand(svg)}},true);
api.reportSection=(id,path,date)=>'<details class="ht73-report-text" data-report-id="'+esc(id)+'" data-report-path="'+esc(path)+'" data-report-date="'+esc(date)+'"><summary>Texto extraído do PDF original</summary><p class="ht73-status">Abra para consultar o texto por página.</p><div class="ht73-report-pages"></div></details>';
const cacheKey='health-report-text-encrypted-v73';let memo=null,memoKey=null,pending=null;
async function verified(p,key){
 if(!p?.ciphertext||p.keyId!==key?.keyId||!/^[a-f0-9]{64}$/.test(p.plaintextSha256||''))throw Error('Pacote ou chave incompatível.');
 const rsa=await crypto.subtle.importKey('jwk',key.privateKeyJwk,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
 const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},rsa,htB64uToBytes(p.wrappedKey));const aes=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
 let bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:htB64uToBytes(p.iv)},aes,htB64uToBytes(p.ciphertext)));
 if(p.compression==='gzip')bytes=await gunzipBytesV5(bytes);else if(p.compression&&p.compression!=='none')throw Error('Compressão incompatível.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(hash!==p.plaintextSha256)throw Error('Falha na verificação do texto.');
 const payload=JSON.parse(new TextDecoder().decode(bytes));if(payload.reportTextVersion!==1||!Array.isArray(payload.entries)||payload.entries.some(r=>!r.id||!Array.isArray(r.pages)||r.pages.some(p=>typeof p.text!=='string'||!Number.isInteger(p.page))))throw Error('Formato do texto incompatível.');
 return payload.entries;
}
async function load(){
 const key=api.getKey();if(!key?.privateKeyJwk)throw Error('Chave não instalada neste navegador.');
 if(memo&&memoKey===key.keyId)return memo;
 if(pending)return pending;
 pending=(async()=>{let p,offline=false;try{const r=await fetch('./health-report-text-v73.enc.json',{cache:'no-store'});if(!r.ok)throw Error('Texto ainda indisponível.');p=await r.json()}catch(e){offline=true;try{p=JSON.parse(localStorage.getItem(cacheKey)||'null')}catch{}if(!p)throw e;}
 const entries=await verified(p,key);if(!offline)try{localStorage.setItem(cacheKey,JSON.stringify(p))}catch{}
 memo=entries;memoKey=key.keyId;return entries;
 })();try{return await pending}finally{pending=null}
}
const norm=s=>String(s||'').normalize('NFC').replace(/\s*\/\s*/g,'/').trim().toLowerCase();
async function fill(d){
 if(d.dataset.loaded==='yes'||d.dataset.loading==='yes')return;d.dataset.loading='yes';const status=d.querySelector('.ht73-status'),target=d.querySelector('.ht73-report-pages');status.textContent='Verificando e carregando texto privado…';
 try{const entries=await load();const path=norm(d.dataset.reportPath),date=d.dataset.reportDate;let e=entries.find(x=>x.id===d.dataset.reportId&&x.date===date);if(!e&&path)e=entries.find(x=>norm(x.path)===path&&x.date===date);
 if(!e){status.textContent='Texto original ainda não localizado para este registro. Consulte o PDF.';return;}
 status.textContent='Extração automática do texto das '+e.pages.length+' páginas. Não é uma transcrição visual certificada; imagens, gráficos e ordem de leitura podem não ser reproduzidos. O PDF é a fonte de referência.';
 target.replaceChildren();for(const p of e.pages){const h=document.createElement('h4');h.textContent='Página '+p.page;const pre=document.createElement('pre');pre.textContent=p.text||'Sem texto extraível nesta página. Consulte o PDF.';target.append(h,pre);}d.dataset.loaded='yes';
 }catch(e){status.textContent=e.message+' Feche e reabra esta seção para tentar novamente.';}finally{delete d.dataset.loading;}
}
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches?.('.ht73-report-text')&&d.open)fill(d)},true);
})();