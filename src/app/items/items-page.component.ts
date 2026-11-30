import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { skip } from 'rxjs';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CompactLayout } from '../core/layout/compact-layout';
import { NotificationService } from '../core/services/notification.service';
import { OrganizationService } from '../organizations/organization.service';
import { PaginationComponent } from '../shared/components/pagination.component';
import { SkeletonLoaderComponent } from '../shared/components/skeleton-loader.component';
import { TableSkeletonComponent } from '../shared/components/table-skeleton.component';
import { CatalogSortColumn } from './catalog-query';
import { CatalogUrlSync } from './catalog-url.sync';
import { firstFieldError } from './field-error';
import { ItemCardComponent } from './item-card.component';
import { asStockFilter } from './item-filters';
import { blankItem, buildItemForm } from './item-form';
import { ItemFormFieldsComponent } from './item-form-fields.component';
import { InventoryItem } from './item.model';
import { ItemsStore } from './items.store';
import { StockCountComponent } from './stock-count.component';
import { formatSortChoice, parseSortChoice, SORT_OPTIONS } from './sort-choice';

@Component({
  selector: 'app-items-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    TableSkeletonComponent,
    SkeletonLoaderComponent,
    PaginationComponent,
    ItemFormFieldsComponent,
    ItemCardComponent,
    StockCountComponent,
  ],
  templateUrl: './items-page.component.html',
  styleUrl: './items-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemsPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);
  private readonly urlSync = inject(CatalogUrlSync);
  private readonly layout = inject(CompactLayout);
  readonly store = inject(ItemsStore);
  readonly compact = this.layout.matches;
  readonly searchDraft = signal('');
  readonly sortOptions = SORT_OPTIONS;
  readonly sortChoice = computed(() =>
    formatSortChoice(this.store.sortColumn(), this.store.sortDirection())
  );
  readonly skeletonRows = [1, 2, 3];

  readonly editingId = signal<string | null>(null);
  private editingVersion = 0;
  readonly deletingId = signal<string | null>(null);

  private readonly organizations = inject(OrganizationService);

  readonly form = buildItemForm(inject(FormBuilder));
  readonly editForm = buildItemForm(inject(FormBuilder));
  private readonly formStatus = toSignal(this.form.events, { initialValue: null });
  readonly createDisabled = computed(() => {
    this.formStatus();
    return this.store.saving() || this.form.invalid;
  });

  constructor() {
    this.searchDraft.set(this.urlSync.connect());
    toObservable(this.organizations.selectedId)
      .pipe(skip(1), takeUntilDestroyed())
      .subscribe(() => this.store.loadItems());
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

  onSortChoice(event: Event): void {
    const value = controlValue(event);
    if (!value) {
      this.store.setSort(null);
      return;
    }
    const choice = parseSortChoice(value);
    if (choice) {
      this.store.setSort(choice.column, choice.direction);
    }
  }

  toggleSort(column: CatalogSortColumn): void {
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
    this.editingVersion = item.version;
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
      if (!this.compact()) {
        this.notifications.error(
          firstFieldError(this.editForm.controls) ?? 'Check the item fields before saving.'
        );
      }
      return;
    }

    this.store
      .updateItem(id, { ...this.editForm.getRawValue(), version: this.editingVersion })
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
