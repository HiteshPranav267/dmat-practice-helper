// Small helpers shared by the screens.
export const LEVEL_NAMES = { low: 'Low', medium: 'Medium', high: 'High', extreme: 'Extreme', progressive: 'Progressive', mixed: 'Mixed' };

export const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
export const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const header = (title, sub, right = '') =>
  `<header><div class="bar"><strong>dMAT practice</strong><span>${title}</span><span class="right">${right}</span></div><div class="subbar">${sub}</div></header>`;
