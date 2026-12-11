const home = document.querySelector('#home');
const panel = document.querySelector('#panel');
const list = document.querySelector('#newsList');
const search = document.querySelector('#search');
const boletimControls = document.querySelector('#boletimControls');
const ministerFilters = document.querySelector('#ministerFilters');
const dialog = document.querySelector('#boletimDialog');
const boletimText = document.querySelector('#boletimText');
const loading = document.querySelector('#loading');
const generalControls = document.querySelector('#generalControls');
const generalEditionControls = document.querySelector('#generalEditionControls');
let currentGeneralFilter = '';

// Mantém a pesquisa separada por painel e impede preenchimentos automáticos
// do navegador de virarem filtros durante a atualização automática.
const searchState = Object.create(null);
function currentSearchValue(){
  return currentModule ? String(searchState[currentModule] || '').trim() : '';
}
function syncSearchInput(){
  if(!search) return;
  const expected = currentModule ? String(searchState[currentModule] || '') : '';
  if(search.value !== expected) search.value = expected;
}

let currentModule = null;
let currentMinister = '';
let refreshTimer = null;
let config = {sources:[], ministers:[], stjMinisters:[]};

const labels = {
  stf: ['STF • CNJ • Ministros', 'Monitoramento em atualização contínua'],
  stj: ['STJ • Superior Tribunal de Justiça', '33 ministros • Presidente Luis Felipe Salomão'],
  geral: ['Giro de Notícias', 'Seleção de maior relevância do Brasil e do mundo'],
  judiciario: ['Boletins Judiciário', 'Ajufe • CNJ • STF • Ministros • STJ'],
  saude: ['Saúde', 'Saúde • Planos • OMS • SUS • Anvisa • Rede D’Or']
};

function escapeHtml(s=''){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function brDate(iso){
  try {
    return new Intl.DateTimeFormat('pt-BR',{
      dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'
    }).format(new Date(iso));
  } catch { return iso || '—'; }
}


async function loadConfig(){
  const res = await fetch('/api/config');
  config = await res.json();
  document.querySelector('#sourcesText').textContent = config.sources.join(', ') + '.';
  renderHomeSources();

  ministerFilters.addEventListener('change', e=>{
    if(e.target.id !== 'panelCategorySelect') return;
    const opt=e.target.selectedOptions[0];
    currentMinister=opt.dataset.minister || '';
    ministerFilters.dataset.tag=opt.dataset.tag || '';
    ministerFilters.dataset.health=opt.dataset.health || '';
    if(currentModule==='geral') currentGeneralFilter=opt.dataset.general || '';
    loadNews();
  });
  ministerFilters.addEventListener('click', e=>{
    if(!e.target.closest('#clearPanelCategory')) return;
    const select=ministerFilters.querySelector('select');
    if(select){select.selectedIndex=0;select.dispatchEvent(new Event('change',{bubbles:true}));}
  });
}

function renderMinisterFilters(){
  currentMinister='';
  ministerFilters.dataset.tag='';
  ministerFilters.dataset.health='';
  const sorted=arr=>[...arr].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  const option=(label,key='',value='')=>`<option ${key ? `data-${key}="${escapeHtml(value)}"` : ''}>${escapeHtml(label)}</option>`;
  let opts=[option('Todos os assuntos')];
  let label='Filtrar por assunto';
  if(currentModule==='stf'||currentModule==='stj'){
    label='Filtrar por ministro ou instituição';
    opts=[option('Todos')];
    const ministers=currentModule==='stf'?config.ministers:config.stjMinisters;
    const president=(ministers||[]).find(m=>m.president);
    if(president) opts.push(option('Presidente • '+president.name,'minister',president.name));
    if(currentModule==='stf') for(const t of ['STF','CNJ']) opts.push(option(t,'tag',t));
    for(const m of sorted((ministers||[]).filter(m=>!m.president))) opts.push(option(m.name,'minister',m.name));
  }else if(currentModule==='geral'){
    label='Filtrar por categoria';
    opts=[option('Todas as categorias')];
    for(const b of generalControls.querySelectorAll('[data-general-filter]')) if(b.dataset.generalFilter) opts.push(option(b.textContent.trim(),'general',b.dataset.generalFilter));
  }else if(currentModule==='judiciario'){
    for(const t of ['Ajufe','CNJ','STF','STJ']) opts.push(option(t,'tag',t));
    for(const m of sorted([...(config.ministers||[]),...(config.stjMinisters||[])])) opts.push(option(m.name,'minister',m.name));
  }else if(currentModule==='saude'){
    for(const t of [...(config.healthFilters||[])].sort((a,b)=>a.localeCompare(b,'pt-BR'))) opts.push(option(t,'health',t));
  }
  ministerFilters.innerHTML=`<div style="display:flex;align-items:end;gap:10px;flex-wrap:wrap;width:100%"><label style="display:grid;gap:5px;max-width:100%;flex:0 1 420px;font-weight:600">${label}<select id="panelCategorySelect" style="width:100%;min-width:0;padding:12px;border:1px solid #d9dde3;border-radius:12px;background:white;color:#141d29;font:inherit">${opts.join('')}</select></label><button type="button" class="filter" id="clearPanelCategory">Limpar filtro</button></div>`;
  ministerFilters.classList.remove('hidden');
}


// Histórico por painel e filtro, para não confundir troca de filtro com atualização.
const newsHistory = new Map();
let newsRequest = 0;
function newsScope(){
  return JSON.stringify([currentModule,currentSearchValue(),currentMinister,ministerFilters.dataset.tag || '',ministerFilters.dataset.health || '',currentGeneralFilter]);
}
function newsKey(n){
  try {
    const u = new URL(n.url);
    u.hash = '';
    for(const k of [...u.searchParams.keys()]) if(/^utm_|^(gclid|fbclid|ocid)$/i.test(k)) u.searchParams.delete(k);
    return u.href;
  } catch { return String(n.url || `${n.source}|${n.title}`); }
}
function trackNews(items, scope){
  const storageKey = 'news-history-v1:' + scope;
  let state = newsHistory.get(scope);
  if(!state){
    try { state = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  }
  const keys = [...new Set(items.map(newsKey))];
  if(!state || !Array.isArray(state.seen) || !Array.isArray(state.latest)){
    state = {seen:keys,latest:[]};
  }else{
    const seen = new Set(state.seen);
    const fresh = keys.filter(k=>!seen.has(k));
    if(fresh.length) state.latest = fresh;
    state.seen = [...new Set([...state.seen,...keys])].slice(-5000);
  }
  newsHistory.set(scope,state);
  try { localStorage.setItem(storageKey,JSON.stringify(state)); } catch {}
  return new Set(state.latest);
}
function updateSourcesText(){
  const el = document.querySelector('#sourcesText');
  const sources = currentModule === 'stj' ? config.stjSources : currentModule === 'saude' ? config.healthSources : config.sources;
  if(el && Array.isArray(sources)) el.textContent = sources.join(', ') + '.';
}
async function loadNews(){
  if(!currentModule) return;
  const request = ++newsRequest;
  const scope = newsScope();
  updateSourcesText();
  loading.classList.remove('hidden');
  try{
    // A atualização automática usa somente o valor realmente digitado pelo usuário.
    // Se o navegador/autofill alterar visualmente o input, ele é restaurado aqui.
    syncSearchInput();
    const q = encodeURIComponent(currentSearchValue());
    let res;

    if(currentModule === 'geral'){
      res = await fetch(`/api/general-news?filter=${encodeURIComponent(currentGeneralFilter)}&q=${q}`);
    }else{
      const minister = encodeURIComponent(currentMinister);
      const tag = encodeURIComponent(ministerFilters.dataset.tag || '');
      res = await fetch(`/api/news?module=${currentModule}&q=${q}&minister=${minister}&tag=${tag}&health=${encodeURIComponent(ministerFilters.dataset.health || '')}`);
    }

    if(!res.ok) throw new Error('Falha na coleta');
    const items = await res.json();
    if(request !== newsRequest || scope !== newsScope()) return;
    if(!Array.isArray(items)) throw new Error('Resposta inválida');
    document.querySelector('#lastUpdate').textContent =
      new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'medium',timeZone:'America/Sao_Paulo'}).format(new Date());
    dashboardItems = items; dashboardLatest = trackNews(items, scope); refreshDashboard();
  }catch(err){
    if(request !== newsRequest || scope !== newsScope()) return;
    list.innerHTML = `<div class="empty">Não foi possível buscar as notícias agora. Tente novamente em instantes.</div>`;
  }finally{
    if(request === newsRequest) loading.classList.add('hidden');
  }
}

function render(items, latest = new Set()){
  list._items = [];
  const fresh = items.filter(n=>latest.has(newsKey(n)));
  const previous = items.filter(n=>!latest.has(newsKey(n)));
  items = [...fresh,...previous];
  if(!items.length){
    list.innerHTML = `<div class="empty">Nenhuma notícia encontrada neste filtro.</div>`;
    return;
  }
  const header = fresh.length ? `<div role="status" style="grid-column:1/-1;padding:10px 0;color:#16803c;font-weight:700">${fresh.length} ${fresh.length===1?'nova notícia':'novas notícias'}</div>` : '';
  const separator = `<div style="grid-column:1/-1;display:flex;align-items:center;gap:12px;margin:12px 0;font-size:12px;font-weight:700"><span style="flex:1;border-top:1px solid #94a3b8"></span>NOTÍCIAS ANTERIORES<span style="flex:1;border-top:1px solid #94a3b8"></span></div>`;
  list.innerHTML = header + items.map((n,i) => `
    ${fresh.length && i===fresh.length ? separator : ''}
    <article class="news-card" style="${clientState().read.includes(newsKey(n))?'background:#f1f3f5;':''}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <div class="news-meta"><strong>${escapeHtml(n.source)}</strong><span>•</span><span>${brDate(n.publishedAt)}</span></div>
        <div style="display:flex;align-items:center;gap:6px;margin-left:auto;flex-shrink:0">
          <label title="Selecionar notícia" style="display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;cursor:pointer"><input type="checkbox" aria-label="Selecionar notícia" data-select="${i}" ${clientState().selected.includes(newsKey(n))?'checked':''} style="width:17px;height:17px;margin:0;cursor:pointer"></label>
          <button type="button" data-client-action="favorite" data-index="${i}" aria-pressed="${Boolean(clientState().favorites[newsKey(n)])}" aria-label="${clientState().favorites[newsKey(n)]?'Remover dos favoritos':'Favoritar notícia'}" title="${clientState().favorites[newsKey(n)]?'Remover dos favoritos':'Favoritar notícia'}" style="display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border:0;background:transparent;cursor:pointer;color:${clientState().favorites[newsKey(n)]?'#b8860b':'#74777c'}"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="${clientState().favorites[newsKey(n)]?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/></svg></button>
          <button type="button" data-client-action="read" data-index="${i}" aria-pressed="${clientState().read.includes(newsKey(n))}" aria-label="${clientState().read.includes(newsKey(n))?'Marcar como não lida':'Marcar como lida'}" title="${clientState().read.includes(newsKey(n))?'Marcar como não lida':'Marcar como lida'}" style="display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border:0;background:transparent;cursor:pointer;color:${clientState().read.includes(newsKey(n))?'#16803c':'#74777c'}"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 12 5 5L19 6M13 17l9-9"/></svg></button>
        </div>
      </div>
      <h3>${escapeHtml(n.title)}</h3>
      ${latest.has(newsKey(n)) ? '<span style="color:#16803c;font-weight:700;font-size:12px">● Nova notícia</span>' : ''}
      ${n.summary ? `<p class="summary">${escapeHtml(n.summary.slice(0,260))}${n.summary.length>260?'…':''}</p>` : ''}
      <div class="tags">${(n.tags||[]).map(t=>`<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
      <div class="actions">
        <button data-action="read" data-index="${i}">Ler notícia</button>
        <button data-action="copy" data-index="${i}">Copiar título + link</button>
        <button data-action="whatsapp" data-index="${i}">WhatsApp</button>
        ${currentModule === 'stj' ? `<button data-action="groups" data-index="${i}">Enviar nos grupos</button>` : ''}
      </div>
    </article>`).join('');

  list._items = items;
}

list.addEventListener('click', async e=>{
  const btn = e.target.closest('[data-action]');
  if(!btn) return;
  const n = list._items?.[Number(btn.dataset.index)];
  if(!n) return;

  btn.disabled = true;
  try{
    const url = n.url;
    if(!url || url.includes('news.google.com')){
      alert('Esta matéria não possui link original disponível e foi bloqueada.');
      return;
    }
    if(btn.dataset.action === 'read'){
      window.open(url,'_blank','noopener');
    }else if(btn.dataset.action === 'copy'){
      await navigator.clipboard.writeText(`${n.title}\n${url}`);
      const old = btn.textContent;
      btn.textContent = 'Copiado!';
      setTimeout(()=>btn.textContent=old,1200);
    }else if(btn.dataset.action === 'groups' && currentModule === 'stj'){
      const response = await fetch(`/api/stj/copy?url=${encodeURIComponent(url)}`);
      const data = await response.json().catch(()=>({}));
      if(!response.ok || !data.text) throw new Error(data.error || 'Não foi possível preparar o texto.');
      const parts = String(data.text).split('\n');
      if(parts[0] && !/\(…\)\s*$/.test(parts[0])) parts[0] = parts[0].replace(/\s+$/,'') + ' (…)';
      await navigator.clipboard.writeText(parts.join('\n'));
      const old = btn.textContent;
      btn.textContent = 'Copiado para os grupos!';
      setTimeout(()=>btn.textContent=old,1600);
    }else if(btn.dataset.action === 'whatsapp'){
      window.open(`https://wa.me/?text=${encodeURIComponent(n.title+'\n'+url)}`,'_blank','noopener');
    }
  }finally{
    btn.disabled = false;
  }
});

document.querySelectorAll('[data-open]').forEach(btn => btn.addEventListener('click',()=>{
  currentModule = btn.dataset.open;
  dashboardItems=[]; dashboardLatest=new Set(); dashboardTab="Visão geral"; dashboardFilter="Todas";
  history.replaceState(null,"",clientPaths[currentModule] || "/");
  refreshDashboard();
  currentMinister = '';
  ministerFilters.dataset.tag = '';
  renderMinisterFilters();
  home.classList.remove('active');
  panel.classList.add('active');
  document.querySelector('#panelTitle').textContent = labels[currentModule][0];
  document.querySelector('#panelEyebrow').textContent = labels[currentModule][1];
  boletimControls.classList.toggle('hidden', currentModule !== 'judiciario');
  generalControls.classList.add('hidden');
  generalEditionControls.classList.toggle('hidden', currentModule !== 'geral');
  currentGeneralFilter = '';
  if(currentModule === 'geral'){
    generalControls.querySelectorAll('.filter').forEach((b,i)=>b.classList.toggle('active',i===0));
  }
  searchState[currentModule] = '';
  syncSearchInput();
  updateModuleBulletinButton();
  loadNews();
  clearInterval(refreshTimer);
  refreshTimer=setInterval(loadNews,30000);
}));

document.querySelector('#back').addEventListener('click',()=>{
  clearInterval(refreshTimer);
  currentModule=null;
  history.replaceState(null,"","/");
  updateModuleBulletinButton();
  panel.classList.remove('active');
  home.classList.add('active');
});

let searchTimer;
search.addEventListener('input',e=>{
  // Só grava a pesquisa quando o próprio usuário está com o campo em foco.
  // Isso evita que autocomplete/autofill ou restauração do navegador aplique
  // palavras como "Newsletter" como filtro enquanto o painel fica aberto.
  if(document.activeElement !== search){
    syncSearchInput();
    return;
  }
  if(currentModule) searchState[currentModule] = search.value;
  clearTimeout(searchTimer);
  searchTimer=setTimeout(loadNews,300);
});

// Proteção extra: ao voltar para a aba ou quando o navegador tentar restaurar
// valores de formulário, o campo volta ao estado correto do painel atual.
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden) syncSearchInput();
});
window.addEventListener('pageshow',syncSearchInput);

document.querySelector('#refreshNow').addEventListener('click',async()=>{
  if(!currentModule) return;
  const btn = document.querySelector('#refreshNow');
  btn.disabled = true;
  btn.textContent = 'Atualizando...';
  try{
    await fetch('/api/refresh',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({module:currentModule})
    });
    await loadNews();
  }finally{
    btn.disabled = false;
    btn.textContent = 'Atualizar agora';
  }
});


generalControls?.addEventListener('click', e=>{
  const btn = e.target.closest('[data-general-filter]');
  if(!btn) return;
  generalControls.querySelectorAll('[data-general-filter]').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  currentGeneralFilter = btn.dataset.generalFilter || '';
  loadNews();
});

generalEditionControls?.addEventListener('click', async e=>{
  const btn = e.target.closest('[data-general-period]');
  if(!btn) return;

  btn.disabled = true;
  const old = btn.textContent;
  btn.textContent = 'Gerando...';

  try{
    const res = await fetch(`/api/general-highlight/${btn.dataset.generalPeriod}`);
    if(!res.ok) throw new Error('Não foi possível gerar os destaques.');

    const data = await res.json();

    moduleBulletinTitle.textContent = 'Giro de Notícias';
    moduleBulletinGenerated.textContent = `${data.count || 0} matéria(s)`;
    moduleBulletinText.value = data.text || '';
    moduleBulletinModal.hidden = false;
  }catch(err){
    alert(err.message || 'Não foi possível gerar os destaques.');
  }finally{
    btn.disabled = false;
    btn.textContent = old;
  }
});

document.querySelectorAll('[data-edition]').forEach(btn=>btn.addEventListener('click',async()=>{
  btn.disabled = true;
  try{
    const res=await fetch(`/api/boletim/${btn.dataset.edition}`);
    const data=await res.json();
    boletimText.value=data.text || '';
    dialog.showModal();
  }finally{
    btn.disabled = false;
  }
}));

document.querySelector('#closeDialog').addEventListener('click',()=>dialog.close());
document.querySelector('#copyBoletim').addEventListener('click',async()=>{
  await navigator.clipboard.writeText(boletimText.value);
});

const clientPaths={stf:'/stf',stj:'/stj',geral:'/giro',judiciario:'/judiciario',saude:'/saude'};
let dashboardItems=[], dashboardLatest=new Set(), dashboardTab='Visão geral', dashboardFilter='Todas';
const clientStates=new Map();
const dashboard=document.createElement('section');
dashboard.style.cssText='grid-column:1/-1;margin:16px 0;';
list.before(dashboard);
loadConfig().then(()=>{const key=Object.keys(clientPaths).find(k=>clientPaths[k]===location.pathname); if(key) document.querySelector(`[data-open="${key}"]`)?.click();}).catch(console.error);

const generateModuleBulletinBtn=document.getElementById('generateModuleBulletinBtn');
const stjAfternoonBulletinBtn=document.getElementById('stjAfternoonBulletinBtn');
const moduleBulletinModal=document.getElementById('moduleBulletinModal');
const moduleBulletinText=document.getElementById('moduleBulletinText');
const moduleBulletinTitle=document.getElementById('moduleBulletinTitle');
const moduleBulletinGenerated=document.getElementById('moduleBulletinGenerated');

function updateModuleBulletinButton(){
  if(generateModuleBulletinBtn){
    generateModuleBulletinBtn.hidden = !['stf','stj','saude'].includes(currentModule);
  }
  if(stjAfternoonBulletinBtn){
    stjAfternoonBulletinBtn.hidden = currentModule !== 'stj';
  }
}

function bulletinDate(d){
  let w=new Intl.DateTimeFormat('pt-BR',{weekday:'long',timeZone:'America/Sao_Paulo'}).format(d);
  let x=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'long',year:'numeric',timeZone:'America/Sao_Paulo'}).format(d);
  return w.charAt(0).toUpperCase()+w.slice(1)+', '+x;
}

async function generateModuleBulletin(){
  const module=currentModule;
  if(!['stf','stj','saude'].includes(module)) return;

  generateModuleBulletinBtn.disabled=true;
  const old=generateModuleBulletinBtn.textContent;
  generateModuleBulletinBtn.textContent='Gerando...';

  try{
    const p=new URLSearchParams({module});
    syncSearchInput();
    const q=currentSearchValue();
    if(q) p.set('q',q);
    if(currentMinister) p.set('minister',currentMinister);
    if(ministerFilters.dataset.tag) p.set('tag',ministerFilters.dataset.tag);
    if(ministerFilters.dataset.health) p.set('health',ministerFilters.dataset.health);

    const r=await fetch('/api/news?'+p.toString());
    if(!r.ok) throw new Error('Não foi possível carregar as notícias.');
    const items=await r.json();

    const now=new Date();
    const label=module==='saude'?'SAÚDE':module.toUpperCase();

    moduleBulletinTitle.textContent='Boletim '+label;
    moduleBulletinGenerated.textContent='Gerado às '+new Intl.DateTimeFormat('pt-BR',{
      hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'
    }).format(now);

    const lines=['*BOLETIM '+label+'*','_'+bulletinDate(now)+'_','-'];
    if(!items.length) lines.push('Nenhuma notícia disponível com os filtros atuais.');
    items.forEach(n=>{
      lines.push('*'+n.source+'* - '+n.title);
      lines.push(n.url);
      lines.push('-');
    });

    moduleBulletinText.value=lines.join('\n');
    moduleBulletinModal.hidden=false;
  }catch(e){
    alert(e.message||'Não foi possível gerar o boletim.');
  }finally{
    generateModuleBulletinBtn.disabled=false;
    generateModuleBulletinBtn.textContent=old;
  }
}


async function generateStjAfternoonBulletin(){
  if(currentModule !== 'stj') return;

  stjAfternoonBulletinBtn.disabled = true;
  const old = stjAfternoonBulletinBtn.textContent;
  stjAfternoonBulletinBtn.textContent = 'Gerando edição da tarde...';

  try{
    const response = await fetch('/api/stj/boletim-tarde');
    if(!response.ok) throw new Error('Não foi possível gerar a edição da tarde.');

    const data = await response.json();

    moduleBulletinTitle.textContent = 'Edição da tarde • STJ';
    moduleBulletinGenerated.textContent =
      `${data.count || 0} matéria(s) • ${data.sources || 0} veículo(s)`;

    moduleBulletinText.value = data.text || '';
    moduleBulletinModal.hidden = false;
  }catch(err){
    alert(err.message || 'Não foi possível gerar a edição da tarde.');
  }finally{
    stjAfternoonBulletinBtn.disabled = false;
    stjAfternoonBulletinBtn.textContent = old;
  }
}

stjAfternoonBulletinBtn?.addEventListener('click',generateStjAfternoonBulletin);

generateModuleBulletinBtn?.addEventListener('click',generateModuleBulletin);
function closeMB(){moduleBulletinModal.hidden=true}
document.getElementById('closeModuleBulletin')?.addEventListener('click',closeMB);
document.getElementById('closeModuleBulletinBottom')?.addEventListener('click',closeMB);
moduleBulletinModal?.addEventListener('click',e=>{if(e.target===moduleBulletinModal)closeMB()});
document.getElementById('copyModuleBulletin')?.addEventListener('click',async e=>{
  await navigator.clipboard.writeText(moduleBulletinText.value);
  const old=e.target.textContent;
  e.target.textContent='Copiado!';
  setTimeout(()=>e.target.textContent=old,1200);
});



const coversPanel=document.querySelector('#coversPanel'),openCovers=document.querySelector('#openCovers'),backFromCovers=document.querySelector('#backFromCovers'),coversGrid=document.querySelector('#coversGrid'),coversDate=document.querySelector('#coversDate');
async function loadCovers(){
  coversGrid.innerHTML='<div class="empty">Carregando...</div>';
  try{
    const res=await fetch('/api/covers'),data=await res.json();
    coversDate.textContent=`Edições de ${data.date}`;
    coversGrid.innerHTML=data.newspapers.map(n=>`
      <article class="cover-card cover-card-clean">
        <h3>${escapeHtml(n.name)}</h3>
        <button class="cover-open" type="button" data-cover-url="${escapeHtml(n.official)}">Abrir edição oficial</button>
      </article>`).join('');
  }catch(e){coversGrid.innerHTML='<div class="empty">Não foi possível carregar agora.</div>'}
}
if(openCovers)openCovers.addEventListener('click',()=>{
  clearInterval(refreshTimer);
  panel.classList.remove('active');
  home.classList.remove('active');
  coversPanel.classList.add('active');
  loadCovers();
});

if(backFromCovers)backFromCovers.addEventListener('click',()=>{
  coversPanel.classList.remove('active');
  panel.classList.remove('active');
  home.classList.add('active');
});


coversGrid?.addEventListener('click', e=>{
  const target = e.target.closest('[data-cover-url]');
  if(!target) return;
  const url = target.dataset.coverUrl;
  if(url) window.location.assign(url);
});

coversGrid?.addEventListener('keydown', e=>{
  if(e.key !== 'Enter' && e.key !== ' ') return;
  const target = e.target.closest('[data-cover-url]');
  if(!target) return;
  e.preventDefault();
  const url = target.dataset.coverUrl;
  if(url) window.location.assign(url);
});


const newsletterPanel=document.querySelector('#newsletterPanel'),openNewsletter=document.querySelector('#openNewsletter'),backFromNewsletter=document.querySelector('#backFromNewsletter'),newsletterLogin=document.querySelector('#newsletterLogin'),newsletterClients=document.querySelector('#newsletterClients'),newsletterClientGrid=document.querySelector('#newsletterClientGrid'),newsletterPassword=document.querySelector('#newsletterPassword'),newsletterLoginBtn=document.querySelector('#newsletterLoginBtn'),newsletterLoginError=document.querySelector('#newsletterLoginError');
const getNewsletterToken=()=>localStorage.getItem('newsletterToken')||'';
function setNewsletterToken(t){t?localStorage.setItem('newsletterToken',t):localStorage.removeItem('newsletterToken')}
const newsletterHeaders=()=>getNewsletterToken()?{'Authorization':`Bearer ${getNewsletterToken()}`}:{};
function showNewsletterLogin(m=''){newsletterLogin.classList.remove('hidden');newsletterClients.classList.add('hidden');newsletterLoginError.textContent=m;newsletterPassword.value=''}

async function loadNewsletterClients(){
  try{
    const r=await fetch('/api/newsletter/clients',{headers:newsletterHeaders()});
    if(r.status===401){setNewsletterToken('');showNewsletterLogin();return}
    const d=await r.json().catch(()=>null);
    if(!r.ok){showNewsletterLogin(d?.error||'Não foi possível carregar o painel.');return}
    newsletterLogin.classList.add('hidden');newsletterClients.classList.remove('hidden');
    newsletterClientGrid.innerHTML=d.map(c=>`<article class="newsletter-client-card"><h3>${escapeHtml(c.title)}</h3><p>${c.sections.map(escapeHtml).join(' • ')}</p><div class="newsletter-actions"><button class="outline" data-newsletter-client="${escapeHtml(c.id)}" data-newsletter-period="manha">Newsletter da manhã</button><button class="outline" data-newsletter-client="${escapeHtml(c.id)}" data-newsletter-period="tarde">Newsletter da tarde</button></div></article>`).join('');
  }catch(e){showNewsletterLogin('Não foi possível carregar o painel Newsletter.')}
}
openNewsletter?.addEventListener('click',()=>{clearInterval(refreshTimer);home.classList.remove('active');panel.classList.remove('active');document.querySelector('#coversPanel')?.classList.remove('active');newsletterPanel.classList.add('active');getNewsletterToken()?loadNewsletterClients():showNewsletterLogin()});
backFromNewsletter?.addEventListener('click',()=>{newsletterPanel.classList.remove('active');home.classList.add('active')});
newsletterLoginBtn?.addEventListener('click',async()=>{newsletterLoginBtn.disabled=true;newsletterLoginError.textContent='';try{const r=await fetch('/api/newsletter/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:newsletterPassword.value})});const d=await r.json().catch(()=>({}));if(!r.ok){newsletterLoginError.textContent=d.error||'Não foi possível entrar.';return}setNewsletterToken(d.token);await loadNewsletterClients()}catch(e){newsletterLoginError.textContent='Não foi possível entrar agora.'}finally{newsletterLoginBtn.disabled=false}});
newsletterPassword?.addEventListener('keydown',e=>{if(e.key==='Enter')newsletterLoginBtn?.click()});
newsletterClientGrid?.addEventListener('click',async e=>{const b=e.target.closest('[data-newsletter-client]');if(!b)return;b.disabled=true;const old=b.textContent;b.textContent='Gerando...';try{const r=await fetch(`/api/newsletter/${encodeURIComponent(b.dataset.newsletterClient)}/${encodeURIComponent(b.dataset.newsletterPeriod)}`,{headers:newsletterHeaders()});if(r.status===401){setNewsletterToken('');showNewsletterLogin('Sua sessão expirou. Digite a senha novamente.');return}const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Não foi possível gerar a newsletter.');moduleBulletinTitle.textContent=`Newsletter • ${d.clientName}`;moduleBulletinGenerated.textContent=`${d.count||0} matéria(s)`;moduleBulletinText.value=d.text||'';moduleBulletinModal.hidden=false}catch(err){alert(err.message||'Não foi possível gerar a newsletter.')}finally{b.disabled=false;b.textContent=old}});


// Fontes cadastradas por painel, derivadas da configuração do servidor.
function renderHomeSources(){
  if(!home || !config.panelSources) return;
  document.getElementById('homePanelSources')?.remove();
  const section=document.createElement('section');
  section.id='homePanelSources';
  section.style.cssText='margin:24px auto;max-width:1100px;width:100%;text-align:left;';
  const heading=document.createElement('h2');
  heading.textContent='Fontes monitoradas por painel';
  section.append(heading);
  const intro=document.createElement('p');
  intro.textContent='Consulte os veículos cadastrados em cada painel. A coleta depende da disponibilidade e indexação das matérias.';
  section.append(intro);
  const descriptions={stf:'STF, CNJ e ministros',stj:'STJ, ministros, CJF e TSE',geral:'Principais notícias do Brasil e do mundo',judiciario:'Notícias do Poder Judiciário',saude:'Saúde, medicina, SUS, Anvisa e planos de saúde'};
  const names={stf:'STF',stj:'STJ',geral:'Giro de Notícias',judiciario:'Judiciário',saude:'Saúde'};
  for(const key of Object.keys(names)){
    const sources=[...(config.panelSources[key]||[])].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    const details=document.createElement('details');
    details.style.cssText='border:1px solid currentColor;border-radius:10px;padding:12px 16px;margin:10px 0;';
    const summary=document.createElement('summary');
    summary.style.cssText='cursor:pointer;font-weight:600;';
    summary.textContent=`${names[key]} — ${sources.length} veículos cadastrados`;
    const desc=document.createElement('p'); desc.textContent=descriptions[key];
    const ul=document.createElement('ul');
    ul.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px 20px;padding-left:20px;';
    for(const source of sources){
      const li=document.createElement('li'); const link=document.createElement('a');
      link.textContent=source.name; link.href=source.url; link.target='_blank'; link.rel='noopener noreferrer';
      link.style.color='inherit'; li.append(link); ul.append(li);
    }
    details.append(summary,desc,ul); section.append(details);
  }
  home.append(section);
}

function clientState(){
  const key=currentModule;
  if(!clientStates.has(key)){
    let saved={}; try{saved=JSON.parse(localStorage.getItem('client-tools:'+key))||{};}catch{}
    clientStates.set(key,{favorites:saved.favorites||{},read:saved.read||[],selected:[],selection:{}});
  }
  return clientStates.get(key);
}
function saveClient(){const s=clientState();try{localStorage.setItem('client-tools:'+currentModule,JSON.stringify({favorites:s.favorites,read:s.read}));}catch{}}
function tally(items,fn){const counts=new Map();for(const n of items)for(const k of fn(n))if(k)counts.set(k,(counts.get(k)||0)+1);return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,10);}
function ranking(title,rows){return `<h3>${title}</h3>${rows.length?rows.map(([k,v])=>`<div style="margin:8px 0">${escapeHtml(k)} — ${v}<div style="height:6px;background:currentColor;opacity:.45;width:${100*v/rows[0][1]}%"></div></div>`).join(''):'<p>Sem dados disponíveis.</p>'}`;}
function refreshDashboard(){
 if(!currentModule)return;
 if(dashboard.contains(document.activeElement)&&['clientAdvanced','clientNewsFilter','clientActions'].includes(document.activeElement.id))return;
 const s=clientState(), items=dashboardItems, today=new Date().toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'});
 const todays=items.filter(n=>n.publishedAt&&new Date(n.publishedAt).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})===today);
 const tabs=['Visão geral','Notícias','Favoritos','Estatísticas','Boletins','Fontes','Status'];
 const btn=(label,action)=>`<button type="button" class="filter" data-tool="${action}">${label}</button>`;
 const chosen=Object.values(s.selection);
 let body='';
 if(dashboardTab==='Visão geral'||dashboardTab==='Estatísticas'){
 body=`<p>Dados das matérias retornadas pela consulta atual (não representam histórico completo).</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px">${[['Hoje',todays.length],['Novas',items.filter(n=>dashboardLatest.has(newsKey(n))).length],['Não lidas',items.filter(n=>!s.read.includes(newsKey(n))).length],['Favoritas',Object.keys(s.favorites).length]].map(([k,v])=>`<article class="news-card"><strong>${k}</strong><h2>${v}</h2></article>`).join('')}</div>`+ranking('Veículos',tally(items,n=>[n.source]))+ranking('Assuntos em alta (etiquetas)',tally(items,n=>n.tags||[]))+ranking('Publicações por horário',tally(todays,n=>[new Date(n.publishedAt).toLocaleTimeString('pt-BR',{hour:'2-digit',timeZone:'America/Sao_Paulo'})+'h']));
 if(['stf','stj'].includes(currentModule))body+=ranking('Ministros mencionados',tally(items,n=>(currentModule==='stj'?config.stjMinisters:config.ministers).filter(m=>(n.title+' '+(n.summary||'')+' '+(n.tags||[]).join(' ')).toLowerCase().includes(m.name.toLowerCase())).map(m=>m.name)));
 }else if(dashboardTab==='Fontes'){
 body=`<h3>Fontes cadastradas</h3><p>${(config.panelSources?.[currentModule]||[]).length} veículos</p><ul>${(config.panelSources?.[currentModule]||[]).map(n=>`<li><a href="${escapeHtml(n.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(n.name)}</a></li>`).join('')}</ul>`;
 }else if(dashboardTab==='Status')body='<p id="clientStatus">Consultando status da coleta…</p>';
 else if(dashboardTab==='Boletins')body=`<h3>Boletim — ${escapeHtml(labels[currentModule][0])}</h3><p>${chosen.length} matérias selecionadas</p><div style="white-space:pre-wrap">${escapeHtml(clientText(chosen))}</div>`;
 else body=`<div style="display:flex;align-items:end;flex-wrap:wrap;gap:12px"><label style="display:grid;gap:5px;flex:1;min-width:180px;font-weight:600">Filtrar notícias<select id="clientNewsFilter" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d9dce1;border-radius:10px;background:#fff;color:inherit;font:inherit">${['Todas','Novas','Não lidas','Prioritárias','Semelhantes'].map(f=>`<option value="${f}" ${dashboardFilter===f?'selected':''}>${f==='Todas'?'Todas as notícias':f==='Novas'?'Novas notícias':f}</option>`).join('')}</select></label>${btn(s.advancedOpen?'Busca avançada ▴':'Busca avançada ▾'+(s.advanced?' (ativa)':''),'advanced:toggle')}</div>${s.advancedOpen?`<div style="margin:12px 0;padding:12px;border:1px solid #e0e2e6;border-radius:12px;display:grid;gap:8px"><label for="clientAdvanced" style="font-weight:600">Palavras-chave</label><input id="clientAdvanced" style="box-sizing:border-box;width:100%;min-width:0;padding:12px;border:1px solid #d9dce1;border-radius:10px;font:inherit;color:inherit;background:#fff" placeholder="Ex.: STJ, julgamento, decisão" value="${escapeHtml(s.advancedDraft??s.advanced??'')}"><small>Separe os termos por vírgula. Todos os termos devem aparecer na matéria.</small><div class="actions" style="flex-wrap:wrap">${btn('Limpar','advanced:clear')}${btn('Aplicar filtros','advanced:apply')}</div></div>`:''}`;
 dashboard.innerHTML=`<h2>Central de monitoramento — ${escapeHtml(labels[currentModule][0])}</h2><div class="actions" style="display:flex;flex-wrap:wrap;gap:6px">${tabs.map(t=>`<button class="filter ${t===dashboardTab?'active':''}" data-tool="tab:${t}">${t}</button>`).join('')}</div><article class="news-card">${body}${['Notícias','Favoritos','Boletins'].includes(dashboardTab)?`<div style="display:flex;align-items:center;flex-wrap:wrap;gap:12px;border-top:1px solid #e0e2e6;margin-top:14px;padding-top:12px">${dashboardTab!=='Boletins'?'<label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="clientSelectVisible" style="width:16px;height:16px;accent-color:#141d29">Selecionar visíveis</label>':''}<span style="margin-left:auto;font-size:.9em;color:#74777c">${chosen.length} selecionadas</span><select id="clientActions" aria-label="Ações das notícias selecionadas" style="max-width:100%;padding:9px 12px;border:1px solid #d9dce1;border-radius:10px;background:#fff;color:inherit;font:inherit" ${chosen.length?'':'disabled'}><option value="">Ações</option><option value="copy">Copiar selecionadas</option><option value="whatsapp">Enviar pelo WhatsApp</option><option value="csv">Exportar Excel (CSV)</option><option value="pdf">PDF / imprimir</option><option value="clear">Limpar seleção</option></select></div>`:''}</article>`;
 const show=['Notícias','Favoritos'].includes(dashboardTab); list.style.display=show?'':'none';
 let visible=dashboardTab==='Favoritos'?Object.values(s.favorites):items;
 if(dashboardFilter==='Novas')visible=visible.filter(n=>dashboardLatest.has(newsKey(n)));
 if(dashboardFilter==='Não lidas')visible=visible.filter(n=>!s.read.includes(newsKey(n)));
 if(dashboardFilter==='Prioritárias')visible=visible.filter(n=>/urgente|exclusiv|liminar|decisão|alerta/i.test(n.title));
 if(dashboardFilter==='Semelhantes'){const norm=n=>String(n.title).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/\b\w{4,}\b/g)||[];const similar=(a,b)=>{const x=new Set(norm(a)),y=new Set(norm(b));return x.size>0&&[...x].filter(k=>y.has(k)).length/new Set([...x,...y]).size>=.45;};visible=visible.filter((n,i,a)=>a.some((m,j)=>i!==j&&similar(n,m)));}
 if(s.advanced)visible=visible.filter(n=>s.advanced.toLowerCase().split(',').map(t=>t.trim()).filter(Boolean).every(t=>(n.title+' '+n.source+' '+(n.summary||'')).toLowerCase().includes(t)));
 render(visible,dashboardLatest);
 const selectVisible=dashboard.querySelector('#clientSelectVisible');if(selectVisible){const count=visible.filter(n=>Object.prototype.hasOwnProperty.call(s.selection,newsKey(n))).length;selectVisible.checked=visible.length>0&&count===visible.length;selectVisible.indeterminate=count>0&&count<visible.length;selectVisible.disabled=!visible.length;}
 if(dashboardTab==='Status'){const key=currentModule;fetch('/api/status').then(r=>r.json()).then(d=>{const el=document.querySelector('#clientStatus');if(!el||key!==currentModule)return;const v=d.modules?.[key];el.textContent=v?`Última tentativa: ${brDate(v.lastAttempt)} | ${v.ok?'Coleta concluída':'Sem confirmação de sucesso'} | ${v.count} matérias | ${v.error||'Sem erro registrado'}`:'Diagnóstico de coleta não disponível para este painel.';}).catch(()=>{const el=document.querySelector('#clientStatus');if(el)el.textContent='Não foi possível consultar o status.';});}
}
function clientText(items){return items.map(n=>`${n.source} | ${n.title}\n${n.url||''}`).join('\n\n');}
function downloadClient(text,type,name){const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
dashboard.addEventListener('input',e=>{if(e.target.id==='clientAdvanced'&&currentModule)clientState().advancedDraft=e.target.value;});
dashboard.addEventListener('keydown',e=>{if(e.target.id==='clientAdvanced'&&e.key==='Enter'&&currentModule){e.preventDefault();const s=clientState();s.advanced=e.target.value.trim();s.advancedDraft=s.advanced;s.advancedOpen=false;e.target.blur();refreshDashboard();}});
dashboard.addEventListener('change',e=>{if(!currentModule)return;const t=e.target;if(t.id==='clientNewsFilter'){dashboardFilter=t.value;t.blur();refreshDashboard();}else if(t.id==='clientActions'){const action=t.value;t.value='';t.blur();if(action)runClientTool(action);}else if(t.id==='clientSelectVisible'){const s=clientState();for(const n of list._items||[]){const k=newsKey(n);if(t.checked)s.selection[k]=n;else delete s.selection[k];}s.selected=Object.keys(s.selection);refreshDashboard();}});
dashboard.addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b&&currentModule)runClientTool(b.dataset.tool);});
async function runClientTool(a){if(!currentModule)return;const s=clientState();if(a.startsWith('tab:')){dashboardTab=a.slice(4);dashboardFilter='Todas';}else if(a.startsWith('filter:'))dashboardFilter=a.slice(7);else if(a==='advanced:toggle'){s.advancedOpen=!s.advancedOpen;}else if(a==='advanced:clear'){s.advanced='';s.advancedDraft='';}else if(a==='advanced:apply'){s.advanced=String(s.advancedDraft??s.advanced??'').trim();s.advancedDraft=s.advanced;s.advancedOpen=false;}else if(a==='select'){for(const n of (list._items||[])){s.selection[newsKey(n)]=n;}s.selected=Object.keys(s.selection);}else if(a==='clear'){s.selection={};s.selected=[];}else{const items=Object.values(s.selection);if(!items.length){alert('Selecione notícias primeiro.');return;}if(a==='copy'){try{await navigator.clipboard.writeText(clientText(items));}catch{alert('Não foi possível copiar.');}}if(a==='whatsapp')window.open('https://wa.me/?text='+encodeURIComponent(clientText(items)),'_blank','noopener');if(a==='csv'){const cell=v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';downloadClient('\ufeff'+[['Veículo','Título','Data','Link'],...items.map(n=>[n.source,n.title,brDate(n.publishedAt),n.url])].map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8',currentModule+'-clipping.csv');}if(a==='pdf'){const w=window.open('','_blank');if(!w){alert('Permita pop-ups para imprimir.');return;}w.document.write('<!doctype html><meta charset="utf-8"><title>Clipping</title><h1>'+escapeHtml(labels[currentModule][0])+'</h1>'+items.map(n=>'<article><h3>'+escapeHtml(n.title)+'</h3><p>'+escapeHtml(n.source)+' · '+escapeHtml(brDate(n.publishedAt))+'</p><p>'+escapeHtml(n.url)+'</p></article>').join(''));w.document.close();w.print();}}refreshDashboard();}
list.addEventListener('change',e=>{if(!e.target.matches('[data-select]'))return;const n=list._items?.[Number(e.target.dataset.select)];if(!n)return;const s=clientState(),k=newsKey(n);if(e.target.checked)s.selection[k]=n;else delete s.selection[k];s.selected=Object.keys(s.selection);refreshDashboard();});
list.addEventListener('click',e=>{const b=e.target.closest('[data-client-action]');if(!b)return;const n=list._items?.[Number(b.dataset.index)];if(!n)return;const s=clientState(),k=newsKey(n);if(b.dataset.clientAction==='favorite'){if(s.favorites[k])delete s.favorites[k];else s.favorites[k]=n;}else{s.read=s.read.includes(k)?s.read.filter(x=>x!==k):[...s.read,k];}saveClient();refreshDashboard();});
