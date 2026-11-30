import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InventoryItem } from './item.model';
import { ItemForm } from './item-form';
import { ItemFormFieldsComponent } from './item-form-fields.component';
import { StockCountComponent } from './stock-count.component';

@Component({
  selector: 'app-item-card',
  standalone: true,
  imports: [CurrencyPipe, ItemFormFieldsComponent, StockCountComponent],
  templateUrl: './item-card.component.html',
  styleUrl: './item-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemCardComponent {
  readonly item = input.required<InventoryItem>();
  readonly editing = input(false);
  readonly saving = input(false);
  readonly form = input<ItemForm | null>(null);

  readonly edit = output<void>();
  readonly cancelEdit = output<void>();
  readonly save = output<void>();
  readonly deleteItem = output<void>();
}
