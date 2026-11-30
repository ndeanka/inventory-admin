import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, ParamMap, Router } from '@angular/router';
import { CompactLayout } from '../core/layout/compact-layout';
import { InventoryItem } from './item.model';
import { ItemsPageComponent } from './items-page.component';

describe('ItemsPageComponent', () => {
  let fixture!: ComponentFixture<ItemsPageComponent>;
  let http: HttpTestingController;
  let query: Record<string, string> = {};

  beforeEach(async () => {
    query = {};
    await TestBed.configureTestingModule({
      imports: [ItemsPageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useFactory: (): { snapshot: { queryParamMap: ParamMap } } => ({
            snapshot: { queryParamMap: convertToParamMap(query) },
          }),
        },
        {
          provide: Router,
          useValue: { navigate: (): Promise<boolean> => Promise.resolve(true) },
        },
        { provide: CompactLayout, useValue: { matches: signal(false) } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  function create(): void {
    fixture = TestBed.createComponent(ItemsPageComponent);
  }

  afterEach(() => {
    http.verify();
  });

  it('loads the catalog when the page starts', () => {
    create();
    fixture.detectChanges();
    const request = http.expectOne('http://localhost:8080/api/v1/items');
    request.flush([]);
    fixture.detectChanges();

    expect(fixture.componentInstance.store.items()).toEqual([]);
    expect(fixture.nativeElement.textContent).toContain('No items yet');
    expect(fixture.nativeElement.querySelector('.sort-choice')).toBeNull();
    expect(fixture.nativeElement.querySelector('app-item-card')).toBeNull();
  });

  it('enables create when the item fields are valid', () => {
    create();
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/v1/items').flush([]);

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(button.disabled).toBe(true);

    fixture.componentInstance.form.setValue({
      sku: 'SKU-1',
      name: 'Bolt',
      quantityOnHand: 1,
      unitPrice: 2,
    });
    fixture.detectChanges();

    expect(button.disabled).toBe(false);
  });

  it('does not create an item when the form is empty', () => {
    create();
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/v1/items').flush([]);

    fixture.componentInstance.submit();
    http.expectNone('http://localhost:8080/api/v1/items');
    expect(fixture.componentInstance.form.touched).toBe(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('SKU is required.');
    expect(fixture.nativeElement.textContent).toContain('Name is required.');
  });

  it('keeps entered values when create fails', () => {
    create();
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/v1/items').flush([]);

    fixture.componentInstance.form.setValue({
      sku: 'SKU-9',
      name: 'Cable',
      quantityOnHand: 2,
      unitPrice: 4,
    });
    fixture.componentInstance.submit();

    const request = http.expectOne('http://localhost:8080/api/v1/items');
    expect(request.request.method).toBe('POST');
    request.flush({ message: 'SKU already exists' }, { status: 409, statusText: 'Conflict' });

    expect(fixture.componentInstance.form.controls.sku.value).toBe('SKU-9');
    expect(fixture.componentInstance.store.error()).toBe('SKU already exists');
  });

  it('restores the catalog from the URL', () => {
    query = { q: 'bolt', stock: 'low', page: '2', size: '5', min: '1', max: '9' };
    create();

    expect(fixture.componentInstance.store.searchQuery()).toBe('bolt');
    expect(fixture.componentInstance.store.stockFilter()).toBe('low');
    expect(fixture.componentInstance.store.page()).toBe(2);
    expect(fixture.componentInstance.store.pageSize()).toBe(5);
    expect(fixture.componentInstance.store.minPrice()).toBe(1);
    expect(fixture.componentInstance.store.maxPrice()).toBe(9);
    expect(fixture.componentInstance.searchDraft()).toBe('bolt');

    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/v1/items').flush([]);
  });

  it('shows the next page of the catalog', () => {
    create();
    fixture.detectChanges();
    http
      .expectOne('http://localhost:8080/api/v1/items')
      .flush([catalogItem('1', 'SKU-1'), catalogItem('2', 'SKU-2'), catalogItem('3', 'SKU-3')]);
    fixture.componentInstance.setPageSize(1);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('SKU-1');
    expect(fixture.nativeElement.textContent).not.toContain('SKU-2');

    const next = buttonNamed(fixture.nativeElement, 'Next');
    next.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Page 2 of 3');
    expect(fixture.nativeElement.textContent).toContain('SKU-2');
  });
});

describe('ItemsPageComponent compact catalog', () => {
  let fixture!: ComponentFixture<ItemsPageComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [ItemsPageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useFactory: (): { snapshot: { queryParamMap: ParamMap } } => ({
            snapshot: { queryParamMap: convertToParamMap({}) },
          }),
        },
        {
          provide: Router,
          useValue: { navigate: (): Promise<boolean> => Promise.resolve(true) },
        },
        { provide: CompactLayout, useValue: { matches: signal(true) } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ItemsPageComponent);
  });

  afterEach(() => {
    http.verify();
  });

  it('lists items as cards and sorts from the select', () => {
    fixture.detectChanges();
    http
      .expectOne('http://localhost:8080/api/v1/items')
      .flush([catalogItem('1', 'SKU-1'), catalogItem('2', 'SKU-2')]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('table')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('app-item-card').length).toBe(2);

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('.sort-choice select');
    select.value = 'sku:desc';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.componentInstance.store.sortColumn()).toBe('sku');
    expect(fixture.componentInstance.store.sortDirection()).toBe('desc');
    expect(fixture.nativeElement.querySelector('app-item-card').textContent).toContain('SKU-2');
  });

  it('shows the field message on the card being edited', () => {
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/api/v1/items').flush([catalogItem('1', 'SKU-9')]);
    fixture.detectChanges();

    buttonNamed(fixture.nativeElement, 'Edit').click();
    fixture.detectChanges();
    fixture.componentInstance.editForm.controls.sku.setValue('');
    buttonNamed(fixture.nativeElement, 'Save').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('SKU is required.');
  });
});

function catalogItem(id: string, sku: string): InventoryItem {
  return {
    id,
    sku,
    name: sku,
    quantityOnHand: 1,
    unitPrice: 1,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };
}

function buttonNamed(root: HTMLElement, label: string): HTMLButtonElement {
  const match = Array.from(root.querySelectorAll('button')).find((button) =>
    button.textContent?.includes(label)
  );
  if (!match) {
    throw new Error(`Missing button: ${label}`);
  }
  return match;
}
