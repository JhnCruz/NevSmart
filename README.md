# NevSmart 🧊🌿

**Tu nevera inteligente.** NevSmart es una PWA para registrar los alimentos que guardas, saber cuáles usar primero, calcular cuánto duran los alimentos frescos sin fecha impresa y descubrir recetas que aprovechan lo que está por caducar.

Uso personal, 100 % local (sin servidor ni cuentas), funciona sin internet y está lista para empaquetarse para la **Microsoft Store**.

---

## Funciones

| Función | Detalle |
|---|---|
| Inventario por zona | Refrigerador, congelador y despensa, con búsqueda y filtros |
| Catálogo inteligente | ~65 alimentos comunes con icono, unidad, zona sugerida y vida útil de referencia |
| Tres tipos de fecha | **Caducidad** (etiqueta), **consumo preferente** (etiqueta) y **estimada** por NevSmart |
| Vida útil de frescos | Cálculo según zona, estado (entero/cortado/cocinado) y madurez |
| Aprendizaje personal | Si algo se echa a perder antes (o dura más), NevSmart ajusta sus estimaciones para ti |
| Semáforo | 🟢 fresco · 🟡 úsalo pronto (≤3 días) · 🔴 urgente (≤1 día) · ⚫ vencido |
| Recetas | 35 recetas en español, ordenadas por lo que urge gastar; filtro "tengo todo" / "me faltan 1–2" |
| "Ya la cociné" | Retira de la nevera los ingredientes usados en un paso |
| Avisos | Resumen al abrir, contador en el icono y revisión en segundo plano (Edge/Chrome instalada) |
| Respaldo | Exportar/importar JSON, datos de ejemplo y borrado total |
| Diseño | Móvil y escritorio, modo claro/oscuro, accesible con teclado |

## Cómo se calcula la vida útil

```
vida = vida_base[alimento][zona] × factor_estado × factor_madurez × factor_personal
```

- **vida_base**: tabla en `data/alimentos.json` (días por zona; `null` = no recomendado, p. ej. papa en refrigerador).
- **estado**: cortado/abierto usa el valor `abierto` del catálogo (o 40 % de la base). Cocinado = 4 días en refrigerador, 60 en congelador.
- **madurez** (frutas y verduras): verde ×1.3 · en su punto ×1 · muy maduro ×0.6.
- **factor personal**: empieza en 1. Al retirar un alimento con fecha estimada:
  - "Se echó a perder" antes de lo estimado → baja.
  - "Me lo comí" después de lo estimado y estaba bien → sube.
  - Se ajusta al 50 % de la diferencia y se limita entre 0.4 y 1.8, para que un caso raro no lo descontrole.

> Las vidas útiles son orientativas. La app lo indica en Ajustes y en la política de privacidad.

## Publicar en Render

`render.yaml` deja todo listo como **sitio estático** (plan gratuito, HTTPS automático):

1. Sube los cambios a GitHub (`git push`).
2. En [render.com](https://render.com): **New › Blueprint**, elige el repositorio `NevSmart` y acepta.
3. Render copia solo los archivos de la app a `dist/` y la publica en `https://nevsmart.onrender.com` (o el nombre libre que te asigne).

Detalles ya configurados: `sw.js`, `index.html` y el manifest se sirven con `Cache-Control: no-cache` para que las actualizaciones lleguen; el manifest va con su tipo `application/manifest+json`.

Esa URL pública es la que se usa en [PWABuilder](https://www.pwabuilder.com) para generar el paquete de la Microsoft Store.

## Integración con Windows y Microsoft Edge

| Función | Dónde está | Cómo probarla |
|---|---|---|
| Barra de título integrada (Window Controls Overlay) | `display_override` en el manifest, `.barra-ventana` en `index.html` y `main.css` | Instala la app en Edge y pulsa el botón ˄ de la barra de título. En DevTools › Application › Manifest se puede simular. |
| Compartir receta (Web Share API) | botón «Compartir receta» en el detalle | Solo aparece si el navegador admite `navigator.share`. |
| Recibir contenido (`share_target`) | manifest + `recibirCompartido()` en `sw.js` | Con la app instalada, comparte un texto («Aguacates») desde otra app: abre «Agregar alimento» con el nombre. Funciona sin conexión. |
| Accesos directos (`shortcuts`) | manifest | Clic derecho en el icono de la barra de tareas o de Inicio. |
| Widget «Por vencer» (Windows 11) | manifest `widgets`, `widgets/por-vencer.json` (Adaptive Card), eventos `widget*` en `sw.js` | Requiere WinAppSDK 1.2 y el Modo de desarrollador. Instala la app, pulsa Win+W › Agregar widgets. Se actualiza cuando cambia la nevera y cada 6 h. |
| Panel lateral de Edge (`edge_side_panel`) | manifest | `edge://settings/sidebar` › abrir la página en la barra lateral. **Microsoft lo marcó como obsoleto (julio de 2026).** |
| Protocolo `web+nevsmart://agregar/<alimento>` | `protocol_handlers` + `recibirProtocolo()` en `app.js` | Abre `web+nevsmart://agregar/Leche` con la app instalada. |
| Acciones de Windows (App Actions) | `ActionsManifest.json` + `share_target` + `protocol_handlers` + `launch_handler` | Empaqueta con PWABuilder (la URL debe ser HTTPS pública), sube `ActionsManifest.json` en la sección Actions, instala con `install.ps1` y prueba con «Actions test site». Requiere Windows 11 Insider 26120.4151 o posterior. |

Al publicar una versión nueva, cambia `VERSION` en `sw.js`.

---

## Arquitectura MVC

JavaScript puro con módulos ES, sin frameworks ni dependencias. Cada capa tiene una sola responsabilidad:

```
NevSmart/
├── index.html               Estructura de la app (cabecera, navegación, contenedor)
├── manifest.webmanifest     Metadatos de instalación (PWA / Store)
├── sw.js                    Service worker: offline + revisión periódica + notificaciones
├── privacidad.html          Política de privacidad (requisito de la Store)
├── styles/main.css          Estilos e identidad visual
├── data/                    Datos de referencia de solo lectura
│   ├── alimentos.json         Catálogo y vidas útiles
│   └── recetas.json           Recetas
├── assets/icons, screenshots
├── tests/                   Pruebas unitarias (node --test)
└── src/
    ├── app.js               Ensambla Modelo + Vistas + Controladores + Router
    ├── core/                Infraestructura sin reglas de negocio
    │   ├── Router.js          Router por hash (#/ruta/:id)
    │   ├── EventBus.js        Patrón Observer
    │   ├── db.js              Envoltorio de IndexedDB
    │   ├── dates.js, texto.js, dom.js
    ├── models/              ── MODELO ──
    │   ├── Alimento.js        Entidad + validación + semáforo
    │   ├── NeveraModel.js     Estado y casos de uso; emite 'cambio'
    │   ├── repositories/      Persistencia (IndexedDB y catálogo JSON)
    │   └── services/          Lógica pura: ShelfLife, RecipeMatcher, Alert
    ├── views/               ── VISTA ──  (solo pintan y avisan de las acciones del usuario)
    │   ├── View.js            Base: montar, pintar, delegar eventos
    │   ├── Hoja.js            Diálogo modal reutilizable
    │   ├── componentes.js     Tarjetas y fragmentos compartidos
    │   └── *View.js           Una vista por pantalla
    └── controllers/         ── CONTROLADOR ──
        ├── Controller.js      Base + preparación de datos para la vista
        ├── AccionesAlimento.js  Acciones compartidas (consumir, mover, editar…)
        └── *Controller.js     Un controlador por pantalla
```

### Reglas que se respetan

1. **El Modelo** no toca el DOM. `NeveraModel` extiende `EventBus` y emite `cambio`; no sabe quién lo escucha.
2. **La Vista** no tiene lógica de negocio ni accede a datos: recibe un *modelo de vista* ya preparado y llama a los manejadores (`alGuardar`, `alBuscar`…) que le da su controlador.
3. **El Controlador** traduce intenciones del usuario en llamadas al modelo y prepara los datos que pinta la vista.
4. **Los servicios** (`ShelfLifeService`, `RecipeMatcher`) son puros: no dependen del navegador, así que se prueban con Node.
5. **Inyección de dependencias**: `app.js` es el único archivo que crea y conecta las piezas.

### Flujo típico: "Se echó a perder"

```
Usuario toca la tarjeta ─► InventarioView ─► alElegirAlimento(id)
  ─► AccionesAlimento (controlador) abre la Hoja ─► elige "Se echó a perder"
  ─► NeveraModel.retirar(id, motivo)
        ├─ HistorialRepository.registrar()
        ├─ AlimentoRepository.eliminar()
        ├─ ShelfLifeService.aprender()  →  AjustesRepository ('factores')
        └─ emit('cambio')
  ─► app.js: controlador activo.refrescar() ─► la vista se vuelve a pintar
```

---

## Ejecutar en local

Una PWA necesita servirse por `http://localhost` o HTTPS (no basta con abrir `index.html` con doble clic).

```bash
# Opción 1 (Python)
python -m http.server 8080

# Opción 2 (Node)
npx serve .
```

Abre `http://localhost:8080`. En Ajustes → **Cargar datos de ejemplo** para probarla con datos.

**Pruebas unitarias** (Node 18 o superior):

```bash
npm test
```

> Durante el desarrollo, el service worker guarda los archivos en caché. Si no ves tus cambios: en DevTools → Application → Service workers marca **Update on reload**, o sube `VERSION` en `sw.js`.

---

## Publicar en la Microsoft Store

### 1. Hospedar con HTTPS (gratis)

**GitHub Pages**: sube la carpeta a un repositorio → Settings → Pages → *Deploy from branch* (`main`, `/root`). Quedará en `https://TU-USUARIO.github.io/nevsmart/`.

Alternativas: Azure Static Web Apps, Netlify o Cloudflare Pages. Todas las rutas son relativas, así que funciona en una subcarpeta sin cambios.

### 2. Antes de publicar

- [ ] En `privacidad.html` reemplaza `[tu correo de contacto]`.
- [ ] Revisa nombre y descripción en `manifest.webmanifest`.
- [ ] Sube `VERSION` en `sw.js` en cada actualización.

### 3. Cuenta de desarrollador

Crea tu cuenta **individual** en [storedeveloper.microsoft.com](https://storedeveloper.microsoft.com) con una cuenta personal de Microsoft (el registro individual es gratuito). Después, en **Partner Center** → *Apps and games* → *New product* → **MSIX or PWA app**, reserva el nombre **NevSmart**. En *Product identity* copia **Package ID**, **Publisher ID** y **Publisher display name**.

### 4. Empaquetar con PWABuilder

1. Entra a [pwabuilder.com](https://www.pwabuilder.com) y pega la URL de tu app publicada.
2. Revisa la ficha de evaluación: manifest, service worker e iconos ya están preparados.
3. **Package for stores → Windows**, y pega los tres datos de Partner Center.
4. Descarga el `.zip` (incluye el `.msixbundle` y una guía).

### 5. Enviar

En Partner Center → **Start your submission**: sube el paquete, añade capturas (en `assets/screenshots/` hay unas listas), descripción, categoría *Food & dining*, clasificación por edades y la **URL de la política de privacidad** (`https://…/privacidad.html`). Envía a certificación.

> Las actualizaciones del contenido no requieren un nuevo paquete: la app de la Store carga tu sitio. Solo hay que volver a empaquetar si cambias el manifest (nombre, iconos…).

---

## Ideas para la siguiente versión

- Escáner de código de barras (`BarcodeDetector`) + datos de producto de Open Food Facts.
- Lista de compras generada con lo que se terminó o falta para una receta.
- Gráfica mensual de aprovechamiento vs. desperdicio.
- Sincronización entre dispositivos (necesitaría backend y cuentas).

## Créditos de datos

Las vidas útiles de referencia se inspiran en guías públicas de conservación de alimentos (USDA FoodKeeper) y se redondearon para uso doméstico. Las recetas son originales de este proyecto.
