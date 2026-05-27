/* storage.js — Base de datos local + sesión */
'use strict';
const DB_KEY = 'ca_users', SESSION_KEY = 'ca_session', STREAK_KEY = 'ca_streak';

const Storage = {
  getUsers() { try { return JSON.parse(localStorage.getItem(DB_KEY)) || []; } catch { return []; } },
  saveUsers(u) { localStorage.setItem(DB_KEY, JSON.stringify(u)); },

  register(data) {
    const users = this.getUsers();
    if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase()))
      return { ok: false, error: 'Este correo electrónico ya está registrado.' };
    if (users.find(u => u.username.toLowerCase() === data.username.toLowerCase()))
      return { ok: false, error: 'Este nombre de usuario ya está en uso.' };
    const user = {
      id: 'ca_' + Date.now(),
      ...data,
      password: this.hash(data.password),
      registeredAt: new Date().toISOString(),
      xp: 0, streak: 0, logros: 0, plan: 'gratis', gamesTotal: 0
    };
    users.push(user);
    this.saveUsers(users);
    return { ok: true, user };
  },

  findUser(id) {
    return this.getUsers().find(u =>
      u.email.toLowerCase() === id.toLowerCase() ||
      u.username.toLowerCase() === id.toLowerCase()
    ) || null;
  },

  login(id, pw) {
    const u = this.findUser(id);
    if (!u) return { ok: false, error: 'Usuario o correo no encontrado.' };
    if (u.password !== this.hash(pw)) return { ok: false, error: 'Contraseña incorrecta. Intenta de nuevo.' };
    return { ok: true, user: u };
  },

  isUsernameAvailable(u) {
    return !this.getUsers().find(x => x.username.toLowerCase() === u.toLowerCase());
  },

  saveSession(u) {
    const s = {
      id: u.id, nombre: u.nombre, username: u.username,
      email: u.email, plan: u.plan, xp: u.xp,
      streak: u.streak, logros: u.logros,
      loginAt: new Date().toISOString()
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    return s;
  },

  getSession() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null; } catch { return null; } },
  clearSession() { sessionStorage.removeItem(SESSION_KEY); },

  updateSession(data) {
    const s = this.getSession();
    if (!s) return;
    Object.assign(s, data);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  },

  getStreakState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}');
      const today = new Date().toDateString();
      if (raw.date !== today) {
        const ns = {
          date: today, gamesPlayed: 0, chattedToday: false,
          streakActivated: false,
          currentStreak: raw.currentStreak || 0,
          lastStreakDate: raw.lastStreakDate || null,
          totalXP: raw.totalXP || 0,
          logros: raw.logros || 0
        };
        if (raw.lastStreakDate) {
          const diff = (new Date(today) - new Date(raw.lastStreakDate)) / (1000 * 60 * 60 * 24);
          if (diff > 1) ns.currentStreak = 0;
        }
        localStorage.setItem(STREAK_KEY, JSON.stringify(ns));
        return ns;
      }
      return raw;
    } catch {
      return { date: new Date().toDateString(), gamesPlayed: 0, chattedToday: false, streakActivated: false, currentStreak: 0, lastStreakDate: null, totalXP: 0, logros: 0 };
    }
  },

  saveStreakState(s) { localStorage.setItem(STREAK_KEY, JSON.stringify(s)); },

  hash(pw) {
    let h = 0;
    for (let i = 0; i < pw.length; i++) { h = ((h << 5) - h) + pw.charCodeAt(i); h = h & h; }
    return 'ca_' + Math.abs(h).toString(16) + '_' + pw.length;
  }
};
