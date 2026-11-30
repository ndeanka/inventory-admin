import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { buildItemForm } from './item-form';
import { ItemCardComponent } from './item-card.component';
import { InventoryItem } from './item.model';

describe('ItemCardComponent', () => {
  const item: InventoryItem = {
    id: '1',
    sku: 'SKU-1',
    name: 'Bolt',
    quantityOnHand: 3,
    unitPrice: 2.5,
    version: 0,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };

  it('shows the item and asks to edit it', () => {
    const fixture = TestBed.createComponent(ItemCardComponent);
    const edits: number[] = [];
    fixture.componentInstance.edit.subscribe(() => edits.push(1));
    fixture.componentRef.setInput('item', item);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('SKU-1');
    expect(fixture.nativeElement.textContent).toContain('Bolt');
    expect(fixture.nativeElement.textContent).toContain('$2.50');

    buttonNamed(fixture.nativeElement, 'Edit').click();
    expect(edits).toEqual([1]);
  });

  it('edits through the shared item form', () => {
    const fixture = TestBed.createComponent(ItemCardComponent);
    const form = buildItemForm(TestBed.inject(FormBuilder));
    const saves: number[] = [];
    fixture.componentInstance.save.subscribe(() => saves.push(1));
    fixture.componentRef.setInput('item', item);
    fixture.componentRef.setInput('editing', true);
    fixture.componentRef.setInput('form', form);
    fixture.detectChanges();

    const sku: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(sku.value).toBe('');
    buttonNamed(fixture.nativeElement, 'Save').click();
    expect(saves).toEqual([1]);
  });
});

function buttonNamed(root: HTMLElement, label: string): HTMLButtonElement {
  const match = Array.from(root.querySelectorAll('button')).find((button) =>
    button.textContent?.includes(label)
  );
  if (!match) {
    throw new Error(`Missing button: ${label}`);
  }
  return match;
}
