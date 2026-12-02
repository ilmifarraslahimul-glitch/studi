/**
 * Event bus ringan untuk sinkronisasi real-time antara modul legacy (belajarku.ts)
 * dan komponen React modular.
 */

export type AppEventType =
  | 'data:changed'
  | 'theme:changed'
  | 'route:changed'
  | 'migration:completed'
  | 'toast:show';

type Listener<T = any> = (payload: T) => void;

class EventBus {
  private listeners = new Map<AppEventType, Set<Listener>>();

  on<T = any>(event: AppEventType, listener: Listener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
    return () => this.off(event, listener);
  }

  off<T = any>(event: AppEventType, listener: Listener<T>): void {
    this.listeners.get(event)?.delete(listener);
  }

  emit<T = any>(event: AppEventType, payload?: T): void {
    this.listeners.get(event)?.forEach((listener) => {
      try {
        listener(payload);
      } catch (err) {
        console.error(`[EventBus] Error on ${event}:`, err);
      }
    });
  }
}

export const appEvents = new EventBus();
