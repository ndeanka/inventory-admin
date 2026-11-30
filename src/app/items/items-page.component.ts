import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../core/services/notification.service';
import { PaginationComponent } from '../shared/components/pagination.component';
import { TableSkeletonComponent } from '../shared/components/table-skeleton.component';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query';
import { InventoryItem } from './item.model';
import { wholeNumber } from './item.validators';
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
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(ItemsStore);
  readonly searchDraft = signal('');

  readonly editingId = signal<string | null>(null);
  readonly deletingId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(64)]],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    quantityOnHand: [0, [Validators.required, Validators.min(0), wholeNumber()]],
    unitPrice: [0, [Validators.required, Validators.min(0)]],
  });

  readonly editForm = this.fb.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(64)]],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    quantityOnHand: [0, [Validators.required, Validators.min(0), wholeNumber()]],
    unitPrice: [0, [Validators.required, Validators.min(0)]],
  });

  constructor() {
    const initial = readCatalogQuery(this.route.snapshot.queryParamMap);
    this.store.applyQueryState(initial);
    this.searchDraft.set(initial.searchQuery);
    let written = JSON.stringify(writeCatalogQuery(initial));

    effect(() => {
      const params = writeCatalogQuery({
        searchQuery: this.store.searchQuery(),
        stockFilter: this.store.stockFilter(),
        minPrice: this.store.minPrice(),
        maxPrice: this.store.maxPrice(),
        sortColumn: this.store.sortColumn(),
        sortDirection: this.store.sortDirection(),
        page: this.store.page(),
        pageSize: this.store.pageSize(),
      });
      const serialized = JSON.stringify(params);
      if (serialized === written) {
        return;
      }
      written = serialized;
      void this.router.navigate([], { queryParams: params, replaceUrl: true });
    });
  }

  ngOnInit(): void {
    this.store.loadItems();
  }

  onSearchInput(value: string): void {
    this.searchDraft.set(value);
    this.store.setSearchQuery(value);
  }

  onStockFilter(value: string): void {
    if (value === 'in' || value === 'low' || value === 'out' || value === 'all') {
      this.store.setStockFilter(value);
    }
  }

  onMinPrice(value: string): void {
    this.store.setMinPrice(value);
  }

  onMaxPrice(value: string): void {
    this.store.setMaxPrice(value);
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
        this.form.reset({ sku: '', name: '', quantityOnHand: 0, unitPrice: 0 });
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
    if (this.editForm.invalid || !id) {
      this.editForm.markAllAsTouched();
      this.notifications.error(
        this.editForm.controls.quantityOnHand.hasError('wholeNumber')
          ? 'Quantity must be a whole number.'
          : 'Check the item fields before saving.'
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
