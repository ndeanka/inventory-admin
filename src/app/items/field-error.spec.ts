import { FormControl, Validators } from '@angular/forms';
import { fieldError, firstFieldError } from './field-error';
import { wholeNumber } from './item.validators';

describe('fieldError', () => {
  it('stays quiet until the control has been touched', () => {
    const control = new FormControl('', Validators.required);
    expect(fieldError('sku', control)).toBeNull();
  });

  it('names the broken rule', () => {
    const sku = new FormControl('', Validators.required);
    sku.markAsTouched();
    expect(fieldError('sku', sku)).toBe('SKU is required.');

    const quantity = new FormControl(1.5, wholeNumber());
    quantity.markAsTouched();
    expect(fieldError('quantityOnHand', quantity)).toBe(
      'Quantity must be a whole number, zero or more.'
    );
  });
});

describe('firstFieldError', () => {
  it('returns the first invalid field in form order', () => {
    const sku = new FormControl('', Validators.required);
    const name = new FormControl('', Validators.required);
    sku.markAsTouched();
    name.markAsTouched();

    expect(
      firstFieldError({
        sku,
        name,
        quantityOnHand: new FormControl(0),
        unitPrice: new FormControl(0),
      })
    ).toBe('SKU is required.');
  });
});
