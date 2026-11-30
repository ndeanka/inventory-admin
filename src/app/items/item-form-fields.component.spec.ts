import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { buildItemForm } from './item-form';
import { ItemFormFieldsComponent } from './item-form-fields.component';

describe('ItemFormFieldsComponent', () => {
  it('shows a message after the form is touched', () => {
    const fixture = TestBed.createComponent(ItemFormFieldsComponent);
    const form = buildItemForm(TestBed.inject(FormBuilder));
    fixture.componentRef.setInput('form', form);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('SKU is required.');

    form.markAllAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('SKU is required.');
    expect(fixture.nativeElement.textContent).toContain('Name is required.');
  });
});
