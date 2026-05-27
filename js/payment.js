/* payment.js — Sistema de suscripciones y pagos */

/* ══ DATOS DE PLANES ══ */
const PLANES = {
  gratuito: {
    id: 'gratuito', nombre: 'Gratuito', icon: '🌱',
    precioMes: 0, precioBs: 0, precioUSD: 0,
    desc: 'Ideal para comenzar a explorar Compañía Activa sin costo.',
    color: '#6B7280',
    features: [
      { txt: '3 juegos mentales por día',    ok: true  },
      { txt: 'Ver 5 empleos por mes',         ok: true  },
      { txt: 'Chat con 2 amigos',             ok: true  },
      { txt: '1 taller de entretenimiento',   ok: true  },
      { txt: 'Juegos ilimitados',             ok: false },
      { txt: 'Empleos ilimitados',            ok: false },
      { txt: 'Grupos y comunidad',            ok: false },
      { txt: 'Talleres exclusivos',           ok: false },
    ],
    btnLabel: 'Plan actual', btnDisabled: true,
  },
  premium: {
    id: 'premium', nombre: 'Premium', icon: '⭐',
    precioMes: 25, precioBs: 25, precioUSD: 3.5,
    precioAno: 240, precioBsAno: 240, precioUSDAno: 34,
    desc: 'Acceso completo a todas las funciones. La mejor opción para mantenerte activo.',
    color: '#7C3AED', featured: true,
    features: [
      { txt: 'Juegos mentales ilimitados',    ok: true },
      { txt: 'Ver todos los empleos',         ok: true },
      { txt: 'Chat y grupos ilimitados',      ok: true },
      { txt: 'Talleres exclusivos cada mes',  ok: true },
      { txt: 'Sin publicidad',                ok: true },
      { txt: 'Soporte prioritario',           ok: true },
      { txt: 'Certificados de participación', ok: true },
      { txt: 'Publicar empleos',              ok: false },
    ],
    btnLabel: 'Suscribirme ahora',
  },
  empresarial: {
    id: 'empresarial', nombre: 'Empresarial', icon: '🏢',
    precioMes: 70, precioBs: 70, precioUSD: 10,
    precioAno: 700, precioBsAno: 700, precioUSDAno: 100,
    desc: 'Para empresas y personas que quieren contratar talento mayor de 50 años.',
    color: '#059669',
    features: [
      { txt: 'Todo lo incluido en Premium',   ok: true },
      { txt: 'Publicar 5 empleos/mes',        ok: true },
      { txt: 'Destacar ofertas laborales',    ok: true },
      { txt: 'Panel de empresa',              ok: true },
      { txt: 'Acceso a base de candidatos',   ok: true },
      { txt: 'Estadísticas de postulaciones', ok: true },
      { txt: 'Logo en el directorio',         ok: true },
      { txt: 'Soporte dedicado 24/7',         ok: true },
    ],
    btnLabel: 'Contratar plan',
  },
};

const EMPLEOS_PRECIOS = [
  { id:'basico', icon:'📄', nombre:'Publicación básica', precio:'Bs 35', usd:'$5', desc:'Tu oferta visible 15 días' },
  { id:'destacado', icon:'⭐', nombre:'Oferta destacada', precio:'Bs 70', usd:'$10', desc:'Aparece primero 30 días' },
  { id:'premium-emp', icon:'🚀', nombre:'Pack x5 empleos', precio:'Bs 150', usd:'$21', desc:'5 publicaciones básicas' },
];

const METODOS_PAGO = [
  { id:'qr',       icon:'📱', nombre:'Pago QR',         sub:'Escanea con tu banco' },
  { id:'tigo',     icon:'💚', nombre:'Tigo Money',      sub:'Envío al 72500000'    },
  { id:'banco',    icon:'🏦', nombre:'Transferencia',   sub:'Banco Unión / BNB'    },
  { id:'tarjeta',  icon:'💳', nombre:'Tarjeta',         sub:'Visa / Mastercard'    },
];

/* Estado de pago */
let payState = { plan: null, periodo: 'mensual', metodo: null, total: 0 };
let billingPeriod = 'mensual';

/* ══ RENDER PLANES ══ */
function renderPlanes() {
  const grid = document.getElementById('planes-grid');
  if (!grid) return;
  grid.innerHTML = Object.values(PLANES).map(p => {
    const precio = billingPeriod === 'mensual' ? p.precioBs : Math.round((p.precioAno||p.precioBs*12*.85));
    const usd    = billingPeriod === 'mensual' ? p.precioUSD : (p.precioUSDAno || (p.precioUSD * 12 * .85));
    const isFree = p.precioMes === 0;
    return `
    <div class="plan-card ${p.featured ? 'featured' : ''}">
      ${p.featured ? '<div class="pc-popular">⭐ MÁS POPULAR</div>' : ''}
      <div class="pc-icon">${p.icon}</div>
      <div class="pc-name">${p.nombre}</div>
      <div class="pc-price">
        <span class="pc-price-num">${isFree ? '0' : precio}</span>
        <span class="pc-price-currency">Bs</span>
      </div>
      <div class="pc-period">${isFree ? 'Para siempre' : `/ ${billingPeriod === 'mensual' ? 'mes' : 'año'}`}</div>
      ${!isFree ? `<div class="pc-usd">≈ $${typeof usd==='number'?usd.toFixed(0):usd} USD</div>` : '<div class="pc-usd"> </div>'}
      <p class="pc-desc">${p.desc}</p>
      <ul class="pc-features">
        ${p.features.map(f => `
          <li class="${!f.ok?'disabled':''}">
            <span class="${f.ok?'pf-check':'pf-x'}">${f.ok?'✓':'×'}</span>
            <span>${f.txt}</span>
          </li>`).join('')}
      </ul>
      <button class="btn-plan-cta" 
        ${p.btnDisabled ? 'disabled style="opacity:.5;cursor:default"' : ''}
        onclick="${!p.btnDisabled ? `openPaymentModal('${p.id}')` : ''}">
        ${p.btnLabel}
      </button>
    </div>`;
  }).join('');
}

function setBilling(period, btn) {
  billingPeriod = period;
  document.querySelectorAll('.bt-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderPlanes();
}

function renderEmpleoPrecios() {
  const grid = document.getElementById('empleo-prices-grid');
  if (!grid) return;
  grid.innerHTML = EMPLEOS_PRECIOS.map(e => `
    <div class="ep-card" onclick="openPaymentModalEmpleo('${e.id}','${e.nombre}','${e.precio}','${e.usd}')">
      <div class="ep-icon">${e.icon}</div>
      <div class="ep-name">${e.nombre}</div>
      <div class="ep-price">${e.precio} <span style="font-size:.75rem;color:var(--text-muted)">${e.usd}</span></div>
      <div class="ep-desc">${e.desc}</div>
    </div>`).join('');
}

/* ══ MODAL DE PAGO ══ */
function openPaymentModal(planId) {
  const plan = PLANES[planId];
  if (!plan || plan.btnDisabled) return;
  const precio = billingPeriod === 'mensual' ? plan.precioBs : Math.round((plan.precioAno || plan.precioBs*12*.85));
  const usd    = billingPeriod === 'mensual' ? plan.precioUSD : (plan.precioUSDAno || (plan.precioUSD*12*.85)).toFixed(0);
  payState = { plan: planId, periodo: billingPeriod, metodo: null, total: precio, totalUSD: usd, nombre: plan.nombre, icon: plan.icon };
  buildPaymentModal(plan.icon + ' Plan ' + plan.nombre, `Bs ${precio}/mes · ≈ $${usd} USD`, precio);
}

function openPaymentModalEmpleo(id, nombre, precio, usd) {
  const num = parseInt(precio.replace('Bs ', ''));
  payState = { plan: 'empleo', metodo: null, total: num, totalUSD: usd, nombre, icon: '💼' };
  buildPaymentModal('💼 ' + nombre, precio + ' · ' + usd, num);
}

function buildPaymentModal(titulo, subtitulo, total) {
  payState.metodo = null;
  const modal = document.getElementById('modal-payment');
  modal.querySelector('.pm-header h3').textContent = titulo;
  modal.querySelector('.pm-header p').textContent = subtitulo;
  modal.querySelector('.pm-plan-name').textContent = titulo;
  modal.querySelector('.pm-plan-price').textContent = `Bs ${total}`;
  modal.querySelector('.pm-total strong').textContent = `Bs ${total}`;
  document.querySelectorAll('.pm-method').forEach(m => m.classList.remove('selected'));
  document.getElementById('pm-detail').innerHTML = '<p style="color:var(--text-muted);font-size:.88rem;text-align:center;padding:12px 0">Selecciona un método de pago</p>';
  openModal('modal-payment');
}

function selectMetodo(id) {
  payState.metodo = id;
  document.querySelectorAll('.pm-method').forEach(m => {
    m.classList.toggle('selected', m.dataset.mid === id);
  });
  renderPayDetail(id);
}

function renderPayDetail(mid) {
  const box = document.getElementById('pm-detail');
  if (mid === 'qr') {
    // QR pseudo-aleatorio
    const pattern = Array.from({length:100}, () => Math.random()>.4 ? '' : 'w');
    box.innerHTML = `<div class="qr-display">
      <div class="qr-code"><div class="qr-inner">${pattern.map(c=>`<div class="qr-cell ${c}"></div>`).join('')}</div></div>
      <div class="qr-label">Escanea con tu app bancaria<br><strong>Importe: Bs ${payState.total}</strong></div>
    </div>`;
  } else if (mid === 'tigo') {
    box.innerHTML = `<div class="pm-field"><label>Número Tigo Money registrado</label><input type="tel" placeholder="7XXXXXXX" maxlength="8" inputmode="numeric"/></div>
    <div class="pm-field"><label>PIN de confirmación</label><input type="password" placeholder="Tu PIN de 4 dígitos" maxlength="4" inputmode="numeric"/></div>`;
  } else if (mid === 'banco') {
    box.innerHTML = `<div class="bank-info">
      <div class="bi-row"><span class="bi-lbl">Banco</span><span class="bi-val">Banco Unión S.A.</span></div>
      <div class="bi-row"><span class="bi-lbl">Cuenta</span><span class="bi-val">1-1234567-0-1</span></div>
      <div class="bi-row"><span class="bi-lbl">Titular</span><span class="bi-val">Compañía Activa S.R.L.</span></div>
      <div class="bi-row"><span class="bi-lbl">Importe</span><span class="bi-val" style="color:var(--green)">Bs ${payState.total}</span></div>
      <div class="pm-field" style="margin-top:8px"><label>Número de comprobante</label><input type="text" placeholder="Ingresa el N° de transferencia"/></div>
    </div>`;
  } else if (mid === 'tarjeta') {
    box.innerHTML = `
      <div class="pm-field"><label>Número de tarjeta</label><input type="text" placeholder="0000 0000 0000 0000" maxlength="19" inputmode="numeric" oninput="formatCard(this)"/></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div class="pm-field"><label>Vencimiento</label><input type="text" placeholder="MM/AA" maxlength="5" inputmode="numeric" oninput="formatExp(this)"/></div>
        <div class="pm-field"><label>CVV</label><input type="text" placeholder="123" maxlength="4" inputmode="numeric"/></div>
      </div>
      <div class="pm-field"><label>Nombre en la tarjeta</label><input type="text" placeholder="Como aparece en la tarjeta"/></div>`;
  }
}

/* Formateo de tarjeta */
function formatCard(input) {
  let v = input.value.replace(/\D/g,'').substring(0,16);
  input.value = v.replace(/(.{4})/g,'$1 ').trim();
}
function formatExp(input) {
  let v = input.value.replace(/\D/g,'').substring(0,4);
  if (v.length >= 3) v = v.substring(0,2) + '/' + v.substring(2);
  input.value = v;
}

/* ══ CONFIRMAR PAGO ══ */
function confirmPayment() {
  if (!payState.metodo) { showToast('warning','Selecciona un método','Elige cómo quieres pagar.'); return; }
  closeModal('modal-payment');
  setTimeout(() => showPaymentSuccess(), 300);
}

function showPaymentSuccess() {
  const planNombre = payState.nombre || 'Premium';
  const icon = payState.icon || '⭐';
  const modal = document.getElementById('modal-pay-success');
  modal.querySelector('.psc-plan-badge').innerHTML = `${icon} Plan ${planNombre} activado`;
  modal.querySelector('#psc-ref').textContent = 'REF-' + Date.now().toString(36).toUpperCase();

  // Actualizar plan en sesión
  const s = Storage.getSession();
  if (s && payState.plan !== 'empleo') {
    Storage.updateSession({ plan: payState.plan });
    const planEl = document.getElementById('sb-user-plan');
    if (planEl) planEl.textContent = 'Plan ' + planNombre;
    s.plan = payState.plan;
  }
  openModal('modal-pay-success');
  showToast('success', '¡Pago exitoso!', `Plan ${planNombre} activado correctamente.`);
}

/* ══ INIT ══ */
function initPlanes() {
  renderPlanes();
  renderEmpleoPrecios();
  // Marcar plan actual del usuario
  const s = Storage.getSession();
  if (s && s.plan === 'premium') {
    const gratuito = document.querySelector('[data-planid="gratuito"]');
  }
}
