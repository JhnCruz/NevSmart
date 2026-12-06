/**
 * Punto de arranque de NevSmart.
 * Aquí se ensamblan las tres capas (Modelo, Vista, Controlador) y el router.
 * Es el único archivo que conoce a todas las piezas.
 */
import { Router } from './core/Router.js';
import { hoyISO } from './core/dates.js';
import { nombreDesdeCompartido, nombreDesdeProtocolo } from './core/compartido.js';

// Modelo
import { NeveraModel } from './models/NeveraModel.js';
import { AlimentoRepository } from './models/repositories/AlimentoRepository.js';
import { HistorialRepository } from './models/repositories/HistorialRepository.js';
import { AjustesRepository } from './models/repositories/AjustesRepository.js';
import { CatalogoRepository } from './models/repositories/CatalogoRepository.js';
import { ShelfLifeService } from './models/services/ShelfLifeService.js';
import { RecipeMatcher } from './models/services/RecipeMatcher.js';
import { AlertService } from './models/services/AlertService.js';

// Vistas
import { InicioView } from './views/InicioView.js';
import { InventarioView } from './views/InventarioView.js';
import { AlimentoFormView } from './views/AlimentoFormView.js';
import { RecetasView } from './views/RecetasView.js';
import { RecetaDetalleView } from './views/RecetaDetalleView.js';
import { AjustesView } from './views/AjustesView.js';

// Controladores
import { AccionesAlimento } from './controllers/AccionesAlimento.js';
import { InicioController } from './controllers/InicioController.js';
import { InventarioController } from './controllers/InventarioController.js';
import { AlimentoFormController } from './controllers/AlimentoFormController.js';
import { RecetasController } from './controllers/RecetasController.js';
import { RecetaDetalleController } from './controllers/RecetaDetalleController.js';
import { AjustesController } from './controllers/AjustesController.js';

async function iniciar() {
  const raiz = document.getElementById('vista');

  const model = new NeveraModel({
    alimentoRepo: new AlimentoRepository(),
    historialRepo: new HistorialRepository(),
    ajustesRepo: new AjustesRepository(),
    catalogo: new CatalogoRepository(),
    shelfLife: new ShelfLifeService(),
    recetas: new RecipeMatcher(),
    alertas: new AlertService(),
  });

  const router = new Router();
  const acciones = new AccionesAlimento({ model, router });
  const crear = (Ctrl, View) => new Ctrl({ model, view: new View(), raiz, router, acciones });

  const ctrl = {
    inicio: crear(InicioController, InicioView),
    inventario: crear(InventarioController, InventarioView),
    formulario: crear(AlimentoFormController, AlimentoFormView),
    recetas: crear(RecetasController, RecetasView),
    receta: crear(RecetaDetalleController, RecetaDetalleView),
    ajustes: crear(AjustesController, AjustesView),
  };

  let actual = null;
  const activar = (c) => (params) => {
    actual = c;
    c.mostrar(params);
    window.scrollTo(0, 0);
  };

  // Observer: cuando el modelo cambia, se refresca la pantalla visible.
  model.on('cambio', () => {
    actual?.refrescar();
    navigator.serviceWorker?.controller?.postMessage('actualizar-widgets');
  });

  // Pide al navegador no borrar la nevera si falta espacio (se ignora si no hay soporte).
  // Se registra antes de cargar datos para que la app funcione sin conexión aunque la carga falle.
  registrarServiceWorker();
  navigator.storage?.persist?.().catch(() => {});
  await model.cargar();
  recibirProtocolo();

  router
    .agregar('/inicio', activar(ctrl.inicio))
    .agregar('/inventario', activar(ctrl.inventario))
    .agregar('/inventario/:zona', activar(ctrl.inventario))
    .agregar('/agregar', activar(ctrl.formulario))
    .agregar('/agregar/:nombre', activar(ctrl.formulario))
    .agregar('/compartido/:datos', ({ datos }) => abrirCompartido(router, datos))
    .agregar('/editar/:id', activar(ctrl.formulario))
    .agregar('/recetas', activar(ctrl.recetas))
    .agregar('/receta/:id', activar(ctrl.receta))
    .agregar('/ajustes', activar(ctrl.ajustes))
    .porDefecto('#/inicio')
    .alCambiar(marcarNavegacion)
    .iniciar();

  // Si la app queda abierta y cambia el día, el semáforo debe actualizarse.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') actual?.refrescar();
  });

  revisarAvisoDiario(model);
}

/** Llega desde Compartir o una Acción de Windows (el service worker redirige aquí). */
function abrirCompartido(router, datos) {
  let nombre = '';
  try { nombre = nombreDesdeCompartido(JSON.parse(datos)); } catch { /* datos dañados */ }
  router.ir(nombre ? `#/agregar/${encodeURIComponent(nombre)}` : '#/agregar');
}

/** Abrir un enlace web+nevsmart://agregar/<alimento> llega como ?protocolo=… */
function recibirProtocolo() {
  const params = new URLSearchParams(location.search);
  if (!params.has('protocolo')) return;
  const nombre = nombreDesdeProtocolo(params.get('protocolo'));
  history.replaceState(null, '', `${location.pathname}${nombre ? `#/agregar/${encodeURIComponent(nombre)}` : '#/agregar'}`);
}

function marcarNavegacion(patron) {
  const seccion = { '/editar/:id': '/inventario', '/inventario/:zona': '/inventario', '/agregar/:nombre': '/agregar', '/receta/:id': '/recetas' }[patron] ?? patron;
  document.querySelectorAll('.navegacion a').forEach((a) => {
    if (a.dataset.ruta === seccion) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

async function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('sw.js');
  } catch (e) {
    console.warn('No se pudo registrar el service worker', e);
  }
}

/** Al abrir la app: un aviso al día como máximo si hay alimentos por caducar. */
async function revisarAvisoDiario(model) {
  const hoy = hoyISO();
  const activos = await model.leerAjuste('avisosActivos', false);
  if (!activos || model.alertas.permiso !== 'granted') return;
  if ((await model.leerAjuste('ultimoAviso', null)) === hoy) return;
  const { porUsar, texto } = model.resumen(hoy);
  if (porUsar === 0) return;
  if (await model.alertas.notificar('NevSmart', texto)) await model.ajustesRepo.escribir('ultimoAviso', hoy);
}

iniciar().catch((e) => {
  console.error(e);
  document.getElementById('vista').innerHTML =
    '<div class="vacio"><h2>NevSmart no pudo abrir tus datos</h2><p class="secundario">Recarga la página. Si sigue igual, revisa que el navegador permita guardar datos de sitios.</p></div>';
});
