/* StockLab v1.7 - cenário fictício para continuidade de projeto. */
(() => {
  'use strict';
  const KEY = 'stocklab.demo.v14';
  const USERS_KEY = 'stocklab.users.v1';
  const SESSION_KEY = 'stocklab.session';

  // >>> TROQUE A SENHA AQUI <<<
  const SENHA_EXCLUSAO = 'troque-esta-senha'; // pedida ao excluir um produto

  /* Contas criadas na primeira vez que o sistema abre (podem ter a senha trocada no "Meu perfil") */
  const DEFAULT_USERS = [
    { username: 'admin', name: 'Administrador', role: 'admin', password: 'admin123' },
    { username: 'funcionario', name: 'Funcionário', role: 'funcionario', password: 'func123' }
  ];

  /* ---------- Níveis de acesso ---------- */
  const ROLE_LABELS = { admin: 'Administrador', funcionario: 'Funcionário' };
  const PERMISSIONS = {
    admin: ['product:create', 'product:edit', 'product:delete', 'movement:create', 'finance:view', 'data:export', 'data:reset'],
    funcionario: ['movement:create']
  };
  const PERM_LABELS = [
    ['product:create', 'Cadastrar produtos'],
    ['product:edit', 'Alterar produtos'],
    ['product:delete', 'Excluir produtos'],
    ['movement:create', 'Registrar entradas e saídas'],
    ['finance:view', 'Ver o valor em estoque'],
    ['data:export', 'Exportar CSV'],
    ['data:reset', 'Restaurar dados']
  ];
  let users = [];
  let currentUser = null;
  let role = null;
  const can = action => PERMISSIONS[role]?.includes(action) ?? false;

  /* ---------- Senhas: guardamos só o hash, nunca a senha ---------- */
  async function hashPassword(username, password){
    const text = `stocklab:${String(username).toLowerCase()}:${password}`;
    if(globalThis.crypto?.subtle){
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // alternativa simples para navegadores sem suporte (contexto não seguro)
    let h = 5381;
    for(const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
    return 'fb' + h.toString(16);
  }
  function loadUsers(){
    try {
      const saved = JSON.parse(localStorage.getItem(USERS_KEY));
      if(Array.isArray(saved) && saved.length && saved.every(u => u.username && u.hash && PERMISSIONS[u.role])) return saved;
    } catch {}
    return null;
  }
  const saveUsers = () => { try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch { notify('Não foi possível salvar as contas neste navegador.'); } };
  async function seedUsers(){
    const list = [];
    for(const u of DEFAULT_USERS) list.push({ username: u.username, name: u.name, role: u.role, hash: await hashPassword(u.username, u.password) });
    users = list;
    saveUsers();
    return list;
  }
  const initials = name => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if(!parts.length) return '?';
    return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  };

  const initialData = () => ({
    products: [
      {id:1,name:'Notebook Slim 14',sku:'INF-101',category:'Informática',price:2899.90,stock:7},
      {id:2,name:'Mouse sem fio Pro',sku:'ACE-202',category:'Acessórios',price:89.90,stock:3},
      {id:3,name:'Teclado compacto',sku:'ACE-203',category:'Acessórios',price:159.90,stock:12},
      {id:4,name:'Caderno executivo A5',sku:'ESC-104',category:'Escritório',price:27.50,stock:4},
      {id:5,name:'Monitor LED 24',sku:'INF-105',category:'Informática',price:829.00,stock:2},
      {id:6,name:'Caneta gel azul',sku:'ESC-106',category:'Escritório',price:7.90,stock:28},
      {id:7,name:'Hub USB-C',sku:'ACE-207',category:'Acessórios',price:119.00,stock:5},
      {id:8,name:'Webcam Full HD',sku:'INF-108',category:'Informática',price:249.00,stock:0}
    ],
    movements:[
      {id:1,product:'Mouse sem fio Pro',type:'saida',quantity:2,note:'Venda balcão',date:'2026-11-18T10:05:00'},
      {id:2,product:'Caneta gel azul',type:'entrada',quantity:12,note:'Reposição',date:'2026-11-18T11:20:00'},
      {id:3,product:'Monitor LED 24',type:'saida',quantity:1,note:'Pedido 387',date:'2026-11-19T14:40:00'}
    ]
  });
  const $ = id => document.getElementById(id);
  const money = n => Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const number = n => Number(n).toLocaleString('pt-BR');
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  let data;
  try { const saved = JSON.parse(localStorage.getItem(KEY)); data = saved?.products && saved?.movements ? saved : initialData(); }
  catch { data = initialData(); }
  const persist = () => {try {localStorage.setItem(KEY,JSON.stringify(data));}catch {notify('O navegador não conseguiu salvar os dados localmente.');}};
  let currentTab='inicio';
  let notificationTimer;
  function notify(message) { const el=$('toast'); el.textContent=message; el.classList.add('visible'); clearTimeout(notificationTimer); notificationTimer=setTimeout(()=>el.classList.remove('visible'),3500); }
  const deny = () => notify('Você não tem permissão para esta ação.');

  /* Mostra/esconde os elementos marcados com data-perm="..." no HTML e atualiza o topo */
  function applyRole(){
    document.querySelectorAll('[data-perm]').forEach(el => { el.style.display = can(el.dataset.perm) ? '' : 'none'; });
    const th = $('th-actions');
    if(th) th.style.display = (can('product:edit') || can('product:delete')) ? '' : 'none';
    const btn = $('role-btn');
    if(btn){ btn.textContent = 'Sair'; btn.title = 'Sair da conta'; }
    const av = document.querySelector('.topbar .avatar');
    if(av && currentUser){ av.textContent = initials(currentUser.name); av.title = `${currentUser.name} · abrir Meu perfil`; }
  }

  function tab(name){
    currentTab=name;
    for(const b of document.querySelectorAll('.nav-link')) b.classList.toggle('active',b.dataset.tab===name);
    for(const s of document.querySelectorAll('.tab-content')) s.classList.toggle('hidden',s.id!==`tab-${name}`);
    const titles={inicio:['Visão geral','Visão geral do estoque','Acompanhe os produtos, o saldo disponível e as últimas movimentações.'],produtos:['Produtos','Catálogo de produtos','Cadastre e mantenha as informações dos itens comercializados.'],movimentacoes:['Movimentações','Entradas e saídas','Consulte o histórico de movimentações e registre novas operações.'],perfil:['Meu perfil','Configurações do perfil','Atualize seus dados e a sua senha de acesso.'],sobre:['Sobre o sistema','Conheça o StockLab','Informações para a equipe responsável pela evolução desta solução.']};
    const [crumb,title,desc]=titles[name];
    $('crumb').textContent=crumb;$('page-title').textContent=title;$('page-description').textContent=desc;
    const heroActions = document.querySelector('.hero-actions');
    if(heroActions) heroActions.style.display = name==='perfil' ? 'none' : '';
    render();
    if(name==='perfil') fillProfile();
  }
  const status = p => p.stock===0 ? ['Sem estoque','zero'] : p.stock<5 ? ['Estoque baixo','low'] : ['Disponível','good'];
  function render(){
    $('metric-products').textContent=number(data.products.length);
    $('metric-units').textContent=number(data.products.reduce((sum,p)=>sum+p.stock,0));
    $('metric-value').textContent=money(data.products.reduce((sum,p)=>sum+p.price,0));
    $('metric-alerts').textContent=number(data.products.filter(p=>p.stock<5).length);
    const low=data.products.filter(p=>p.stock<5).sort((a,b)=>a.stock-b.stock);
    $('low-stock-list').innerHTML=low.length?low.map(p=>`<div class="item-row"><div><div class="item-name">${escape(p.name)}</div><div class="item-sub">${escape(p.sku)} · ${escape(p.category)}</div></div><span class="qty-tag">${number(p.stock)} unidade(s)</span></div>`).join(''):'<div class="empty">Nenhum produto em atenção neste momento.</div>';
    const latest=[...data.movements].reverse().slice(0,4);
    $('recent-movements').innerHTML=latest.length?latest.map(m=>`<div class="item-row"><div class="movement-meta"><span class="movement-type ${m.type==='saida'?'saida':''}">${m.type==='saida'?'↗':'↙'}</span><div><div class="item-name">${escape(m.product)}</div><div class="item-sub">${m.type==='saida'?'Saída':'Entrada'} · ${new Date(m.date).toLocaleDateString('pt-BR')}</div></div></div><strong>${m.type==='saida'?'-':'+'}${number(m.quantity)}</strong></div>`).join(''):'<div class="empty">Ainda não há movimentações registradas.</div>';
    renderProducts();renderMovements();applyRole();
  }
  function filtered(){ const query=$('search-input').value.trim(); const cat=$('category-filter').value; return data.products.filter(p=>(!cat||p.category===cat)&&(!query||p.name.includes(query)||p.sku.includes(query))); }
  function renderProducts(){
    const products=filtered();
    const canEdit=can('product:edit'), canDelete=can('product:delete');
    const cols=(canEdit||canDelete)?6:5;
    $('table-summary').textContent=`Exibindo ${products.length} de ${data.products.length} produto(s)`;
    $('product-table').innerHTML=products.length?products.map(p=>{
      const[s,c]=status(p);
      const actions=(canEdit||canDelete)
        ? `<td><div class="table-actions">${canEdit?`<button type="button" data-edit="${p.id}">Editar</button>`:''}${canDelete?`<button type="button" class="danger" data-remove="${p.id}">Excluir</button>`:''}</div></td>`
        : '';
      return `<tr><td><strong>${escape(p.name)}</strong><small>${escape(p.sku)}</small></td><td>${escape(p.category)}</td><td>${money(p.price)}</td><td>${number(p.stock)}</td><td><span class="state-badge ${c}">${s}</span></td>${actions}</tr>`;
    }).join(''):`<tr><td colspan="${cols}" style="text-align:center;padding:35px">Nenhum produto encontrado.</td></tr>`;
  }
  function renderMovements(){ $('movement-table').innerHTML=data.movements.length?[...data.movements].reverse().map(m=>`<tr><td>${new Date(m.date).toLocaleString('pt-BR')}</td><td><strong>${escape(m.product)}</strong></td><td><span class="state-badge ${m.type==='entrada'?'good':'low'}">${m.type==='entrada'?'Entrada':'Saída'}</span></td><td>${number(m.quantity)}</td><td>${escape(m.note||'—')}</td></tr>`).join(''):'<tr><td colspan="5">Nenhuma movimentação registrada.</td></tr>'; }
  function openProduct(id){
    if(!can(id ? 'product:edit' : 'product:create')) return deny();
    $('product-form').reset(); const p=data.products.find(x=>x.id===id);$('product-dialog-title').textContent=p?'Editar produto':'Novo produto';$('product-id').value=p?.id??'';$('input-name').value=p?.name??'';$('input-sku').value=p?.sku??'';$('input-category').value=p?.category??'Informática';$('input-price').value=p?.price??'';$('input-stock').value=p?.stock??'';$('product-dialog').showModal();
  }
  function saveProduct(event){
    event.preventDefault();
    const id=Number($('product-id').value);
    if(!can(id ? 'product:edit' : 'product:create')) return deny();
    const name=$('input-name').value.trim(),sku=$('input-sku').value.trim(),category=$('input-category').value,price=Number($('input-price').value),stock=Number($('input-stock').value);if(!name||!sku||!Number.isFinite(price)||!Number.isInteger(stock)||stock<0){notify('Revise os campos do produto.');return;}if(id){const p=data.products.find(x=>x.id===id);if(p){p.name=name;p.sku=sku;p.category=category;p.stock=stock;}}else{data.products.push({id:Math.max(0,...data.products.map(p=>p.id))+1,name,sku,category,price,stock});}persist();render();$('product-dialog').close();notify(id?'Produto atualizado.':'Produto cadastrado.');
  }

  /* ---------- Exclusão protegida por senha ---------- */
  let pendingDeleteId = null;

  function buildDeleteDialog(){
    const style = document.createElement('style');
    style.textContent = `
      #delete-dialog{border:none;border-radius:14px;padding:0;width:min(92vw,400px);box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:inherit}
      #delete-dialog::backdrop{background:rgba(15,15,30,.45)}
      #delete-dialog form{padding:24px;display:flex;flex-direction:column;gap:12px}
      #delete-dialog h3{margin:0;font-size:18px}
      #delete-dialog p{margin:0;font-size:14px;color:#555}
      #delete-dialog label{font-size:13px;font-weight:600}
      #delete-dialog input{padding:10px 12px;border:1px solid #cfd2dc;border-radius:8px;font-size:15px;width:100%;box-sizing:border-box;-webkit-text-security:disc;text-security:disc}
      #delete-dialog input:focus{outline:2px solid #6c5ce7;border-color:transparent}
      #delete-dialog .delete-error{color:#c0392b;font-size:13px;min-height:18px}
      #delete-dialog .delete-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:6px}
      #delete-dialog button{padding:9px 16px;border-radius:8px;border:1px solid #cfd2dc;background:#fff;cursor:pointer;font-size:14px;font-weight:600}
      #delete-dialog button.confirm{background:#c0392b;border-color:#c0392b;color:#fff}
    `;
    document.head.appendChild(style);

    const dlg = document.createElement('dialog');
    dlg.id = 'delete-dialog';
    dlg.innerHTML = `
      <form id="delete-form" autocomplete="off">
        <h3>Excluir produto</h3>
        <p id="delete-message"></p>
        <label for="delete-password">Senha de autorização</label>
        <input type="text" id="delete-password" autocomplete="off" data-1p-ignore data-lpignore="true" required>
        <div class="delete-error" id="delete-error" role="alert"></div>
        <div class="delete-actions">
          <button type="button" id="delete-cancel">Cancelar</button>
          <button type="submit" class="confirm">Excluir</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);

    $('delete-cancel').addEventListener('click', () => dlg.close());
    $('delete-form').addEventListener('submit', confirmDelete);
    dlg.addEventListener('close', () => { pendingDeleteId = null; $('delete-password').value = ''; });
    return dlg;
  }

  const deleteDialog = buildDeleteDialog();

  function removeProduct(id){
    if(!can('product:delete')) return deny();
    const p = data.products.find(x => x.id === id);
    if(!p) return;
    pendingDeleteId = id;
    $('delete-message').textContent = `Para excluir "${p.name}", digite a senha de autorização.`;
    $('delete-password').value = '';
    $('delete-error').textContent = '';
    deleteDialog.showModal();
    $('delete-password').focus();
  }

  function confirmDelete(event){
    event.preventDefault();
    if(!can('product:delete')) return deny();
    if($('delete-password').value !== SENHA_EXCLUSAO){
      $('delete-error').textContent = 'Senha incorreta. O produto não foi excluído.';
      $('delete-password').value = '';
      $('delete-password').focus();
      return;
    }
    data.products = data.products.filter(p => p.id !== pendingDeleteId);
    persist();
    render();
    deleteDialog.close();
    notify('Produto excluído.');
  }
  /* -------------------------------------------------- */

  /* ---------- Tela de login ---------- */
  function buildLoginScreen(){
    const style = document.createElement('style');
    style.textContent = `
      #login-screen{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:linear-gradient(135deg,#f4f2ff,#e6ebf7);padding:20px;font-family:inherit}
      #login-screen .login-card{background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(40,30,120,.18);padding:32px;width:min(100%,380px);display:flex;flex-direction:column;gap:14px}
      #login-screen h1{margin:0;font-size:26px}
      #login-screen p{margin:0;font-size:14px;color:#555}
      #login-screen label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
      #login-screen input{padding:11px 12px;border:1px solid #cfd2dc;border-radius:8px;font-size:15px;width:100%;box-sizing:border-box}
      #login-screen input:focus{outline:2px solid #6c5ce7;border-color:transparent}
      #login-screen .secret{-webkit-text-security:disc;text-security:disc}
      #login-screen .login-error{color:#c0392b;font-size:13px;min-height:18px}
      #login-screen .login-btn{padding:12px 16px;border-radius:8px;border:none;background:#6c5ce7;color:#fff;font-size:15px;font-weight:600;cursor:pointer}
      #login-screen .login-btn:disabled{opacity:.6;cursor:wait}
      #login-screen .login-hint{background:#f4f5f8;border-radius:8px;padding:10px 12px;font-size:12px;color:#555;line-height:1.5}
    `;
    document.head.appendChild(style);

    const screen = document.createElement('div');
    screen.id = 'login-screen';
    screen.innerHTML = `
      <form class="login-card" id="login-form" autocomplete="off">
        <h1>StockLab</h1>
        <p>Entre para acessar o painel de estoque.</p>
        <label>Usuário<input type="text" id="login-user" autocomplete="off" data-1p-ignore data-lpignore="true" required></label>
        <label>Senha<input type="text" class="secret" id="login-password" autocomplete="off" data-1p-ignore data-lpignore="true" required></label>
        <div class="login-error" id="login-error" role="alert"></div>
        <button type="submit" class="login-btn" id="login-submit">Entrar</button>
        <div class="login-hint"><b>Contas de demonstração</b><br>Administrador: admin / admin123<br>Funcionário: funcionario / func123</div>
      </form>`;
    document.body.appendChild(screen);
    $('login-form').addEventListener('submit', handleLogin);
    return screen;
  }

  const loginScreen = buildLoginScreen();
  const setAppLocked = locked => { const layout = document.querySelector('.layout'); if(layout) layout.inert = locked; };

  function showLogin(){
    $('login-user').value = '';
    $('login-password').value = '';
    $('login-error').textContent = '';
    loginScreen.style.display = 'flex';
    setAppLocked(true);
    $('login-user').focus();
  }

  async function handleLogin(event){
    event.preventDefault();
    const username = $('login-user').value.trim().toLowerCase();
    const password = $('login-password').value;
    const btn = $('login-submit');
    btn.disabled = true;
    try {
      const user = users.find(u => u.username === username);
      const ok = user && user.hash === await hashPassword(user.username, password);
      if(!ok){
        $('login-error').textContent = 'Usuário ou senha incorretos.';
        $('login-password').value = '';
        $('login-password').focus();
        return;
      }
      startSession(user);
    } finally { btn.disabled = false; }
  }

  function startSession(user){
    currentUser = user;
    role = user.role;
    try { sessionStorage.setItem(SESSION_KEY, user.username); } catch {}
    loginScreen.style.display = 'none';
    setAppLocked(false);
    tab('inicio');
    notify(`Bem-vindo(a), ${user.name}!`);
  }

  function logout(){
    currentUser = null;
    role = null;
    try { sessionStorage.removeItem(SESSION_KEY); } catch {}
    applyRole();
    showLogin();
  }
  /* ----------------------------------- */

  /* ---------- Tela Meu perfil ---------- */
  function buildProfileTab(){
    const style = document.createElement('style');
    style.textContent = `
      #tab-perfil .profile-panel{padding:24px;display:grid;gap:30px;max-width:720px}
      #tab-perfil .profile-head{display:flex;align-items:center;gap:16px}
      #tab-perfil .profile-avatar{width:56px;height:56px;border-radius:50%;background:#ece9ff;color:#5b4bd6;display:grid;place-items:center;font-weight:700;font-size:18px;flex:none}
      #tab-perfil .profile-head h2,#tab-perfil .profile-head p{margin:0}
      #tab-perfil .profile-form{display:flex;flex-direction:column;gap:12px}
      #tab-perfil .profile-form h3{margin:0}
      #tab-perfil .profile-form label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
      #tab-perfil .profile-form input{padding:10px 12px;border:1px solid #cfd2dc;border-radius:8px;font-size:15px}
      #tab-perfil .profile-form input:disabled{background:#f4f5f8;color:#777}
      #tab-perfil .profile-form .button{align-self:flex-start}
      #tab-perfil .secret{-webkit-text-security:disc;text-security:disc}
      #tab-perfil .profile-error{color:#c0392b;font-size:13px;min-height:18px}
      #tab-perfil .perm-list{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:14px}
      #tab-perfil .perm-list .ok{color:#1e7a46}
      #tab-perfil .perm-list .no{color:#999}
    `;
    document.head.appendChild(style);

    const navBtn = document.createElement('button');
    navBtn.className = 'nav-link';
    navBtn.dataset.tab = 'perfil';
    navBtn.innerHTML = '<span>☺</span> Meu perfil';
    navBtn.addEventListener('click', () => tab('perfil'));
    const sobreBtn = document.querySelector('.nav-link[data-tab="sobre"]');
    if(sobreBtn) sobreBtn.before(navBtn); else document.querySelector('.navigation')?.appendChild(navBtn);

    const section = document.createElement('section');
    section.className = 'tab-content hidden';
    section.id = 'tab-perfil';
    section.innerHTML = `
      <div class="panel profile-panel">
        <div class="profile-head">
          <span class="profile-avatar" id="profile-avatar">?</span>
          <div><h2 id="profile-title"></h2><p id="profile-sub"></p></div>
        </div>
        <form class="profile-form" id="profile-form" autocomplete="off">
          <h3>Dados da conta</h3>
          <label>Nome de exibição<input id="profile-name" maxlength="40" required autocomplete="off"></label>
          <label>Usuário<input id="profile-username" disabled></label>
          <label>Perfil de acesso<input id="profile-role" disabled></label>
          <button type="submit" class="button primary">Salvar alterações</button>
        </form>
        <form class="profile-form" id="password-form" autocomplete="off">
          <h3>Alterar senha</h3>
          <label>Senha atual<input type="text" class="secret" id="pw-current" autocomplete="off" data-1p-ignore data-lpignore="true"></label>
          <label>Nova senha (mínimo 6 caracteres)<input type="text" class="secret" id="pw-new" autocomplete="off" data-1p-ignore data-lpignore="true"></label>
          <label>Confirmar nova senha<input type="text" class="secret" id="pw-confirm" autocomplete="off" data-1p-ignore data-lpignore="true"></label>
          <div class="profile-error" id="pw-error" role="alert"></div>
          <button type="submit" class="button primary">Alterar senha</button>
        </form>
        <div class="profile-form">
          <h3>O que o seu perfil pode fazer</h3>
          <ul class="perm-list" id="perm-list"></ul>
        </div>
      </div>`;
    const main = document.querySelector('main.main');
    const footer = main?.querySelector('footer');
    if(footer) main.insertBefore(section, footer); else main?.appendChild(section);

    $('profile-form').addEventListener('submit', saveProfile);
    $('password-form').addEventListener('submit', changePassword);
  }

  function fillProfile(){
    if(!currentUser) return;
    $('profile-avatar').textContent = initials(currentUser.name);
    $('profile-title').textContent = currentUser.name;
    $('profile-sub').textContent = `${ROLE_LABELS[role]} · @${currentUser.username}`;
    $('profile-name').value = currentUser.name;
    $('profile-username').value = currentUser.username;
    $('profile-role').value = ROLE_LABELS[role];
    $('pw-current').value = '';
    $('pw-new').value = '';
    $('pw-confirm').value = '';
    $('pw-error').textContent = '';
    $('perm-list').innerHTML = '<li class="ok">✓ Visualizar produtos e alertas de estoque</li>' +
      PERM_LABELS.map(([perm, label]) => `<li class="${can(perm) ? 'ok' : 'no'}">${can(perm) ? '✓' : '✕'} ${label}</li>`).join('');
  }

  function saveProfile(event){
    event.preventDefault();
    if(!currentUser) return;
    const name = $('profile-name').value.trim();
    if(name.length < 2){ notify('Digite um nome com pelo menos 2 caracteres.'); return; }
    currentUser.name = name;
    saveUsers();
    applyRole();
    fillProfile();
    notify('Perfil atualizado.');
  }

  async function changePassword(event){
    event.preventDefault();
    if(!currentUser) return;
    const err = $('pw-error');
    const current = $('pw-current').value, next = $('pw-new').value, confirmation = $('pw-confirm').value;
    err.textContent = '';
    if(!current || !next || !confirmation){ err.textContent = 'Preencha os três campos.'; return; }
    if(await hashPassword(currentUser.username, current) !== currentUser.hash){ err.textContent = 'A senha atual está incorreta.'; return; }
    if(next.length < 6){ err.textContent = 'A nova senha precisa ter pelo menos 6 caracteres.'; return; }
    if(next !== confirmation){ err.textContent = 'A confirmação não é igual à nova senha.'; return; }
    if(next === current){ err.textContent = 'A nova senha deve ser diferente da atual.'; return; }
    currentUser.hash = await hashPassword(currentUser.username, next);
    saveUsers();
    $('pw-current').value = '';
    $('pw-new').value = '';
    $('pw-confirm').value = '';
    notify('Senha alterada com sucesso.');
  }
  /* ------------------------------------ */

  function openMovement(){if(!can('movement:create')) return deny();if(!data.products.length){notify('Cadastre um produto antes de movimentar.');return;}$('movement-form').reset();$('move-product').innerHTML=data.products.map(p=>`<option value="${p.id}">${escape(p.name)} · ${escape(p.sku)}</option>`).join('');$('movement-dialog').showModal();}
  function saveMovement(event){
    event.preventDefault();
    if(!can('movement:create')) return deny();
    const id=Number($('move-product').value),type=$('move-type').value,quantity=Number($('move-quantity').value),note=$('move-note').value.trim(),p=data.products.find(x=>x.id===id);
    if(!p||!Number.isInteger(quantity)||quantity<1){notify('Verifique os dados da movimentação.');return;}
    if(type==='saida'&&quantity>p.stock){notify('A quantidade solicitada supera o estoque disponível.');return;}
    if(type==='entrada') p.stock+=quantity;
    else p.stock-=quantity;
    data.movements.push({id:Math.max(0,...data.movements.map(m=>m.id))+1,product:p.name,type,quantity,note,date:new Date().toISOString()});
    persist();render();$('movement-dialog').close();notify('Movimentação registrada com sucesso.');
  }
  function exportCsv(){if(!can('data:export')) return deny();const header=['Código','Nome','Categoria','Preço','Estoque'];const lines=filtered().map(p=>[p.sku,p.name,p.category,p.price,p.stock]); const csv=[header,...lines].map(a=>a.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(';')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='stocklab-produtos.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);notify('Exportação concluída.');}

  buildProfileTab();
  document.querySelectorAll('.nav-link').forEach(b=>{ if(b.dataset.tab!=='perfil') b.addEventListener('click',()=>tab(b.dataset.tab)); });
  document.querySelectorAll('[data-open-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.openTab)));
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
  $('add-btn').addEventListener('click',()=>openProduct());$('product-form').addEventListener('submit',saveProduct);
  $('product-table').addEventListener('click',e=>{const edit=e.target.closest('[data-edit]'),remove=e.target.closest('[data-remove]');if(edit)openProduct(Number(edit.dataset.edit));if(remove)removeProduct(Number(remove.dataset.remove));});
  $('search-input').addEventListener('input',renderProducts);$('category-filter').addEventListener('change',renderProducts);
  $('move-btn').addEventListener('click',openMovement);$('movement-form').addEventListener('submit',saveMovement);
  $('export-btn').addEventListener('click',exportCsv);
  $('role-btn').addEventListener('click',logout);
  const avatarEl = document.querySelector('.topbar .avatar');
  if(avatarEl){
    avatarEl.style.cursor = 'pointer';
    avatarEl.tabIndex = 0;
    avatarEl.addEventListener('click',()=>{ if(currentUser) tab('perfil'); });
    avatarEl.addEventListener('keydown',e=>{ if(e.key==='Enter' && currentUser) tab('perfil'); });
  }
  $('reset-btn').addEventListener('click',()=>{if(!can('data:reset')) return deny();if(confirm('Restaurar os dados iniciais da demonstração? As alterações feitas neste navegador serão perdidas.')){data=initialData();persist();$('search-input').value='';$('category-filter').value='';render();notify('Dados da demonstração restaurados.');}});

  async function init(){
    users = loadUsers() || await seedUsers();
    let sessionUser = null;
    try { sessionUser = sessionStorage.getItem(SESSION_KEY); } catch {}
    const user = users.find(u => u.username === sessionUser);
    if(user){ currentUser = user; role = user.role; }
    render();
    if(!currentUser) showLogin();
  }
  init();
})();
