const API = 'http://localhost:3000/api';
let token = localStorage.getItem('mb_token') || null;
let user  = JSON.parse(localStorage.getItem('mb_user') || 'null');
let currentCat = '';
let editingId = null;
let categories = [];
let articles = [];
 
// ─── INIT ───────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  updateNav();
  await loadCategories();
  await loadArticles();
});
 
// ─── NAV ────────────────────────────────────────────────
function updateNav() {
  const loggedIn = !!token;
  document.getElementById('btn-auth').style.display   = loggedIn ? 'none' : '';
  document.getElementById('btn-new').style.display    = loggedIn ? '' : 'none';
  document.getElementById('btn-logout').style.display = loggedIn ? '' : 'none';
  document.getElementById('nav-user-name').textContent = user ? user.nome : '';
}
 
function logout() {
  token = null; user = null;
  localStorage.removeItem('mb_token');
  localStorage.removeItem('mb_user');
  updateNav();
  loadArticles();
  toast('Sessão terminada.', 'ok');
}
 
// ─── CATEGORIAS ──────────────────────────────────────────
async function loadCategories() {
  const res = await fetch(`${API}/categories`);
  const data = await res.json();
  categories = data.categorias || [];
 
  const bar = document.getElementById('filter-bar');
 
  bar.innerHTML = `<button class="pill active" data-cat="" onclick="filterBy('', this)">Todos</button>`;
 
  categories.forEach(c => {
    const b = document.createElement('button');
    b.className = 'pill';
    b.dataset.cat = c.id;
    b.textContent = c.nome;
    b.onclick = () => filterBy(c.id, b);
    bar.appendChild(b);
  });
 
  const myBtn = document.createElement('button');
  myBtn.className = 'pill right';
  myBtn.textContent = 'Meus Blogs';
  myBtn.onclick = () => showMyBlogs(myBtn);
  bar.appendChild(myBtn);
 
  // Sidebar
  const catList = document.getElementById('cat-list');
  catList.innerHTML = '';
  categories.forEach(c => {
    const row = document.createElement('div');
    row.className = 'cat-row';
    row.innerHTML = `<span class="cat-row-name">${c.nome}</span><span class="cat-row-count" id="cc-${c.id}">0</span>`;
    row.onclick = () => {
      const btn = document.querySelector(`[data-cat="${c.id}"]`);
      if (btn) filterBy(c.id, btn);
    };
    catList.appendChild(row);
  });
 
  const sel = document.getElementById('p-categoria');
  sel.innerHTML = categories.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
 
  document.getElementById('stat-cats').textContent = categories.length;
}
 
async function showMyBlogs(btn) {
  if (!user) {
    toast('Tens de estar logado para ver os teus blogs.', 'err');
    return;
  }
 
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
 
  // Vai buscar TODOS os artigos à API para garantir que não falta nenhum
  try {
    const res = await fetch(`${API}/articles`);
    const data = await res.json();
    const todos = data.artigos || [];
 
    // Compara como string para evitar erros de tipo (number vs string)
    const meus = todos.filter(a => String(a.autorId) === String(user.id));
    renderFeed(meus);
    updateStats(meus);
  } catch {
    toast('Erro ao carregar os teus blogs.', 'err');
  }
}
 
// ─── ARTIGOS ─────────────────────────────────────────────
async function loadArticles(catId = '') {
  const url = catId ? `${API}/articles?categoriaId=${catId}` : `${API}/articles`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    articles = data.artigos || [];
    renderFeed(articles);
    updateStats();
  } catch {
    document.getElementById('feed').innerHTML = `
      <div class="empty">
        <div class="empty-icon">⚡</div>
        <h3>API não encontrada</h3>
        <p>Certifica-te que o servidor está a correr:<br><code>npm start</code></p>
      </div>`;
  }
}
 
function updateStats(list) {
  const data = list || articles;
  document.getElementById('stat-total').textContent = data.length;
  // Conta por categoria
  categories.forEach(c => {
    const count = data.filter(a => a.categoriaId === c.id).length;
    const el = document.getElementById(`cc-${c.id}`);
    if (el) el.textContent = count;
  });
}
 
function renderFeed(list) {
  const feed = document.getElementById('feed');
  const label = document.getElementById('feed-label');
  label.textContent = `${list.length} post${list.length !== 1 ? 's' : ''}`;
 
  if (list.length === 0) {
    feed.innerHTML = `
      <div class="empty">
        <div class="empty-icon">✍️</div>
        <h3>Ainda não há posts aqui</h3>
        <p>Sê o primeiro a escrever!</p>
      </div>`;
    return;
  }
 
  feed.innerHTML = list.map(a => {
    const isOwner = user && a.autorId === user.id;
    const words = a.palavras || 0;
    const pct = Math.min(100, Math.round((words / 300) * 100));
    const avClass = `av-${hashStr(a.autorId || '') % 5}`;
    const initials = (a.autor?.nome || '?').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
    const date = new Date(a.createdAt).toLocaleDateString('pt-PT', {day:'numeric',month:'short',year:'numeric'});
 
    return `
    <div class="card" id="card-${a.id}">
      <div class="card-meta">
        <div class="avatar ${avClass}">${initials}</div>
        <span class="card-author">${escHtml(a.autor?.nome || 'Anónimo')}</span>
        <span class="card-date">· ${date}</span>
        <span class="cat-badge">${escHtml(a.categoria?.nome || '')}</span>
      </div>
      <h2>${escHtml(a.titulo)}</h2>
      <p class="card-excerpt">${escHtml(a.conteudo)}</p>
      <div class="card-footer">
        <div class="word-wrap">
          <div class="wc-bar-bg"><div class="wc-bar" style="width:${pct}%"></div></div>
          <span class="wc-text">${words} palavras</span>
        </div>
        ${isOwner ? `
        <div class="card-actions">
          <button class="btn btn-sm" onclick="openEdit('${a.id}')">Editar</button>
          <button class="btn btn-sm btn-danger" onclick="deleteArticle('${a.id}')">Apagar</button>
        </div>` : ''}
      </div>
    </div>`;
  }).join('');
}
 
// ─── FILTRO ───────────────────────────────────────────────
function filterBy(catId, btn) {
  currentCat = catId;
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  loadArticles(catId);
}
 
// ─── AUTH MODAL ───────────────────────────────────────────
let authMode = 'login';
 
function openAuth() {
  document.getElementById('overlay-auth').classList.add('show');
  switchTab('login');
}
 
function switchTab(mode) {
  authMode = mode;
  document.getElementById('form-login').style.display    = mode === 'login' ? '' : 'none';
  document.getElementById('form-register').style.display = mode === 'register' ? '' : 'none';
  document.getElementById('auth-title').textContent      = mode === 'login' ? 'Bem-vindo de volta' : 'Criar conta';
  document.getElementById('btn-auth-submit').textContent = mode === 'login' ? 'Entrar' : 'Criar conta';
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab')[mode === 'login' ? 0 : 1].classList.add('active');
}
 
async function submitAuth() {
  const btn = document.getElementById('btn-auth-submit');
  btn.innerHTML = '<span class="spinner"></span>';
  btn.disabled = true;
 
  try {
    let body, url;
    if (authMode === 'login') {
      url = `${API}/auth/login`;
      body = { email: document.getElementById('l-email').value, password: document.getElementById('l-pass').value };
    } else {
      url = `${API}/auth/register`;
      body = { nome: document.getElementById('r-nome').value, email: document.getElementById('r-email').value, password: document.getElementById('r-pass').value };
    }
 
    const res = await fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const data = await res.json();
 
    if (!res.ok) {
      toast(data.erro || (data.erros && data.erros.join(', ')) || 'Erro.', 'err');
      return;
    }
 
    token = data.token;
    user  = data.user;
    localStorage.setItem('mb_token', token);
    localStorage.setItem('mb_user', JSON.stringify(user));
    updateNav();
    closeModal('overlay-auth');
    loadArticles(currentCat);
    toast(`Olá, ${user.nome}! 👋`, 'ok');
  } finally {
    btn.innerHTML = authMode === 'login' ? 'Entrar' : 'Criar conta';
    btn.disabled = false;
  }
}
 
// ─── POST MODAL ───────────────────────────────────────────
function openNew() {
  editingId = null;
  document.getElementById('post-modal-title').textContent = 'Novo mini blog';
  document.getElementById('btn-post-submit').textContent  = 'Publicar';
  document.getElementById('p-titulo').value    = '';
  document.getElementById('p-conteudo').value  = '';
  updateWC();
  document.getElementById('overlay-post').classList.add('show');
}
 
function openEdit(id) {
  const a = articles.find(x => x.id === id);
  if (!a) return;
  editingId = id;
  document.getElementById('post-modal-title').textContent = 'Editar mini blog';
  document.getElementById('btn-post-submit').textContent  = 'Guardar alterações';
  document.getElementById('p-titulo').value   = a.titulo;
  document.getElementById('p-conteudo').value = a.conteudo;
  document.getElementById('p-categoria').value = a.categoriaId;
  updateWC();
  document.getElementById('overlay-post').classList.add('show');
}
 
async function submitPost() {
  const titulo      = document.getElementById('p-titulo').value.trim();
  const conteudo    = document.getElementById('p-conteudo').value.trim();
  const categoriaId = document.getElementById('p-categoria').value;
  if (!titulo || !conteudo) return toast('Preenche todos os campos.', 'err');
 
  const words = countWords(conteudo);
  if (words > 300) return toast(`Tens ${words} palavras. Máximo é 300.`, 'err');
 
  const btn = document.getElementById('btn-post-submit');
  btn.innerHTML = '<span class="spinner"></span>';
  btn.disabled = true;
 
  try {
    const url    = editingId ? `${API}/articles/${editingId}` : `${API}/articles`;
    const method = editingId ? 'PUT' : 'POST';
 
    const res = await fetch(url, {
      method, headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ titulo, conteudo, categoriaId })
    });
    const data = await res.json();
 
    if (!res.ok) return toast(data.erro || (data.erros && data.erros.join(', ')) || 'Erro.', 'err');
 
    closeModal('overlay-post');
    await loadArticles(currentCat);
    toast(editingId ? 'Artigo atualizado!' : 'Mini blog publicado! ✨', 'ok');
  } finally {
    btn.innerHTML = editingId ? 'Guardar alterações' : 'Publicar';
    btn.disabled = false;
  }
}
 
async function deleteArticle(id) {
  if (!confirm('Tens a certeza que queres apagar este artigo?')) return;
  const res = await fetch(`${API}/articles/${id}`, {
    method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
  });
  if (res.ok) {
    await loadArticles(currentCat);
    toast('Artigo apagado.', 'ok');
  } else {
    const data = await res.json();
    toast(data.erro || 'Erro ao apagar.', 'err');
  }
}
 
// ─── UTILS ────────────────────────────────────────────────
function closeModal(id) { document.getElementById(id).classList.remove('show'); }
 
function updateWC() {
  const words = countWords(document.getElementById('p-conteudo').value);
  const el = document.getElementById('wc-info');
  el.textContent = `${words} / 300 palavras`;
  el.className = 'wc-info' + (words > 300 ? ' over' : words > 250 ? ' warn' : '');
}
 
function countWords(t) {
  return t.trim() === '' ? 0 : t.trim().split(/\s+/).filter(Boolean).length;
}
 
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
 
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
 
function toast(msg, type = 'ok') {
  const wrap = document.getElementById('toast-wrap');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transition = 'opacity 0.3s';
    setTimeout(() => t.remove(), 300);
  }, 3000);
}
 
// Fechar overlay ao clicar fora
document.querySelectorAll('.overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); });
});