import * as api from './api.js';

const THEME_KEY = 'mp.theme';
const USER_KEY = 'mp.currentUserId';

/* ---------------------------------- theme --------------------------------- */

export function getTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', next === 'dark');
  try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
  window.dispatchEvent(new CustomEvent('mp:theme', { detail: { theme: next } }));
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

/* ------------------------------ current user ------------------------------ */

export function getCurrentUserId() {
  try { return localStorage.getItem(USER_KEY); } catch (e) { return null; }
}

export function setCurrentUserId(id) {
  try {
    if (id) localStorage.setItem(USER_KEY, id);
    else localStorage.removeItem(USER_KEY);
  } catch (e) { /* ignore */ }
  window.dispatchEvent(new CustomEvent('mp:user', { detail: { userId: id } }));
}

export function clearCurrentUser() {
  setCurrentUserId(null);
}

/* --------------------------------- users ---------------------------------- */

let usersCache = null;
let usersPromise = null;

export function peekUsers() {
  return usersCache || [];
}

export function findUser(id) {
  if (!id) return null;
  return peekUsers().find((user) => user.id === id) || null;
}

export async function loadUsers(force) {
  if (force) {
    usersCache = null;
    usersPromise = null;
  }
  if (usersCache) return usersCache;
  if (!usersPromise) {
    usersPromise = api.getUsers({ page: 0, size: 100 })
      .then((page) => {
        usersCache = page.content || [];
        const current = getCurrentUserId();
        if (!findUser(current)) {
          setCurrentUserId(usersCache.length ? usersCache[0].id : null);
        }
        window.dispatchEvent(new CustomEvent('mp:users'));
        return usersCache;
      })
      .catch((error) => {
        usersPromise = null;
        throw error;
      });
  }
  return usersPromise;
}

export function invalidateUsers() {
  usersCache = null;
  usersPromise = null;
}

export function initials(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  return words.slice(0, 2).map((word) => word[0]).join('').toUpperCase();
}
