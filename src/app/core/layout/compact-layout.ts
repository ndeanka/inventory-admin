import { DestroyRef, inject, Injectable, signal } from '@angular/core';

/** Keep in sync with the 800px breakpoint in the page and global styles. */
export const COMPACT_LAYOUT_QUERY = '(max-width: 800px)';

@Injectable({ providedIn: 'root' })
export class CompactLayout {
  private readonly query = window.matchMedia(COMPACT_LAYOUT_QUERY);
  private readonly compact = signal(this.query.matches);

  readonly matches = this.compact.asReadonly();

  constructor() {
    const onChange = (event: MediaQueryListEvent): void => {
      this.compact.set(event.matches);
    };
    this.query.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => this.query.removeEventListener('change', onChange));
  }
}
