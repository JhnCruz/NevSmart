---
name: NevSmart
description: La nevera como un fichero de cocina; cada alimento es una ficha con su fecha sellada.
colors:
  caja-carton: "#EFE9DD"
  ficha-cartulina: "#FFFDF8"
  filete-renglon: "#E6DDCC"
  tinta: "#1F2A2E"
  tinta-secundaria: "#605A50"
  tapa-jitomate: "#B83A22"
  tapa-texto: "#FFF4EE"
  tapa-tenue: "#FFE2D6"
  accion-honda: "#962C17"
  enlace-ladrillo: "#A8341D"
  mostaza: "#F2C14E"
  mostaza-honda: "#E3AD2F"
  mostaza-suave: "#FCEFC9"
  sep-refrigerador: "#A9CDEE"
  sep-congelador: "#CEC8EC"
  sep-despensa: "#AFD9BB"
  fresco: "#2F7A4C"
  pronto: "#8F5F00"
  pronto-borde: "#D69A1B"
  vencido: "#7A746B"
typography:
  display:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4.8vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 3.8vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  title-sm:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.005em"
  sello:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  body:
    fontFamily: "Segoe UI Variable Text, Segoe UI, system-ui, -apple-system, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Segoe UI Variable Text, Segoe UI, system-ui, -apple-system, Roboto, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    letterSpacing: "0.04em"
rounded:
  sm: "10px"
  md: "12px"
  lg: "16px"
  xl: "18px"
  pill: "99px"
spacing:
  xs: "4px"
  sm: "10px"
  md: "14px"
  lg: "22px"
  xl: "36px"
  2xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.tapa-jitomate}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.accion-honda}"
  button-contorno:
    backgroundColor: "{colors.ficha-cartulina}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "0 18px"
    height: "44px"
  button-agregar:
    backgroundColor: "{colors.mostaza}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  button-agregar-hover:
    backgroundColor: "{colors.mostaza-honda}"
  input:
    backgroundColor: "{colors.ficha-cartulina}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "46px"
  pestana:
    backgroundColor: "{colors.mostaza}"
    textColor: "{colors.tinta}"
    typography: "{typography.title-sm}"
    rounded: "12px 12px 0 0"
    padding: "9px 18px 8px"
    height: "42px"
  pestana-activa:
    backgroundColor: "{colors.ficha-cartulina}"
    padding: "12px 18px 10px"
  ficha:
    backgroundColor: "{colors.ficha-cartulina}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.lg}"
    padding: "12px 22px"
  sello-urgente:
    backgroundColor: "{colors.tapa-jitomate}"
    textColor: "#FFFFFF"
    typography: "{typography.sello}"
    rounded: "{rounded.sm}"
    padding: "7px 11px 8px"
  sello-pronto:
    textColor: "{colors.pronto}"
    typography: "{typography.sello}"
    rounded: "{rounded.sm}"
    padding: "5px 10px 6px"
  nav-lateral:
    backgroundColor: "{colors.tapa-jitomate}"
    textColor: "{colors.tapa-tenue}"
    width: "248px"
  nav-lateral-activo:
    backgroundColor: "{colors.ficha-cartulina}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
---

# Design System: NevSmart

## Overview

**Creative North Star: "El fichero de cocina"**

La nevera se lee como la caja de fichas de recetas de una cocina: la tapa esmaltada color jitomate es la barra lateral, el fondo es el cartón tibio de la caja, cada zona (refrigerador, congelador, despensa) es un separador de color pastel y cada alimento es una ficha de cartulina con su fecha sellada. El sistema es de uso diario y denso en información, pero cálido y físico: todo lo que se ve es papel, tinta y sellos, nunca paneles grises de inventario.

El estado de un alimento se codifica siempre por tres canales a la vez: color, forma y tamaño. Urgente es un sello lleno, rojo y el más grande; pronto es un sello con contorno mostaza, algo menor e inclinado; fresco es el número limpio en verde, sin caja; vencido es el número tachado en gris. Así la urgencia se distingue sin depender del color y se jerarquiza por escala fija.

El movimiento es mínimo y táctil: las pestañas separadoras se asoman y la activa se levanta para fundirse con su ficha; la hoja de diálogo entra con un leve giro de papel. Todo se apaga con reducción de movimiento.

**Key Characteristics:**
- Tapa jitomate (barra lateral de 248px en escritorio, barra inferior en móvil) como único plano de color saturado grande.
- Fichas de cartulina con un único filete rojo de 2px cerca del borde superior y el canto de la ficha siguiente asomando debajo.
- Separadores de zona en pastel con esquinas superiores redondeadas; el elegido toma el color de la ficha.
- Sellos de fecha en Barlow Semi Condensed con cifras tabulares; el estado se lee por forma, color y tamaño.
- Mostaza reservada para "Agregar", selección de texto y realces cálidos de hover.
- Respeta el modo oscuro del sistema: la caja se vuelve madera oscura y la tapa conserva su jitomate.

## Colors

Una paleta de papel y tinta tibia con un solo rojo esmaltado, un amarillo mostaza de acción y pasteles de archivo para las zonas.

### Primary
- **Jitomate esmaltado** (tapa-jitomate): la tapa de la caja (barra lateral, barra inferior, favicon), el botón primario, el sello urgente, el filete rojo de las fichas, el anillo de foco y el subrayado de cabeceras. Es el mismo valor para acción y urgencia; oscurecido desde el #C8402E del contrato para que el texto claro sobre la tapa pase contraste.
- **Jitomate hondo** (accion-honda): hover del botón primario.
- **Ladrillo de enlace** (enlace-ladrillo): enlaces de texto sobre cartulina.

### Secondary
- **Mostaza** (mostaza): el botón "Agregar alimento", la selección de texto, el foco sobre la tapa, el separador "Por vencer" y la base de los hovers cálidos (mezclada al 14–18% con la cartulina).
- **Mostaza honda** (mostaza-honda): hover de "Agregar" y borde de sugerencias en hover.
- **Mostaza suave** (mostaza-suave): fondo de franjas informativas y de la estimación de vida útil.

### Tertiary
- **Azul cielo de refrigerador** (sep-refrigerador), **lila-gris de congelador** (sep-congelador), **pistache de despensa** (sep-despensa): exclusivamente para separadores de zona y etiquetas de zona (mezcladas al 70% con la cartulina). No son colores de acción.
- **Semáforo**: fresco (verde), pronto (ámbar oscuro para texto, con pronto-borde para el contorno del sello), urgente (el jitomate) y vencido (gris piedra).

### Neutral
- **Cartón de caja** (caja-carton): fondo de la app y fondo de campos de solo lectura.
- **Cartulina** (ficha-cartulina): toda superficie de contenido: fichas, formularios, bloques, hoja de diálogo, pestaña activa.
- **Filete de renglón** (filete-renglon): líneas de 1px entre renglones y bordes de campos en reposo.
- **Tinta** (tinta): texto principal; también el texto fijo sobre mostaza en ambos modos.
- **Tinta secundaria** (tinta-secundaria): metadatos, ayudas, placeholders, cabeceras de columna.

### Modo oscuro
El modo oscuro no es una inversión: la caja pasa a madera oscura (#171412), la cartulina a #23201C, los filetes a #39322B y la tinta a #F2EBE1 / #B9AFA1. La tapa, la acción y el sello urgente conservan #B83A22 con texto blanco; el hover de acción sube a #CC4429. Todo texto rojo sobre fondo oscuro (enlaces, avisos, cifras urgentes, botón peligro) usa #FF9A82. Los separadores bajan a tonos profundos (#34506A, #46405F, #355744, #6E5418), fresco sube a #7FCB98, pronto a #F0C05A y la mostaza a #E9B949 con mostaza suave #3A2F16.

### Named Rules
**The Un Solo Rojo Rule.** Hay un rojo en todo el sistema (#B83A22) y significa a la vez "la caja" y "actúa o usa ya". No se introducen otros rojos ni naranjas; para texto rojo sobre oscuro se usa únicamente #FF9A82.

**The Pastel Es Lugar Rule.** Los tres pasteles de zona nombran un lugar de la nevera y nada más. Nunca se usan para estado, acción ni decoración.

**The Tinta Fija Sobre Mostaza Rule.** Sobre mostaza el texto y los trazos son siempre tinta #1F2A2E, también en modo oscuro.

## Typography

**Display Font:** Barlow Semi Condensed 700 (autohospedada; respaldo Bahnschrift, Segoe UI)
**Body Font:** Segoe UI Variable Text (con Segoe UI, system-ui, Roboto)
**Label/Mono Font:** la misma de cuerpo; las cifras usan `tabular-nums`.

**Character:** Una condensada de linaje DIN, como los rótulos impresos de un fichero o una etiqueta de caducidad, sobre el cuerpo nativo de Windows, que es el sistema donde vive la PWA. La condensada lleva títulos, sellos, conteos y tiempos; todo lo que se lee de corrido va en Segoe.

### Hierarchy
- **Display** (700, clamp(2.5rem, 4.8vw, 3.6rem), 1): el titular de Inicio que dice qué usar primero.
- **Headline** (700, clamp(2.3rem, 3.8vw, 3rem), 1.05): el h1 de las demás vistas (Mi nevera, Recetas, Ajustes).
- **Title** (700, 1.35rem, 1.05): h2 de sección y de estados vacíos; 1.15rem cuando va dentro de una pestaña-título pegada a su ficha.
- **Title pequeño** (700, 1.1rem, 1.05): h3, nombres de receta, texto de pestañas separadoras (1rem).
- **Sello** (700, 1.75rem → 1.95rem pronto → 2.2rem urgente, 0.95): la cifra de días o fecha; la unidad debajo a .78rem. Las palabras ("Hoy", "Mañana", "Venció") bajan a 1.45–1.5rem.
- **Conteo** (700, 2rem, 1): las tres cuentas del resumen.
- **Body** (400, 1rem, 1.5): texto general; nombres de alimento a 650 y 1.04rem; pasos de receta a 1.65 de interlineado y máximo 68ch.
- **Label** (700, .78rem, .04em, mayúsculas): solo las cabeceras de columna de la tabla de inventario en escritorio.

### Named Rules
**The Cifra Condensada Rule.** Todo número que el usuario compara (días, conteos, minutos, cantidades) va con cifras tabulares; si es protagonista, en Barlow Semi Condensed 700.

**The Dos Pesos Rule.** Barlow Semi Condensed sólo se sirve en 400 y 700. Los rótulos se escriben en 700; no se piden pesos intermedios a la condensada.

## Layout

Móvil primero, con la tapa como barra inferior fija de 66px (más el área segura) y cinco destinos. A partir de 900px la tapa se convierte en una columna lateral de 248px pintada de borde a borde (el fondo del body es un degradado duro tapa/caja), con la marca arriba, navegación vertical y "Agregar alimento" en mostaza al final; el contenido ocupa la segunda columna con relleno de 40px 56px 72px y ancho máximo de 1180px.

Las vistas son una rejilla vertical con 36px entre bloques. Inicio pasa a dos columnas a partir de 1100px (1.35fr / mínimo 300px, separación 40px): lo que vence a la izquierda; cuentas y recetas a la derecha. La lista de inventario se vuelve tabla de cinco columnas (sello 104px, alimento, cantidad, lugar, fecha) a partir de 760px; las recetas se reparten en dos columnas desde 900px con un filete vertical. El detalle de receta separa ingredientes y pasos desde 860px (1fr / 1.3fr).

El ritmo es de 4 / 10 / 14 / 22 / 36 / 56px: 14px entre sello y nombre, 22px de relleno lateral en renglones y fichas, 36px entre secciones. Los renglones miden al menos 72px de alto y todo control interactivo al menos 42–44px.

## Elevation & Depth

La profundidad es la de papel apilado, no la de una interfaz flotante. Hay una sola sombra de ficha, tibia y teñida de café, que combina un filo de 1px abajo con una caída larga y suave; bajo cada pila de fichas asoma el canto de la ficha siguiente (una franja de 20px, 7px por debajo, un poco más oscura que la cartulina). Las capas modales (hoja de diálogo y aviso breve) tienen sombras propias más hondas. En modo oscuro la sombra se vuelve negra y más densa.

### Shadow Vocabulary
- **Sombra de ficha** (`box-shadow: 0 1px 0 rgb(120 90 50 / .10), 0 12px 28px -18px rgb(90 55 25 / .45)`): fichas, formularios, bloques de ajustes, cuentas y el canto de la pila.
- **Sombra de hoja** (`box-shadow: 0 24px 60px -20px rgb(40 20 10 / .5)`): la hoja de diálogo, con velo `rgb(40 22 14 / .45)`.
- **Sombra de aviso** (`box-shadow: 0 14px 30px -12px rgb(0 0 0 / .45)`): el aviso breve con deshacer.

### Named Rules
**The Papel Apilado Rule.** Una superficie de contenido es cartulina con la sombra de ficha; si es una lista, lleva además el canto de la ficha siguiente. No hay otras elevaciones en reposo ni sombras en hover.

## Shapes

Esquinas suaves de papel cortado: 16px para fichas y formularios, 12px para pestañas (solo arriba), buscador y avisos, 10px para botones, campos, sellos e ítems de navegación, 18px para la hoja de diálogo (solo arriba en móvil) y píldora para conteos, etiquetas de zona y sugerencias. Cuando una pestaña o título-pestaña se apoya en una ficha, la ficha pierde su esquina superior izquierda para que ambas se lean como una sola pieza. Los sellos pronto y urgente se inclinan (-1.5° y -2°) como un sello de goma; nada más en la interfaz se gira, salvo el leve giro de entrada de la hoja.

## Components

### Buttons
Sólidos y directos, como un botón esmaltado.
- **Shape:** esquinas suaves (10px), alto mínimo 44px, borde de 1.5px.
- **Primary:** jitomate con texto blanco, peso 650, relleno 0 18px.
- **Hover / Focus:** hover al jitomate hondo; al presionar baja 1px; foco con contorno de 2px en jitomate separado 2px. Transiciones de .2s con la curva de salida `cubic-bezier(.16, 1, .3, 1)`.
- **Contorno:** cartulina con borde de tinta secundaria al 45%; en hover el borde pasa a tinta.
- **Peligro:** cartulina con borde y texto urgentes (texto #FF9A82 en oscuro); hover con 10% de urgente.
- **Enlace:** sin caja, subrayado, color de enlace.
- **Agregar:** mostaza con tinta, peso 700; en móvil es una píldora mostaza alrededor del icono en el centro de la barra.

### Chips
- **Etiqueta de zona:** píldora con el pastel de su zona al 70% sobre cartulina, texto tinta .82rem 600.
- **Sugerencia:** píldora de cartulina con borde de filete; en hover borde mostaza hondo y fondo mostaza suave.
- **Segmentado:** carril de cartón de caja con opciones de 38px; la elegida se llena de jitomate con texto blanco.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** cartulina.
- **Shadow Strategy:** sombra de ficha (ver Elevation & Depth).
- **Border:** ninguno; el único trazo es el filete rojo de 2px a 10px del borde superior, de lado a lado, en fichas de alimentos, listas de recetas y la tarjeta vacía.
- **Internal Padding:** renglones 12px 22px; recetas 16px 22px; formularios 28px (20px 16px en móvil); bloques 22px 24px; tarjeta vacía 34px 28px 30px.

### Inputs / Fields
- **Style:** cartulina, borde de 1.5px en filete, 10px de radio, 46px de alto; en hover el borde se oscurece a tinta secundaria al 50%.
- **Focus:** borde jitomate más halo de 3px de jitomate al 22%.
- **Solo lectura:** fondo cartón de caja.
- **Errores:** caja de 12px con 9% de urgente sobre cartulina, borde urgente al 45% y texto urgente legible.

### Navigation
- **Móvil:** barra inferior jitomate de cinco columnas; etiquetas .74rem en tapa tenue con iconos SVG de trazo 1.8; el activo pasa a tapa-texto, peso 700 y trazo 2.3.
- **Escritorio:** columna jitomate de 248px; ítems de 10px 14px con 10px de radio; hover con blanco al 10%; el activo es una ficha de cartulina con texto tinta e icono jitomate. Foco en mostaza sobre la tapa.

### Pestañas separadoras (componente firma)
Los filtros y accesos por zona son separadores físicos de la caja. Cada pestaña lleva el pastel de su zona (mostaza para "Por vencer"/"Todas"), esquinas superiores de 12px, texto en la condensada y un conteo en píldora. En reposo están hundidas 5px; en hover suben a 2px; la elegida sube del todo, crece en relleno, se vuelve cartulina y se funde con la ficha de abajo, dejando su color sólo en la píldora del conteo. Transición de .28s con la curva de salida.

### Sello de fecha (componente firma)
Columna de 72px mínimo con la cifra grande y la unidad pequeña debajo.
- **Fresco:** cifra verde, sin caja.
- **Pronto:** contorno mostaza de 2px, 10px de radio, cifra ámbar a 1.95rem, girado -1.5°.
- **Urgente:** lleno jitomate, cifra blanca a 2.2rem, girado -2°.
- **Vencido:** cifra gris tachada con trazo de 2px.

### Cuentas
Una ficha dividida en tres columnas por filetes verticales: total, urgentes o vencidos (cifra en urgente legible) y úsalos pronto (cifra en ámbar), con la cifra a 2rem en la condensada.

### Hoja de diálogo
`<dialog>` de cartulina, máximo 480px, anclado abajo en móvil con esquinas superiores de 18px y centrado desde 600px. Cabecera subrayada con 2px de jitomate; opciones de 10px de radio con hover mostaza al 18%.

## Do's and Don'ts

### Do:
- **Do** usar el jitomate #B83A22 para la tapa, la acción primaria y lo urgente, y #FF9A82 para todo texto rojo en modo oscuro.
- **Do** codificar el estado de un alimento por forma, color y tamaño a la vez con el sello: lleno y 2.2rem para urgente, contorno y 1.95rem para pronto, limpio para fresco, tachado para vencido.
- **Do** presentar toda lista como ficha de cartulina con radio de 16px, sombra de ficha, filete rojo de 2px a 10px del borde superior y renglones separados por filetes de 1px.
- **Do** filtrar con pestañas separadoras pastel que se levantan y se funden con la ficha al elegirse.
- **Do** escribir títulos, sellos, conteos y tiempos en Barlow Semi Condensed 700 con cifras tabulares, y todo lo demás en Segoe.
- **Do** mantener tinta #1F2A2E sobre mostaza en ambos modos.

### Don't:
- **Don't** volver a la app de inventario gris con un acento azul y tarjetas de sombra genérica; el azul cielo existe sólo como separador del refrigerador.
- **Don't** poner más de un filete rojo por ficha ni usar bordes de color en las fichas.
- **Don't** usar los pasteles de zona para estado o acción, ni la mostaza para estados de error.
- **Don't** distinguir urgente de pronto sólo por color.
- **Don't** añadir sombras de hover ni elevaciones fuera del vocabulario de papel apilado.
- **Don't** pedir a Barlow Semi Condensed pesos distintos de 400 y 700.
