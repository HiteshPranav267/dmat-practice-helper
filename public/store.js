// Where finished attempts are kept. Run locally with server.js they are files in data/;
// on a static host such as GitHub Pages they stay in this browser (IndexedDB).
const useServer = ['localhost', '127.0.0.1'].includes(location.hostname);

export const whereSaved = useServer ? 'in the data folder' : 'in this browser only';

// ---------- server ----------
async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

// ---------- browser ----------
let database = null;

function open() {
  database ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('dmat-practice', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('attempts', { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return database;
}

// Runs one operation and resolves once its transaction has been committed.
async function run(mode, operation) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('attempts', mode);
    const req = operation(tx.objectStore('attempts'));
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(tx.error);
  });
}

// ---------- used by the app ----------
export async function listAttempts() {
  if (useServer) return request('api/attempts');
  const all = await run('readonly', (s) => s.getAll());
  return all.map(({ questions, ...summary }) => summary).sort((a, b) => b.finishedAt - a.finishedAt);
}

export const getAttempt = (id) =>
  useServer ? request(`api/attempts/${id}`) : run('readonly', (s) => s.get(id));

export async function saveAttempt(attempt) {
  if (useServer) {
    await request('api/attempts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(attempt),
    });
  } else {
    await run('readwrite', (s) => s.put(attempt));
    // Ask the browser not to clear the history when it runs short of space.
    navigator.storage?.persist?.();
  }
}
