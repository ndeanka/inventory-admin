import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NotificationService } from '../core/services/notification.service';
import { PaginationComponent } from '../shared/components/pagination.component';
import { TableSkeletonComponent } from '../shared/components/table-skeleton.component';
import { CatalogUrlSync } from './catalog-url.sync';
import { fieldError, firstFieldError } from './field-error';
import { asStockFilter } from './item-filters';
import { blankItem, buildItemForm } from './item-form';
import { InventoryItem } from './item.model';
import { ItemsStore } from './items.store';

@Component({
  selector: 'app-items-page',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, TableSkeletonComponent, PaginationComponent],
  templateUrl: './items-page.component.html',
  styleUrl: './items-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemsPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);
  private readonly urlSync = inject(CatalogUrlSync);
  readonly store = inject(ItemsStore);
  readonly searchDraft = signal('');
  readonly messageFor = fieldError;

  readonly editingId = signal<string | null>(null);
  readonly deletingId = signal<string | null>(null);

  readonly form = buildItemForm(inject(FormBuilder));
  readonly editForm = buildItemForm(inject(FormBuilder));

  constructor() {
    this.searchDraft.set(this.urlSync.connect());
  }

  ngOnInit(): void {
    this.store.loadItems();
  }

  onSearchInput(event: Event): void {
    const value = controlValue(event);
    this.searchDraft.set(value);
    this.store.setSearchQuery(value);
  }

  onStockFilter(event: Event): void {
    const stock = asStockFilter(controlValue(event));
    if (stock) {
      this.store.setStockFilter(stock);
    }
  }

  onMinPrice(event: Event): void {
    this.store.setMinPrice(controlValue(event));
  }

  onMaxPrice(event: Event): void {
    this.store.setMaxPrice(controlValue(event));
  }

  toggleSort(column: keyof InventoryItem): void {
    this.store.toggleSort(column);
  }

  setPage(page: number): void {
    this.store.setPage(page);
  }

  setPageSize(pageSize: number): void {
    this.store.setPageSize(pageSize);
  }

  reload(): void {
    this.store.loadItems();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.store
      .createItem(this.form.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.form.reset(blankItem);
      });
  }

  startEdit(item: InventoryItem): void {
    this.editingId.set(item.id);
    this.editForm.patchValue({
      sku: item.sku,
      name: item.name,
      quantityOnHand: item.quantityOnHand,
      unitPrice: item.unitPrice,
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editForm.reset();
  }

  saveEdit(): void {
    const id = this.editingId();
    if (!id || this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      this.notifications.error(
        firstFieldError(this.editForm.controls) ?? 'Check the item fields before saving.'
      );
      return;
    }

    this.store
      .updateItem(id, this.editForm.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.editingId.set(null);
        this.editForm.reset();
      });
  }

  confirmDelete(id: string): void {
    this.deletingId.set(id);
  }

  cancelDelete(): void {
    this.deletingId.set(null);
  }

  deleteItem(): void {
    const id = this.deletingId();
    if (!id) {
      return;
    }

    this.store
      .deleteItem(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.deletingId.set(null);
      });
  }
}

function controlValue(event: Event): string {
  const target = event.target;
  if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
    return target.value;
  }
  return '';
}
