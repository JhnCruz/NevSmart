/**
 * Clasifica el inventario y gestiona los avisos del sistema:
 * contador en el icono (Badging API), notificaciones y
 * Periodic Background Sync (Edge/Chrome con la app instalada).
 */
export class AlertService {
  static ETIQUETA_SYNC = 'nevsmart-revision';

  /** Agrupa alimentos por nivel del semáforo. */
  clasificar(alimentos, hoy) {
    const grupos = { vencido: [], urgente: [], pronto: [], fresco: [] };
    for (const a of alimentos) grupos[a.nivel(hoy)].push(a);
    for (const g of Object.values(grupos)) g.sort((a, b) => a.fechaLimite.localeCompare(b.fechaLimite));
    return grupos;
  }

  /** Texto de resumen para el inicio y las notificaciones. */
  resumen(grupos) {
    const n = grupos.urgente.length + grupos.pronto.length;
    if (grupos.vencido.length && !n) return `Tienes ${grupos.vencido.length} alimento(s) vencido(s). Revísalos.`;
    if (!n) return 'Todo está fresco. ¡Bien hecho!';
    const nombres = [...grupos.urgente, ...grupos.pronto].slice(0, 3).map((a) => a.nombre).join(', ');
    return `${n} alimento(s) por usar pronto: ${nombres}${n > 3 ? '…' : ''}`;
  }

  get soportaNotificaciones() {
    return 'Notification' in globalThis && 'serviceWorker' in navigator;
  }

  get permiso() {
    return this.soportaNotificaciones ? Notification.permission : 'unsupported';
  }

  async actualizarBadge(cantidad) {
    try {
      if (!('setAppBadge' in navigator)) return;
      if (cantidad > 0) await navigator.setAppBadge(cantidad);
      else await navigator.clearAppBadge();
    } catch { /* el navegador puede rechazarlo si la app no está instalada */ }
  }

  /** Pide permiso y registra la revisión periódica. Devuelve el estado final. */
  async activar() {
    if (!this.soportaNotificaciones) return { permiso: 'unsupported', periodico: false };
    const permiso = await Notification.requestPermission();
    let periodico = false;
    if (permiso === 'granted') periodico = await this.registrarRevisionPeriodica();
    return { permiso, periodico };
  }

  async registrarRevisionPeriodica() {
    try {
      const reg = await navigator.serviceWorker.ready;
      if (!('periodicSync' in reg)) return false;
      const estado = await navigator.permissions.query({ name: 'periodic-background-sync' });
      if (estado.state !== 'granted') return false;
      await reg.periodicSync.register(AlertService.ETIQUETA_SYNC, { minInterval: 12 * 60 * 60 * 1000 });
      return true;
    } catch {
      return false;
    }
  }

  async desactivar() {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.periodicSync?.unregister(AlertService.ETIQUETA_SYNC);
    } catch { /* sin soporte */ }
  }

  async notificar(titulo, cuerpo) {
    if (this.permiso !== 'granted') return false;
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(titulo, {
      body: cuerpo,
      icon: 'assets/icons/icon-192.png',
      badge: 'assets/icons/icon-192.png',
      tag: 'nevsmart-resumen',
      data: { url: './#/inicio' },
    });
    return true;
  }
}
