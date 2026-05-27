/* auth.js — Registro, login, validación de edad */
'use strict';
let currentStep = 1, formData = {};

/* ── Utilidades ── */
function calcAge(dob) {
  const d = new Date(dob), n = new Date();
  let a = n.getFullYear() - d.getFullYear();
  if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--;
  return a;
}

function showErr(msg, fieldId) {
  if (fieldId) {
    const el = document.getElementById(fieldId);
    if (el) { el.classList.add('err'); el.focus(); setTimeout(() => el.classList.remove('err'), 2500); }
  }
  const t = document.getElementById('modal-err-title');
  const m = document.getElementById('modal-err-msg');
  if (t) t.textContent = 'Campo requerido';
  if (m) m.textContent = msg;
  openModal('modal-error');
}

function togglePassword(id, btn) {
  const i = document.getElementById(id);
  if (!i) return;
  i.type = i.type === 'password' ? 'text' : 'password';
  btn.style.opacity = i.type === 'text' ? '1' : '.65';
}

/* ── Indicador de pasos laterales ── */
function updateStepIndicator(n) {
  const labels = ['', 'Datos personales', 'Información de contacto', 'Credenciales de acceso'];
  const descs  = ['', 'Nombre, CI, género, nacimiento, ubicación', 'Correo, celular, ocupación', 'Usuario, contraseña, términos'];
  const tag = document.getElementById('rch-tag');
  const tit = document.getElementById('rch-title');
  const dsc = document.getElementById('rch-desc');
  if (tag) tag.textContent = 'Paso ' + n + ' de 3';
  if (tit) tit.textContent = labels[n] || '';
  if (dsc) dsc.textContent = descs[n] || '';
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById('rcs-' + i);
    if (!el) continue;
    el.classList.remove('active', 'done');
    if (i < n) el.classList.add('done');
    else if (i === n) el.classList.add('active');
  }
}

/* ── Navegación de pasos ── */
function goToStep(n) {
  document.querySelectorAll('.reg-form-step').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('step-' + n);
  if (target) target.classList.add('active');
  currentStep = n;
  updateStepIndicator(n);
  const body = document.querySelector('.reg-body');
  if (body) body.scrollTop = 0;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── PASO 1: Datos personales ── */
function validateStep1() {
  const nombre = document.getElementById('reg-nombre').value.trim();
  const ci     = document.getElementById('reg-ci').value.trim();
  const genero = document.getElementById('reg-genero').value;
  const dob    = document.getElementById('reg-nacimiento').value;
  const dep    = document.getElementById('reg-departamento').value;
  const ciudad = document.getElementById('reg-ciudad').value.trim();

  if (!nombre || nombre.length < 3) return showErr('Ingresa tu nombre completo (mínimo 3 caracteres).', 'reg-nombre');
  if (!ci || ci.length < 5)         return showErr('Ingresa un número de carnet válido.', 'reg-ci');
  if (!genero)                       return showErr('Selecciona tu género.');
  if (!dob)                          return showErr('Ingresa tu fecha de nacimiento.', 'reg-nacimiento');

  const edad = calcAge(dob);
  if (edad < 50) {
    document.getElementById('modal-edad-msg').textContent =
      `Tienes ${edad} año${edad !== 1 ? 's' : ''}. Compañía Activa es exclusivamente para personas de 50 años o más.`;
    document.getElementById('modal-edad-detail').innerHTML =
      `<strong>Tu edad:</strong> ${edad} años<br><strong>Edad mínima:</strong> 50 años`;
    openModal('modal-edad');
    return;
  }
  const hint = document.getElementById('age-hint');
  if (hint) { hint.textContent = `✓ Edad verificada: ${edad} años`; hint.className = 'fhint ok'; }
  if (!dep)   return showErr('Selecciona tu departamento.');
  if (!ciudad || ciudad.length < 2) return showErr('Ingresa tu ciudad.', 'reg-ciudad');

  Object.assign(formData, { nombre, ci, genero, fechaNacimiento: dob, edad, departamento: dep, ciudad });
  goToStep(2);
}

/* ── PASO 2: Contacto ── */
function validateStep2() {
  const email = document.getElementById('reg-email').value.trim();
  const tel   = document.getElementById('reg-telefono').value.trim().replace(/\s/g, '');
  const ocu   = document.getElementById('reg-ocupacion').value;
  const emg   = document.getElementById('reg-emergencia').value.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return showErr('Ingresa un correo electrónico válido.', 'reg-email');
  if (!tel || !/^[678]\d{7}$/.test(tel))
    return showErr('Ingresa un celular boliviano válido (8 dígitos, empieza en 6, 7 u 8).', 'reg-telefono');

  Object.assign(formData, { email, telefono: tel, ocupacion: ocu || null, emergencia: emg || null });
  goToStep(3);
}

/* ── PASO 3: Crear cuenta ── */
function registerUser() {
  const username = document.getElementById('reg-username').value.trim();
  const pw       = document.getElementById('reg-password').value;
  const pw2      = document.getElementById('reg-password2').value;
  const terms    = document.getElementById('reg-terms').checked;
  const news     = document.getElementById('reg-news').checked;

  if (!username || !/^[a-zA-Z0-9_]{3,30}$/.test(username))
    return showErr('Usuario inválido: solo letras, números y _ (3-30 caracteres).', 'reg-username');
  if (!Storage.isUsernameAvailable(username))
    return showErr('Este nombre de usuario ya está en uso. Prueba otro.', 'reg-username');
  if (!pw || pw.length < 8)
    return showErr('La contraseña debe tener mínimo 8 caracteres.', 'reg-password');
  if (pw !== pw2)
    return showErr('Las contraseñas no coinciden. Vuelve a escribirlas.', 'reg-password2');
  if (!terms)
    return showErr('Debes aceptar los términos y condiciones para continuar.');

  Object.assign(formData, { username, password: pw, newsletter: news });
  const r = Storage.register(formData);
  if (!r.ok) return showErr(r.error);

  Storage.saveSession(r.user);
  showUpsellModal(r.user);
}

/* ── Upsell post-registro ── */
function showUpsellModal(user) {
  const first = (user.nombre || '').split(' ')[0];
  const el = document.getElementById('upsell-first-name');
  if (el) el.textContent = first;
  openModal('modal-upsell');
}

function startFree() {
  closeModal('modal-upsell');
  const s = Storage.getSession();
  if (s) { renderApp(s); showScreen('screen-app'); }
}

function startPlan(planId) {
  closeModal('modal-upsell');
  const s = Storage.getSession();
  if (s) { renderApp(s); showScreen('screen-app'); }
  setTimeout(() => {
    navigateTo('planes', document.querySelector('[data-mod="planes"]'));
    setTimeout(() => openPaymentModal(planId), 400);
  }, 300);
}

/* ── Login ── */
function loginUser() {
  const id  = document.getElementById('login-id').value.trim();
  const pw  = document.getElementById('login-pw').value;
  const err = document.getElementById('login-err');
  if (err) err.classList.add('hidden');

  if (!id || !pw) {
    if (err) { err.textContent = 'Completa todos los campos.'; err.classList.remove('hidden'); }
    return;
  }
  const r = Storage.login(id, pw);
  if (!r.ok) {
    if (err) { err.textContent = '❌ ' + r.error; err.classList.remove('hidden'); }
    const box = document.querySelector('.login-card');
    if (box) { box.style.animation = 'shake .4s ease'; setTimeout(() => box.style.animation = '', 400); }
    return;
  }
  Storage.saveSession(r.user);
  renderApp(r.user);
  showScreen('screen-app');
}

/* ── Helpers de UI ── */
let uTimeout;
function checkUsername(v) {
  const s = document.getElementById('username-status');
  if (!s) return;
  clearTimeout(uTimeout);
  if (!v) { s.textContent = 'Solo letras, números y _ (mínimo 3 caracteres)'; s.className = 'fhint'; return; }
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(v)) { s.textContent = '❌ Solo letras, números y guión bajo'; s.className = 'fhint err'; return; }
  s.textContent = 'Verificando...'; s.className = 'fhint';
  uTimeout = setTimeout(() => {
    if (Storage.isUsernameAvailable(v)) { s.textContent = '✓ Disponible'; s.className = 'fhint ok'; }
    else { s.textContent = '❌ Ya en uso, prueba otro'; s.className = 'fhint err'; }
  }, 600);
}

function checkPasswordStrength(pw) {
  const fill = document.getElementById('pw-fill');
  const lbl  = document.getElementById('pw-label');
  if (!fill || !lbl) return;
  if (!pw) { fill.style.width = '0'; lbl.textContent = 'Ingresa una contraseña segura'; return; }
  let sc = 0;
  if (pw.length >= 8)  sc++;
  if (pw.length >= 12) sc++;
  if (/[A-Z]/.test(pw)) sc++;
  if (/[0-9]/.test(pw)) sc++;
  if (/[^A-Za-z0-9]/.test(pw)) sc++;
  const lvl = [
    { w:'20%', c:'#DC2626', t:'Muy débil' },
    { w:'40%', c:'#EA580C', t:'Débil'     },
    { w:'60%', c:'#D97706', t:'Regular'   },
    { w:'80%', c:'#16A34A', t:'Fuerte'    },
    { w:'100%',c:'#047857', t:'Muy fuerte'}
  ];
  const l = lvl[Math.min(sc - 1, 4)] || lvl[0];
  fill.style.width = l.w; fill.style.background = l.c; lbl.textContent = l.t;
}

function resetForms() {
  currentStep = 1; formData = {};
  document.querySelectorAll('#screen-register input, #screen-register select').forEach(el => {
    if (el.type === 'checkbox') el.checked = el.id === 'reg-news';
    else el.value = '';
    el.classList.remove('err');
  });
  goToStep(1);
  const hint = document.getElementById('age-hint');
  if (hint) { hint.textContent = 'Debes tener 50 años o más para registrarte'; hint.className = 'fhint'; }
  const fill = document.getElementById('pw-fill');
  if (fill) fill.style.width = '0%';
  const lerr = document.getElementById('login-err');
  if (lerr) lerr.classList.add('hidden');
}

/* Shake animation */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = '@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}';
document.head.appendChild(shakeStyle);
