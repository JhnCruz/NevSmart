# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Uso personal del propietario y su casa, principalmente en escritorio (PC con Windows, instalada como PWA / app de Microsoft Store). Lo abre para ver qué hay que gastar primero, registrar compras y decidir qué cocinar.

## Product Purpose
NevSmart es una PWA para registrar los alimentos guardados, saber cuáles usar primero, estimar cuánto duran los frescos sin fecha impresa y proponer recetas que aprovechan lo que está por caducar. Éxito: menos comida tirada y decisiones rápidas sobre qué comer.

## Positioning
Calcula la vida útil de frescos (zona × estado × madurez × factor personal que aprende de lo que se echa a perder) y ordena recetas por lo que urge gastar. Todo local, sin cuentas ni servidor.

## Operating Context
- Pantallas: Inicio (resumen y lo que vence), Mi nevera (inventario por zona: refrigerador, congelador, despensa), Agregar, Recetas (35, filtro "tengo todo"/"me faltan 1–2"), detalle de receta ("Ya la cociné"), Ajustes (avisos, respaldo JSON, datos de ejemplo, borrado).
- Funciona sin internet; avisos del sistema cuando está instalada.

## Capabilities and Constraints
- JavaScript puro con módulos ES, arquitectura MVC, sin frameworks ni dependencias; IndexedDB.
- Semáforo de estado: fresco · úsalo pronto (≤3 días) · urgente (≤1 día) · vencido.
- Idioma: español (México: "jitomate").
- Debe funcionar en móvil y escritorio, con teclado.

## Brand Commitments
Nombre "NevSmart". El usuario no fijó colores, logo ni tipografía: libertad visual total.

## Evidence on Hand
Catálogo real en `data/alimentos.json` (~65 alimentos) y `data/recetas.json` (35 recetas); datos de ejemplo en `data/ejemplo.json`. No hay testimonios ni métricas.

## Product Principles
- Lo urgente primero: lo que vence hoy se ve antes que nada.
- Rápido de registrar: agregar un alimento no debe ser una tarea.
- Honesto: las vidas útiles son orientativas y se dice.
- Privado por diseño: nada sale del dispositivo.

## Accessibility & Inclusion
Accesible con teclado; respetar modo claro/oscuro del sistema y reducción de movimiento.
