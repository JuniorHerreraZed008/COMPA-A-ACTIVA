/* gamification.js — Rachas, XP y logros */
'use strict';
const Gamification = {
  state: null,

  init() {
    this.state = Storage.getStreakState();
    this.updateUI();
    this.updateGameBadge();
  },

  addGame() {
    this.state = Storage.getStreakState();
    this.state.gamesPlayed = Math.min((this.state.gamesPlayed || 0) + 1, 10);
    this.state.totalXP = (this.state.totalXP || 0) + 20;
    if (!this.state.streakActivated && this.state.gamesPlayed >= 3)
      this.activateStreak('juegos');
    Storage.saveStreakState(this.state);
    Storage.updateSession({ xp: this.state.totalXP, streak: this.state.currentStreak });
    this.updateUI();
    this.updateGameBadge();
  },

  addChat() {
    this.state = Storage.getStreakState();
    if (!this.state.chattedToday) {
      this.state.chattedToday = true;
      this.state.totalXP = (this.state.totalXP || 0) + 10;
      if (!this.state.streakActivated) this.activateStreak('chat');
      Storage.saveStreakState(this.state);
      Storage.updateSession({ xp: this.state.totalXP, streak: this.state.currentStreak });
      this.updateUI();
    }
  },

  activateStreak(via) {
    this.state.streakActivated = true;
    this.state.currentStreak = (this.state.currentStreak || 0) + 1;
    this.state.lastStreakDate = new Date().toDateString();
    this.state.totalXP = (this.state.totalXP || 0) + 50;
    if ([7, 30, 100].includes(this.state.currentStreak)) {
      this.state.logros = (this.state.logros || 0) + 1;
      const msgs = { 7: '¡7 días seguidos! Eres constante 🏅', 30: '¡Un mes activo! Increíble 🥇', 100: '¡100 días! Leyenda de Compañía Activa 👑' };
      showToast('success', '🏆 ¡Nuevo logro!', msgs[this.state.currentStreak]);
    }
    Storage.saveStreakState(this.state);
    Storage.updateSession({ streak: this.state.currentStreak, xp: this.state.totalXP, logros: this.state.logros || 0 });
    const reason = via === 'juegos' ? '¡Completaste 3 juegos hoy!' : '¡Enviaste un mensaje hoy!';
    showToast('streak', '🔥 ¡Racha activada!', `${reason} · Día ${this.state.currentStreak} · +50 XP`);
    this.updateUI();
    // Marcar opciones como completadas
    if (via === 'juegos') document.getElementById('spc-opt-games')?.classList.add('done');
    if (via === 'chat')   document.getElementById('spc-opt-chat')?.classList.add('done');
    const fill = document.getElementById('spc-fill');
    if (fill) { fill.style.width = '100%'; fill.classList.add('done'); }
  },

  updateUI() {
    if (!this.state) return;
    const s = this.state;
    const map = {
      'tb-streak': s.currentStreak, 'sb-streak-num': s.currentStreak,
      'tb-xp': s.totalXP, 'sb-xp-num': s.totalXP,
      's-streak': s.currentStreak, 's-xp': s.totalXP,
      's-logros': s.logros || 0, 'g-count': s.gamesPlayed || 0
    };
    for (const [id, val] of Object.entries(map)) {
      const el = document.getElementById(id); if (el) el.textContent = val;
    }
    const pct = Math.min(((s.gamesPlayed || 0) / 3) * 100, 100);
    const fill = document.getElementById('spc-fill'); if (fill) fill.style.width = pct + '%';
    const pill = document.getElementById('spc-pill'); if (pill) pill.textContent = `${s.gamesPlayed || 0} / 3 juegos`;
    if (s.chattedToday) document.getElementById('spc-opt-chat')?.classList.add('done');
    if ((s.gamesPlayed || 0) >= 3) document.getElementById('spc-opt-games')?.classList.add('done');
  },

  updateGameBadge() {
    const s = Storage.getStreakState();
    const g = s.gamesPlayed || 0;
    ['sb-game-badge', 'bn-game-badge'].forEach(id => {
      const el = document.getElementById(id); if (el) el.textContent = g + '/3';
    });
    const t = document.getElementById('gpp-text'); if (t) t.textContent = `${g} de 3 completados hoy`;
    const f = document.getElementById('gpp-fill'); if (f) f.style.width = Math.min((g / 3) * 100, 100) + '%';
    const c = document.getElementById('g-count'); if (c) c.textContent = g;
  }
};
