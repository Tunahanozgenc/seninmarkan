import { describe, it, expect, vi } from 'vitest';
import { createDemoStore } from '../../src/lib/demo/store';

describe('createDemoStore', () => {
  it('initializes with given state and does not expose mutable internal state', () => {
    const store = createDemoStore({ count: 1, name: 'demo' });
    expect(store.getState()).toEqual({ count: 1, name: 'demo' });

    // Ensure getState() returns frozen copy
    const state = store.getState() as any;
    expect(Object.isFrozen(state)).toBe(true);
  });

  it('updates state with partial object or updater function', () => {
    const store = createDemoStore({ count: 1, name: 'berber' });

    store.setState({ count: 2 });
    expect(store.getState().count).toBe(2);
    expect(store.getState().name).toBe('berber');

    store.setState((prev) => ({ count: prev.count + 5 }));
    expect(store.getState().count).toBe(7);
  });

  it('notifies subscribers on state change and allows unsubscribing', () => {
    const store = createDemoStore({ step: 1 });
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);
    store.setState({ step: 2 });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ step: 2 }, { step: 1 });

    unsubscribe();
    store.setState({ step: 3 });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('resets to initial state properly', () => {
    const store = createDemoStore({ service: 'haircut', staff: 'ali' });
    store.setState({ service: 'beard', staff: 'kemal' });

    expect(store.getState()).toEqual({ service: 'beard', staff: 'kemal' });

    store.reset();
    expect(store.getState()).toEqual({ service: 'haircut', staff: 'ali' });
  });
});
