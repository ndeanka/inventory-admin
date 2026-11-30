import { TestBed } from '@angular/core/testing';
import { CompactLayout } from './compact-layout';

describe('CompactLayout', () => {
  it('follows the compact media query', () => {
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    spyOn(window, 'matchMedia').and.returnValue(mediaQuery(false, listeners));

    const layout = TestBed.inject(CompactLayout);

    expect(layout.matches()).toBe(false);
    listeners.forEach((listener) => listener(change(true)));
    expect(layout.matches()).toBe(true);
  });
});

function mediaQuery(
  matches: boolean,
  listeners: Set<(event: MediaQueryListEvent) => void>
): MediaQueryList {
  return {
    matches,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void): void => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void): void => {
      listeners.delete(listener);
    },
  } as MediaQueryList;
}

function change(matches: boolean): MediaQueryListEvent {
  return { matches } as MediaQueryListEvent;
}
