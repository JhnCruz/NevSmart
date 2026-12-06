/**
 * Envoltorio mínimo con promesas sobre IndexedDB.
 * Solo lo usan los repositorios (capa de Modelo).
 */
export const DB_NOMBRE = 'nevsmart';
export const DB_VERSION = 1;

export const STORES = {
  alimentos: 'alimentos',   // inventario actual
  historial: 'historial',   // alimentos que salieron (consumidos / desperdiciados)
  ajustes: 'ajustes',       // clave-valor: preferencias y factores personales
};

let conexion;

export function abrirDB() {
  if (conexion) return conexion;
  conexion = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NOMBRE, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.alimentos)) {
        const s = db.createObjectStore(STORES.alimentos, { keyPath: 'id' });
        s.createIndex('fechaLimite', 'fechaLimite');
      }
      if (!db.objectStoreNames.contains(STORES.historial)) {
        const s = db.createObjectStore(STORES.historial, { keyPath: 'id' });
        s.createIndex('fechaSalida', 'fechaSalida');
      }
      if (!db.objectStoreNames.contains(STORES.ajustes)) {
        db.createObjectStore(STORES.ajustes, { keyPath: 'clave' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return conexion;
}

async function operar(store, modo, fn) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, modo);
    const resultado = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(resultado?.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const db = {
  todos: (store) => operar(store, 'readonly', (s) => s.getAll()),
  obtener: (store, clave) => operar(store, 'readonly', (s) => s.get(clave)),
  guardar: (store, valor) => operar(store, 'readwrite', (s) => s.put(valor)),
  eliminar: (store, clave) => operar(store, 'readwrite', (s) => s.delete(clave)),
  vaciar: (store) => operar(store, 'readwrite', (s) => s.clear()),
};
