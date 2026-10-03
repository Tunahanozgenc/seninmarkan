/**
 * Senin Markan Demo Store
 * In-memory state manager strictly complying with Zero-PII & Memory-Only architecture.
 * Persistent storage (localStorage, sessionStorage, cookies, IndexedDB) is STRICTLY PROHIBITED.
 */

export type StateListener<T> = (state: Readonly<T>, prevState: Readonly<T>) => void;
export type StateUpdater<T> = Partial<T> | ((prev: Readonly<T>) => Partial<T>);

export interface DemoStore<T extends Record<string, any>> {
  getState(): Readonly<T>;
  setState(updater: StateUpdater<T>): void;
  subscribe(listener: StateListener<T>): () => void;
  reset(): void;
}

export function createDemoStore<T extends Record<string, any>>(initialState: T): DemoStore<T> {
  let state: T = { ...initialState };
  const initialCopy: T = { ...initialState };
  const listeners = new Set<StateListener<T>>();

  return {
    getState(): Readonly<T> {
      return Object.freeze({ ...state });
    },

    setState(updater: StateUpdater<T>): void {
      const prevState = state;
      const nextPartial = typeof updater === 'function' ? updater(prevState) : updater;
      state = { ...state, ...nextPartial };

      const frozenNext = Object.freeze({ ...state });
      const frozenPrev = Object.freeze({ ...prevState });

      listeners.forEach((listener) => {
        try {
          listener(frozenNext, frozenPrev);
        } catch (err) {
          console.error('[DemoStore] Listener error:', err);
        }
      });
    },

    subscribe(listener: StateListener<T>): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    reset(): void {
      const prevState = state;
      state = { ...initialCopy };
      const frozenNext = Object.freeze({ ...state });
      const frozenPrev = Object.freeze({ ...prevState });

      listeners.forEach((listener) => {
        try {
          listener(frozenNext, frozenPrev);
        } catch (err) {
          console.error('[DemoStore] Listener error on reset:', err);
        }
      });
    },
  };
}
