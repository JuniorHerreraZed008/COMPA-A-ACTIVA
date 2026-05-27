/* amistades.js — Chat + agregar amigos + solicitudes + racha */

/* ══ DIRECTORIO DE USUARIOS ══ */
const USER_DIRECTORY = [
  {id:1,name:'Carlos Mamani',city:'Santa Cruz',age:67,av:'CM',color:'#7C3AED',online:true,  job:'Jubilado',msgs:['¡Buenos días! ¿Cómo amaneció?','¿Ya vio los nuevos empleos?','Encontré trabajo de tutor 😊']},
  {id:2,name:'Rosa Gutierrez',city:'La Paz',age:61,av:'RG',color:'#059669',online:true,  job:'Ama de casa',msgs:['¿Ya hizo los juegos de hoy?','Llevo 5 días de racha 🔥','La sopa de letras es genial']},
  {id:3,name:'Eduardo Torrez',city:'Cochabamba',age:58,av:'ET',color:'#EA580C',online:false,job:'Trabajador independiente',msgs:['Buenas noches','Mañana en el grupo de cocina']},
  {id:4,name:'Lucía Pérez',city:'Santa Cruz',age:64,av:'LP',color:'#DB2777',online:true,  job:'Jubilada',msgs:['¡Hola! ¿Cómo está?','Vi el taller, se ve muy bien','¿Va al grupo de tejido?']},
  {id:5,name:'Antonio Flores',city:'Oruro',age:72,av:'AF',color:'#0891B2',online:false,job:'Pensionado',msgs:['Gracias por el consejo','Mi nieto me enseñó la app 😄']},
  {id:6,name:'Martha Condori',city:'Cochabamba',age:55,av:'MC',color:'#7C3AED',online:true, job:'Artesana',msgs:['Hola, ¿cómo le va?','Estoy aprendiendo a usar WhatsApp']},
  {id:7,name:'Jorge Quispe',city:'La Paz',age:63,av:'JQ',color:'#B45309',online:false,job:'Jubilado',msgs:['Buenos días a todos','¿Alguien juega sudoku?']},
  {id:8,name:'Carmen Villca',city:'Santa Cruz',age:59,av:'CV',color:'#059669',online:true, job:'Cocinera',msgs:['Hola vecina 👋','¿Ya probó la receta de ayer?']},
  {id:9,name:'Roberto Salinas',city:'Tarija',age:68,av:'RS',color:'#DC2626',online:false,job:'Ex-maestro',msgs:['Buenas tardes','Aquí aprendemos mucho']},
  {id:10,name:'Elena Vargas',city:'Sucre',age:57,av:'EV',color:'#7C3AED',online:true, job:'Jubilada',msgs:['¡Qué buena aplicación!','Me encanta el módulo de juegos']},
  {id:11,name:'Manuel Choque',city:'Oruro',age:70,av:'MN',color:'#0891B2',online:false,job:'Pensionado',msgs:['Saludos desde Oruro','¿Cómo está el tiempo allá?']},
  {id:12,name:'Patricia Llanos',city:'Beni',age:52,av:'PL',color:'#DB2777',online:true, job:'Trabajadora independiente',msgs:['Hola a todos 😊','Primera vez usando la app']},
];

const RESPONSES = [
  '¡Qué bueno saber de usted! 😊','Sí, estoy de acuerdo.','¡Interesante! Cuénteme más.',
  'Hoy hice los juegos mentales, muy entretenidos.','¿Usted también usa la app todos los días?',
  '¡Claro que sí! Con mucho gusto.','¡Qué bien que esté activo hoy!','Yo también pienso lo mismo 👍',
  '¡Nos vemos pronto en algún taller!','Compañía Activa es muy buena para conocer gente 😊',
  '¿Ya vio los nuevos empleos publicados?','Hoy es un buen día para aprender algo nuevo 🌟',
];

/* Estado */
let myFriendIds   = new Set([1,2,3,4,5]);  // amigos iniciales
let pendingReqs   = new Set([6,8]);          // solicitudes pendientes recibidas
let sentReqs      = new Set();               // solicitudes enviadas
let currentUser   = null;
let chatHistory   = {};
let firstMsgSent  = false;
let activeATab    = 'chat';

/* ══ INIT ══ */
const Amistades = {
  init() {
    this.renderContacts();
    this.renderDirectory('');
    this.updateBadge();
  },

  /* ── CONTACTOS (amigos actuales) ── */
  renderContacts() {
    const list = document.getElementById('contact-list');
    if (!list) return;
    const friends = USER_DIRECTORY.filter(u => myFriendIds.has(u.id));
    if (friends.length === 0) {
      list.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:.88rem">Aún no tienes amigos.<br>¡Busca personas para conectar!</div>';
      return;
    }
    list.innerHTML = friends.map(u => `
      <div class="contact-item ${currentUser?.id===u.id?'active':''}" id="ci-${u.id}" onclick="Amistades.openChat(${u.id})">
        <div class="ci-av" style="background:${u.color}">${u.av}${u.online?'<span class="online-dot"></span>':''}</div>
        <div class="ci-info">
          <div class="ci-name">${u.name}</div>
          <div class="ci-preview">${(chatHistory[u.id]?.slice(-1)[0]?.text) || u.msgs[0]}</div>
        </div>
        <div class="ci-time">${u.online?'Ahora':['hace 1h','ayer','hace 3h','hace 30min'][u.id%4]}</div>
      </div>`).join('');
    const onlineCount = friends.filter(u=>u.online).length;
    const pill = document.getElementById('sb-online-badge');
    if (pill) pill.textContent = onlineCount;
  },

  /* ── CHAT ── */
  openChat(uid) {
    currentUser = USER_DIRECTORY.find(u => u.id === uid);
    if (!currentUser) return;
    switchATab('chat', document.querySelector('[data-atab="chat"]'));
    document.querySelectorAll('.contact-item').forEach(i => i.classList.remove('active'));
    document.getElementById('ci-'+uid)?.classList.add('active');
    const empty = document.getElementById('chat-empty');
    const win   = document.getElementById('chat-window');
    if (empty) empty.classList.add('hidden');
    if (win)   win.classList.remove('hidden');
    const av = document.getElementById('cwh-av');
    if (av) { av.textContent = currentUser.av; av.style.background = currentUser.color; }
    const nm = document.getElementById('cwh-name'); if (nm) nm.textContent = currentUser.name;
    const st = document.getElementById('cwh-status'); if (st) st.textContent = currentUser.online ? 'en línea · '+currentUser.city : 'desconectado · '+currentUser.city;
    if (!chatHistory[uid]) {
      chatHistory[uid] = currentUser.msgs.map((m,i) => ({from:'them', text:m, time:this.time(-currentUser.msgs.length+i)}));
    }
    this.renderMessages(uid);
    if (window.innerWidth < 768) {
      document.getElementById('chat-main-panel')?.classList.add('mobile-chat-open');
      document.getElementById('chat-sidebar-panel') && (document.getElementById('chat-sidebar-panel').style.display='none');
    }
    document.getElementById('chat-input')?.focus();
  },

  renderMessages(uid) {
    const box = document.getElementById('chat-messages');
    if (!box) return;
    const msgs = chatHistory[uid] || [];
    box.innerHTML = msgs.map(m => `
      <div class="msg ${m.from==='me'?'me':'them'}">
        <div class="msg-bubble">${m.text}</div>
        <div class="msg-time">${m.time}</div>
      </div>`).join('');
    setTimeout(() => box.scrollTop = box.scrollHeight, 0);
  },

  time(offset) {
    const d = new Date(Date.now() + (offset||0)*60000);
    return d.getHours().toString().padStart(2,'0')+':'+d.getMinutes().toString().padStart(2,'0');
  },

  /* ── DIRECTORIO / BUSCAR PERSONAS ── */
  renderDirectory(query) {
    const grid = document.getElementById('users-grid');
    if (!grid) return;
    const q = query.trim().toLowerCase();
    const list = USER_DIRECTORY.filter(u => {
      if (q && !u.name.toLowerCase().includes(q) && !u.city.toLowerCase().includes(q)) return false;
      return true;
    });
    if (list.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px;color:var(--text-muted)">No se encontraron personas con ese nombre.</div>';
      return;
    }
    grid.innerHTML = list.map(u => {
      const isFriend  = myFriendIds.has(u.id);
      const isPending = pendingReqs.has(u.id);
      const isSent    = sentReqs.has(u.id);
      let btn = '';
      if (isFriend)  btn = `<button class="dir-btn friend" disabled>✓ Amigos</button>`;
      else if (isSent) btn = `<button class="dir-btn sent" onclick="cancelReq(${u.id})">Cancelar solicitud</button>`;
      else if (isPending) btn = `<div style="display:flex;gap:6px"><button class="dir-btn accept" onclick="acceptReq(${u.id})">Aceptar</button><button class="dir-btn reject" onclick="rejectReq(${u.id})">Rechazar</button></div>`;
      else btn = `<button class="dir-btn add" onclick="sendReq(${u.id})">+ Agregar</button>`;
      return `
        <div class="dir-card" id="dc-${u.id}">
          <div class="dc-av" style="background:${u.color}">${u.av}${u.online?'<span class="dc-online"></span>':''}</div>
          <div class="dc-info">
            <div class="dc-name">${u.name}</div>
            <div class="dc-sub">${u.age} años · ${u.city}</div>
            <div class="dc-job">${u.job}</div>
          </div>
          <div class="dc-action">${btn}</div>
        </div>`;
    }).join('');
  },

  /* ── SOLICITUDES ── */
  renderSolicitudes() {
    const list = document.getElementById('solicitudes-list');
    if (!list) return;
    const reqs = USER_DIRECTORY.filter(u => pendingReqs.has(u.id));
    if (reqs.length === 0) {
      list.innerHTML = '<div style="padding:32px;text-align:center;color:var(--text-muted)"><div style="font-size:2.5rem;margin-bottom:12px">📭</div><p>No tienes solicitudes pendientes.</p></div>';
      return;
    }
    list.innerHTML = reqs.map(u => `
      <div class="solicitud-item" id="si-${u.id}">
        <div class="dc-av" style="background:${u.color};width:48px;height:48px;font-size:.9rem">${u.av}</div>
        <div class="dc-info" style="flex:1">
          <div class="dc-name">${u.name}</div>
          <div class="dc-sub">${u.age} años · ${u.city} · ${u.job}</div>
          <div style="font-size:.75rem;color:var(--text-muted);margin-top:2px">Quiere ser tu amigo/a en Compañía Activa</div>
        </div>
        <div style="display:flex;gap:8px;flex-shrink:0">
          <button class="dir-btn accept" onclick="acceptReq(${u.id})">Aceptar</button>
          <button class="dir-btn reject" onclick="rejectReq(${u.id})">Rechazar</button>
        </div>
      </div>`).join('');
  },

  updateBadge() {
    const b = document.getElementById('at-badge');
    if (b) b.textContent = pendingReqs.size || '';
    b && (b.style.display = pendingReqs.size ? 'inline-flex' : 'none');
  }
};

/* ══ TABS AMISTADES ══ */
function switchATab(tab, btn) {
  activeATab = tab;
  document.querySelectorAll('.at-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else {
    const el = document.querySelector(`[data-atab="${tab}"]`);
    if (el) el.classList.add('active');
  }
  document.querySelectorAll('.at-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('at-'+tab);
  if (panel) panel.classList.add('active');
  if (tab === 'solicitudes') Amistades.renderSolicitudes();
  if (tab === 'buscar')      Amistades.renderDirectory(document.getElementById('dir-search')?.value||'');
}

/* ══ ACCIONES DE AMIGOS ══ */
function sendReq(uid) {
  sentReqs.add(uid);
  showToast('info','Solicitud enviada','Cuando acepte, podrán chatear 💬');
  Amistades.renderDirectory(document.getElementById('dir-search')?.value||'');
}
function cancelReq(uid) {
  sentReqs.delete(uid);
  Amistades.renderDirectory(document.getElementById('dir-search')?.value||'');
}
function acceptReq(uid) {
  pendingReqs.delete(uid);
  myFriendIds.add(uid);
  Amistades.renderContacts();
  Amistades.renderSolicitudes();
  Amistades.renderDirectory(document.getElementById('dir-search')?.value||'');
  Amistades.updateBadge();
  const u = USER_DIRECTORY.find(x => x.id===uid);
  showToast('success','¡Nueva amistad!',`Ahora eres amigo/a de ${u?.name} 🎉`);
}
function rejectReq(uid) {
  pendingReqs.delete(uid);
  Amistades.renderSolicitudes();
  Amistades.updateBadge();
  showToast('info','Solicitud rechazada','');
}

/* ══ ENVIAR MENSAJE ══ */
function sendMessage() {
  const input = document.getElementById('chat-input');
  const text  = input?.value.trim();
  if (!text || !currentUser) return;
  input.value = '';
  if (!chatHistory[currentUser.id]) chatHistory[currentUser.id] = [];
  chatHistory[currentUser.id].push({ from:'me', text, time:Amistades.time() });
  Amistades.renderMessages(currentUser.id);
  Amistades.renderContacts();
  if (!firstMsgSent) { firstMsgSent = true; Gamification.addChat(); }
  const uid = currentUser.id;
  setTimeout(() => {
    const resp = RESPONSES[Math.floor(Math.random()*RESPONSES.length)];
    chatHistory[uid].push({ from:'them', text:resp, time:Amistades.time() });
    Amistades.renderMessages(uid);
    Amistades.renderContacts();
  }, 800+Math.random()*700);
}

function backToContacts() {
  document.getElementById('chat-main-panel')?.classList.remove('mobile-chat-open');
  const sp = document.getElementById('chat-sidebar-panel');
  if (sp) sp.style.display='';
  currentUser = null;
  document.querySelectorAll('.contact-item').forEach(i=>i.classList.remove('active'));
}
