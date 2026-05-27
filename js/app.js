/* app.js — Navegación central, toasts, jobs, contenido */
'use strict';

/* ── PANTALLAS — función principal que todo lo controla ── */
function showScreen(screenId) {
  // Quitar .active de TODAS las pantallas
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    // Asegurar que queden ocultas via CSS
    s.style.display = '';
  });
  // Activar solo la solicitada
  const target = document.getElementById(screenId);
  if (!target) return;
  target.classList.add('active');
  window.scrollTo(0, 0);
  document.body.scrollTop = 0;
  document.documentElement.scrollTop = 0;
}

/* ── TOAST ── */
function showToast(type, title, msg) {
  const c = document.getElementById('toast-container');
  if (!c) return;
  const icons = { success:'✅', error:'❌', warning:'⚠️', streak:'🔥', info:'ℹ️' };
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><div class="toast-body"><div class="toast-title">${title}</div>${msg?`<div class="toast-msg">${msg}</div>`:''}</div>`;
  c.appendChild(t);
  setTimeout(() => { t.style.animation = 'toastOut .35s ease forwards'; setTimeout(() => t.remove(), 350); }, 4000);
}

/* ── MODALES ── */
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }
function openModal(id)  { document.getElementById(id)?.classList.remove('hidden'); }

/* ── MÓDULOS DEL APP ── */
function navigateTo(mod, el) {
  if (isMobile()) closeSidebarMobile();
  document.querySelectorAll('.mod-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('mod-' + mod);
  if (panel) panel.classList.add('active');
  const titles = { inicio:'Inicio', trabajo:'Oportunidades Laborales', juegos:'Juegos Mentales', entrete:'Entretenimiento', amigos:'Amistades', planes:'Planes y Precios' };
  const t = document.getElementById('topbar-title');
  if (t) t.textContent = titles[mod] || '';
  document.querySelectorAll('.sbn-item').forEach(i => i.classList.remove('active'));
  const sbItem = document.querySelector(`.sbn-item[data-mod="${mod}"]`);
  if (sbItem) sbItem.classList.add('active');
  document.querySelectorAll('.bn-item').forEach(i => i.classList.remove('active'));
  const bnItem = document.querySelector(`.bn-item[data-mod="${mod}"]`);
  if (bnItem) bnItem.classList.add('active');
  const ca = document.getElementById('content-area');
  if (ca) ca.scrollTop = 0;
  if (mod === 'planes') initPlanes();
}

/* ── SIDEBAR ── */
const isMobile = () => window.innerWidth < 768;
const isTablet = () => window.innerWidth >= 768 && window.innerWidth < 1024;

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  if (isMobile()) {
    if (sb.classList.contains('mobile-open')) closeSidebarMobile();
    else {
      sb.classList.add('mobile-open');
      const ov = document.getElementById('sidebar-overlay');
      if (ov) ov.classList.add('visible');
      document.body.style.overflow = 'hidden';
    }
  } else if (isTablet()) {
    sb.classList.toggle('tablet-collapsed');
  } else {
    sb.classList.toggle('collapsed');
  }
}

function closeSidebarMobile() {
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.remove('mobile-open');
  const ov = document.getElementById('sidebar-overlay');
  if (ov) ov.classList.remove('visible');
  document.body.style.overflow = '';
}

function initSidebarState() {
  const sb = document.getElementById('sidebar');
  if (sb && isTablet()) sb.classList.add('tablet-collapsed');
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (!isMobile()) {
      document.getElementById('sidebar')?.classList.remove('mobile-open');
      document.getElementById('sidebar-overlay')?.classList.remove('visible');
      document.body.style.overflow = '';
    }
  }, 150);
});

/* ── SESSION / AUTH ── */
function logout() {
  if (!confirm('¿Confirmas que deseas cerrar sesión?')) return;
  Storage.clearSession();
  if (typeof resetForms === 'function') resetForms();
  showScreen('screen-welcome');
}

function goToApp() {
  closeModal('modal-success');
  const s = Storage.getSession();
  if (s) { renderApp(s); showScreen('screen-app'); }
}

function renderApp(s) {
  const first = s.nombre ? s.nombre.split(' ')[0] : 'Amigo';
  const h = new Date().getHours();
  const greeting = h < 12 ? '¡Buenos días,' : h < 19 ? '¡Buenas tardes,' : '¡Buenas noches,';
  const set = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
  set('hb-greeting', greeting);
  set('hb-name',     first + '!');
  set('sb-user-name', first);
  set('sb-user-plan', 'Plan ' + (s.plan ? s.plan.charAt(0).toUpperCase() + s.plan.slice(1) : 'Gratuito'));
  const av = document.getElementById('sb-avatar');
  if (av) av.textContent = (s.nombre || 'CA').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  initSidebarState();
  Gamification.init();
  renderJobs();
  renderContent();
  Amistades.init();
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  // Fijar fecha máxima en nacimiento
  const dob = document.getElementById('reg-nacimiento');
  if (dob) {
    const max = new Date();
    max.setFullYear(max.getFullYear() - 1);
    dob.max = max.toISOString().split('T')[0];
  }
  // Cerrar modales al click exterior
  document.querySelectorAll('.modal-bg').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.add('hidden'); });
  });
  // Restaurar sesión activa
  const s = Storage.getSession();
  if (s) { renderApp(s); showScreen('screen-app'); }
  else showScreen('screen-welcome');
});

/* ── JOBS ── */
const JOBS = [
  {id:1,titulo:'Tutor de Matemáticas',empresa:'Familias Santa Cruz',cat:'educacion',tipo:'Por horas',pago:'Bs 60/hora',horario:'Flexible',ubicacion:'Santa Cruz',desc:'Apoyo a estudiantes de primaria y secundaria en matemáticas básicas. Horario a convenir.',icon:'📐',color:'#EDE9FE'},
  {id:2,titulo:'Cuidado de Mascotas',empresa:'PetCare Bolivia',cat:'cuidado',tipo:'Por horas',pago:'Bs 70/hora',horario:'Mañanas',ubicacion:'Santa Cruz',desc:'Paseos, alimentación y acompañamiento de mascotas. Trabajo cercano a tu domicilio.',icon:'🐾',color:'#D1FAE5'},
  {id:3,titulo:'Cocina por Encargo',empresa:'Pedidos caseros',cat:'servicio',tipo:'Independiente',pago:'Bs 60-120/pedido',horario:'Flexible',ubicacion:'Santa Cruz',desc:'Preparación de comida casera para familias. Ideal para quien disfruta cocinar.',icon:'🍲',color:'#FEF3C7'},
  {id:4,titulo:'Artesanías y Tejidos',empresa:'Feria Local',cat:'artesanal',tipo:'Independiente',pago:'A convenir',horario:'Fin de semana',ubicacion:'Santa Cruz / La Paz',desc:'Elaboración y venta de artesanías típicas bolivianas en ferias y mercados locales.',icon:'🧶',color:'#FCE7F3'},
  {id:5,titulo:'Asistente Administrativo',empresa:'Empresa Comercial',cat:'servicio',tipo:'Medio tiempo',pago:'Bs 1,800/mes',horario:'Mañanas',ubicacion:'Santa Cruz',desc:'Atención al cliente, archivo de documentos y tareas administrativas básicas.',icon:'📋',color:'#DBEAFE'},
  {id:6,titulo:'Clases de Idiomas',empresa:'Familias e institutos',cat:'educacion',tipo:'Por horas',pago:'Bs 80/hora',horario:'Flexible',ubicacion:'Online / Presencial',desc:'Enseñanza de español, quechua u otros idiomas que domines. Trabajo desde casa.',icon:'🌐',color:'#EDE9FE'},
  {id:7,titulo:'Jardinería y Plantas',empresa:'Residencias Santa Cruz',cat:'servicio',tipo:'Por horas',pago:'Bs 50/hora',horario:'Flexible',ubicacion:'Santa Cruz',desc:'Mantenimiento de jardines, riego y cuidado de plantas en residencias privadas.',icon:'🌿',color:'#D1FAE5'},
  {id:8,titulo:'Cuidado de Adultos Mayores',empresa:'Familias privadas',cat:'cuidado',tipo:'Medio tiempo',pago:'Bs 2,000/mes',horario:'Tarde-noche',ubicacion:'Santa Cruz',desc:'Acompañamiento y cuidado en hogares. Experiencia valorada. Buenas referencias.',icon:'🤝',color:'#FEF3C7'},
];
let activeJobFilter = 'todos';

function renderJobs(filter) {
  filter = filter || activeJobFilter;
  const grid = document.getElementById('job-grid');
  if (!grid) return;
  const list = filter === 'todos' ? JOBS : JOBS.filter(j => j.cat === filter);
  grid.innerHTML = list.map(j => `
    <div class="job-card">
      <div class="jc-top">
        <div class="jc-icon" style="background:${j.color}">${j.icon}</div>
        <div class="jc-meta"><div class="jc-title">${j.titulo}</div><div class="jc-empresa">${j.empresa}</div></div>
        <div class="jc-badge">${j.tipo}</div>
      </div>
      <div class="jc-desc">${j.desc}</div>
      <div class="jc-pills"><span class="jc-pill">⏰ ${j.horario}</span><span class="jc-pill">📍 ${j.ubicacion}</span></div>
      <div class="jc-footer">
        <span class="jc-pay">${j.pago}</span>
        <button class="btn-apply" onclick="openJobModal(${j.id})">Postularme</button>
      </div>
    </div>`).join('');
}

function filterJobs(cat, btn) {
  activeJobFilter = cat;
  document.querySelectorAll('#job-filters .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderJobs(cat);
}

let currentJobId = null;
function openJobModal(id) {
  const j = JOBS.find(x => x.id === id);
  if (!j) return;
  currentJobId = id;
  document.getElementById('job-modal-icon').textContent = j.icon;
  document.getElementById('job-modal-title').textContent = 'Postularte: ' + j.titulo;
  document.getElementById('job-modal-desc').innerHTML = `<strong>${j.empresa}</strong> · ${j.ubicacion} · <span style="color:var(--green);font-weight:700">${j.pago}</span>`;
  document.getElementById('job-msg').value = '';
  openModal('modal-job');
}

function submitJob() {
  const msg = document.getElementById('job-msg').value.trim();
  if (!msg) { showToast('warning', 'Campo requerido', 'Escribe un mensaje para el empleador.'); return; }
  closeModal('modal-job');
  showToast('success', '¡Postulación enviada!', 'El empleador recibirá tu mensaje pronto.');
}

/* ── CONTENIDO ── */
const CONTENT = [
  {id:1,titulo:'Cocina Boliviana Tradicional',cat:'cocina',thumb:'🍲',color:'#FEF3C7',instructor:'Doña Carmen Vargas',duracion:'45 min',nivel:'Básico',desc:'Aprende a preparar platos típicos bolivianos como el silpancho, sopa de maní y más con recetas paso a paso.'},
  {id:2,titulo:'Ejercicios Suaves para el Cuerpo',cat:'salud',thumb:'🧘',color:'#D1FAE5',instructor:'Prof. Roberto Salas',duracion:'30 min',nivel:'Básico',desc:'Rutinas de estiramiento y movilidad diseñadas para adultos mayores. Sin impacto, desde casa.'},
  {id:3,titulo:'Historia de Bolivia: Documentales',cat:'cultura',thumb:'🏛️',color:'#EDE9FE',instructor:'Museo Nacional',duracion:'60 min',nivel:'Todos',desc:'Documentales sobre la historia, tradiciones y cultura boliviana con narración clara y entretenida.'},
  {id:4,titulo:'Celular Paso a Paso',cat:'tecnologia',thumb:'📱',color:'#DBEAFE',instructor:'Ing. Patricia López',duracion:'40 min',nivel:'Básico',desc:'Aprende a usar tu smartphone: WhatsApp, fotos, llamadas y redes sociales. Sin tecnicismos.'},
  {id:5,titulo:'Taller de Manualidades',cat:'cocina',thumb:'🎨',color:'#FCE7F3',instructor:'Artesanas de Santa Cruz',duracion:'90 min',nivel:'Básico',desc:'Técnicas de tejido, bordado y decoración con materiales simples que encuentras en casa.'},
  {id:6,titulo:'Música y Danzas Folklóricas',cat:'cultura',thumb:'🎵',color:'#FEF9C3',instructor:'Grupo Folklore Bolivia',duracion:'50 min',nivel:'Todos',desc:'Historia y práctica de la música boliviana: morenada, tinkus, caporales y pasos básicos.'},
  {id:7,titulo:'Alimentación Saludable',cat:'salud',thumb:'🥗',color:'#D1FAE5',instructor:'Nutricionista Ana Cruz',duracion:'35 min',nivel:'Básico',desc:'Guía práctica sobre alimentación para adultos mayores: qué comer y cómo planificar comidas nutritivas.'},
  {id:8,titulo:'Internet Seguro y Redes',cat:'tecnologia',thumb:'🌐',color:'#EDE9FE',instructor:'Ing. Carlos Mamani',duracion:'45 min',nivel:'Básico',desc:'Navega internet de forma segura, identifica fraudes y usa el correo con confianza.'},
];

function renderContent(filter) {
  filter = filter || 'todos';
  const grid = document.getElementById('content-grid');
  if (!grid) return;
  const list = filter === 'todos' ? CONTENT : CONTENT.filter(c => c.cat === filter);
  grid.innerHTML = list.map(c => `
    <div class="content-card" onclick="openContentModal(${c.id})">
      <div class="cc-thumb" style="background:${c.color}">${c.thumb}</div>
      <div class="cc-body">
        <div class="cc-cat">${c.cat}</div>
        <div class="cc-title">${c.titulo}</div>
        <div class="cc-desc">${c.desc.substring(0, 88)}...</div>
        <div class="cc-foot">
          <div class="cc-meta"><span>⏱ ${c.duracion}</span><span>📶 ${c.nivel}</span></div>
          <button class="btn-cc">Ver</button>
        </div>
      </div>
    </div>`).join('');
}

function filterContent(cat, btn) {
  document.querySelectorAll('.filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderContent(cat);
}

function openContentModal(id) {
  const c = CONTENT.find(x => x.id === id);
  if (!c) return;
  const thumb = document.getElementById('cm-thumb');
  if (thumb) { thumb.style.background = c.color; thumb.textContent = c.thumb; }
  const title = document.getElementById('cm-title');
  if (title) title.textContent = c.titulo;
  const desc = document.getElementById('cm-desc');
  if (desc) desc.textContent = c.desc;
  const badge = txt => `<span style="background:var(--bg);border:1px solid var(--border);border-radius:100px;padding:4px 10px;font-size:.78rem;color:var(--text-muted)">${txt}</span>`;
  const meta = document.getElementById('cm-meta');
  if (meta) meta.innerHTML = badge('⏱ ' + c.duracion) + badge('👤 ' + c.instructor) + badge('📶 ' + c.nivel);
  openModal('modal-content');
}
