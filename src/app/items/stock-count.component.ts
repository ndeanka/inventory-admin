import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { stockTone } from './item-filters';

@Component({
  selector: 'app-stock-count',
  standalone: true,
  template: `<span class="count" [attr.data-tone]="tone()">{{ quantity() }}</span>`,
  styles: [
    `
      .count {
        display: inline-flex;
        min-width: 1.75rem;
        justify-content: center;
        padding: 0.1rem 0.45rem;
        border-radius: 999px;
        font-size: 0.8125rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        background: var(--tone-in-bg);
        color: var(--tone-in);
      }

      .count[data-tone='low'] {
        background: var(--tone-low-bg);
        color: var(--tone-low);
      }

      .count[data-tone='out'] {
        background: var(--tone-out-bg);
        color: var(--tone-out);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockCountComponent {
  readonly quantity = input.required<number>();
  readonly tone = computed(() => stockTone(this.quantity()));
}
