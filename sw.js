/* NevSmart — service worker
 * 1. Guarda en caché la app para funcionar sin conexión.
 * 2. Revisa la nevera en segundo plano (Periodic Background Sync) y avisa.
 * 3. Recibe lo que se comparte con NevSmart (share_target y Acciones de Windows).
 * 4. Pinta el widget "Por vencer" del tablero de widgets de Windows 11.
 * Cambia VERSION en cada publicación para que los usuarios reciban la actualización.
 */
const VERSION = 'nevsmart-v1.3.0';

const ARCHIVOS = [
  './',
  './index.html',
  './privacidad.html',
  './manifest.webmanifest',
  './styles/main.css',
  './assets/fonts/barlow-semi-condensed-400-latin.woff2',
  './assets/fonts/barlow-semi-condensed-400-latin-ext.woff2',
  './assets/fonts/barlow-semi-condensed-700-latin.woff2',
  './assets/fonts/barlow-semi-condensed-700-latin-ext.woff2',
  './data/alimentos.json',
  './data/recetas.json',
  './data/ejemplo.json',
  './assets/icons/favicon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/maskable-512.png',
  './src/app.js',
  './src/core/Router.js',
  './src/core/EventBus.js',
  './src/core/dates.js',
  './src/core/db.js',
  './src/core/dom.js',
  './src/core/texto.js',
  './src/core/compartido.js',
  './widgets/por-vencer.json',
  './widgets/por-vencer-datos.json',
  './widgets/captura-widget.png',
  './src/models/Alimento.js',
  './src/models/NeveraModel.js',
  './src/models/repositories/AlimentoRepository.js',
  './src/models/repositories/HistorialRepository.js',
  './src/models/repositories/AjustesRepository.js',
  './src/models/repositories/CatalogoRepository.js',
  './src/models/services/ShelfLifeService.js',
  './src/models/services/RecipeMatcher.js',
  './src/models/services/AlertService.js',
  './src/views/View.js',
  './src/views/Hoja.js',
  './src/views/componentes.js',
  './src/views/InicioView.js',
  './src/views/InventarioView.js',
  './src/views/AlimentoFormView.js',
  './src/views/RecetasView.js',
  './src/views/RecetaDetalleView.js',
  './src/views/AjustesView.js',
  './src/controllers/Controller.js',
  './src/controllers/AccionesAlimento.js',
  './src/controllers/InicioController.js',
  './src/controllers/InventarioController.js',
  './src/controllers/AlimentoFormController.js',
  './src/controllers/RecetasController.js',
  './src/controllers/RecetaDetalleController.js',
  './src/controllers/AjustesController.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => actualizarWidgets())
  );
});

// Caché primero (rápido y offline); si no está, red y se guarda.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method === 'POST' && new URL(req.url).pathname.endsWith('/compartir')) {
    e.respondWith(recibirCompartido(req));
    return;
  }
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((enCache) => enCache || fetch(req).then((res) => {
      if (res.ok) {
        const copia = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copia));
      }
      return res;
    }))
  );
});

// ---------- Revisión en segundo plano ----------

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'nevsmart-revision') e.waitUntil(revisarNevera().then(actualizarWidgets));
  if (e.tag === 'widget-por-vencer') e.waitUntil(actualizarWidgets());
});

// La app avisa cuando cambia la nevera.
self.addEventListener('message', (e) => {
  if (e.data === 'actualizar-widgets') e.waitUntil(actualizarWidgets());
});

// ---------- Compartir con NevSmart / Acciones de Windows ----------

// Funciona sin conexión: no toca la red, solo pasa los datos a la app por el hash.
async function recibirCompartido(req) {
  const form = await req.formData();
  const datos = { title: form.get('title') ?? '', text: form.get('text') ?? '', url: form.get('url') ?? '' };
  const destino = new URL(`./#/compartido/${encodeURIComponent(JSON.stringify(datos))}`, self.registration.scope);
  return Response.redirect(destino.href, 303);
}

// ---------- Widget "Por vencer" (Windows 11) ----------

const WIDGET = 'por-vencer';

self.addEventListener('widgetinstall', (e) => e.waitUntil(instalarWidget(e.widget)));
self.addEventListener('widgetresume', (e) => e.waitUntil(actualizarWidgets()));
self.addEventListener('widgetuninstall', (e) => e.waitUntil(desinstalarWidget(e.widget)));
self.addEventListener('widgetclick', (e) => {
  const url = { agregar: './#/agregar', nevera: './#/inventario' }[e.action] ?? './#/inicio';
  e.waitUntil(abrirVentana(url));
});

async function instalarWidget(widget) {
  const tag = widget.definition.tag;
  const sync = self.registration.periodicSync;
  if (sync && !(await sync.getTags()).includes(`widget-${tag}`)) {
    // update viene en segundos; Periodic Background Sync pide milisegundos.
    await sync.register(`widget-${tag}`, { minInterval: (widget.definition.update ?? 21600) * 1000 }).catch(() => {});
  }
  await actualizarWidgets();
}

async function desinstalarWidget(widget) {
  if (widget.instances.length <= 1) await self.registration.periodicSync?.unregister(`widget-${widget.definition.tag}`).catch(() => {});
}

async function actualizarWidgets() {
  if (!self.widgets) return;
  try { await pintarWidgets(); } catch (err) { console.warn('Widget sin actualizar', err); }
}

async function pintarWidgets() {
  const widget = await self.widgets.getByTag(WIDGET);
  if (!widget || !widget.instances?.length) return;
  const template = await (await caches.match('./widgets/por-vencer.json') ?? await fetch('./widgets/por-vencer.json')).text();
  const data = JSON.stringify(await datosPorVencer());
  await self.widgets.updateByTag(WIDGET, { template, data });
}

async function datosPorVencer() {
  const db = await abrirDB();
  const alimentos = db.objectStoreNames.contains('alimentos') ? await leer(db, 'alimentos') : [];
  const hoy = hoyISO();
  const limite = sumarDias(hoy, 3);
  const porUsar = alimentos
    .filter((a) => a.fechaLimite && a.fechaLimite <= limite)
    .sort((a, b) => a.fechaLimite.localeCompare(b.fechaLimite));

  const items = porUsar.slice(0, 5).map((a) => {
    const dias = Math.round((new Date(`${a.fechaLimite}T00:00`) - new Date(`${hoy}T00:00`)) / 86400000);
    const cuando = dias < 0 ? 'Venció' : dias === 0 ? 'Hoy' : dias === 1 ? 'Mañana' : `${dias} días`;
    return { nombre: a.nombre, cuando, color: dias <= 1 ? 'Attention' : 'Warning' };
  });
  return {
    titulo: 'Por vencer',
    resumen: !alimentos.length ? 'Tu nevera está vacía.'
      : !porUsar.length ? 'Nada vence en los próximos tres días.'
      : `${porUsar.length} por usar pronto${porUsar.length > items.length ? `; aquí los ${items.length} primeros` : ''}.`,
    items,
  };
}

function abrirVentana(url) {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
    const abierta = ventanas[0];
    if (abierta) { abierta.navigate(url); return abierta.focus(); }
    return self.clients.openWindow(url);
  });
}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data?.url ?? './#/inicio';
  e.waitUntil(abrirVentana(url));
});

function hoyISO() {
  const f = new Date();
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}

function sumarDias(iso, dias) {
  const [y, m, d] = iso.split('-').map(Number);
  const f = new Date(y, m - 1, d + dias);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('nevsmart');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function leer(db, store, clave) {
  return new Promise((resolve, reject) => {
    const s = db.transaction(store, 'readonly').objectStore(store);
    const req = clave === undefined ? s.getAll() : s.get(clave);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function escribir(db, store, valor) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(valor);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function revisarNevera() {
  const db = await abrirDB();
  if (!db.objectStoreNames.contains('alimentos')) return;

  const hoy = hoyISO();
  const limite = sumarDias(hoy, 3);
  const alimentos = await leer(db, 'alimentos');
  const porUsar = alimentos
    .filter((a) => a.fechaLimite >= hoy && a.fechaLimite <= limite)
    .sort((a, b) => a.fechaLimite.localeCompare(b.fechaLimite));

  try {
    if (porUsar.length) await self.navigator.setAppBadge?.(porUsar.length);
    else await self.navigator.clearAppBadge?.();
  } catch { /* sin soporte */ }

  const activos = (await leer(db, 'ajustes', 'avisosActivos'))?.valor;
  const ultimo = (await leer(db, 'ajustes', 'ultimoAviso'))?.valor;
  if (!activos || ultimo === hoy || !porUsar.length) return;

  const nombres = porUsar.slice(0, 3).map((a) => a.nombre).join(', ');
  await self.registration.showNotification('NevSmart', {
    body: `${porUsar.length} alimento(s) por usar pronto: ${nombres}${porUsar.length > 3 ? '…' : ''}`,
    icon: 'assets/icons/icon-192.png',
    badge: 'assets/icons/icon-192.png',
    tag: 'nevsmart-resumen',
    data: { url: './#/inicio' },
  });
  await escribir(db, 'ajustes', { clave: 'ultimoAviso', valor: hoy });
}
