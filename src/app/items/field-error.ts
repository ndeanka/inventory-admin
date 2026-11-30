import { AbstractControl } from '@angular/forms';

export type ItemField = 'sku' | 'name' | 'quantityOnHand' | 'unitPrice';

const REQUIRED: Record<ItemField, string> = {
  sku: 'SKU is required.',
  name: 'Name is required.',
  quantityOnHand: 'Quantity is required.',
  unitPrice: 'Unit price is required.',
};

const TOO_LONG: Partial<Record<ItemField, string>> = {
  sku: 'SKU must be 64 characters or fewer.',
  name: 'Name must be 200 characters or fewer.',
};

const OUT_OF_RANGE: Partial<Record<ItemField, string>> = {
  quantityOnHand: 'Quantity must be a whole number, zero or more.',
  unitPrice: 'Unit price must be zero or more.',
};

/** Message for a touched invalid control. Returns null when the control can stay quiet. */
export function fieldError(field: ItemField, control: AbstractControl): string | null {
  if (!control.touched || control.valid) {
    return null;
  }
  if (control.hasError('required')) {
    return REQUIRED[field];
  }
  if (control.hasError('maxlength')) {
    return TOO_LONG[field] ?? 'This value is too long.';
  }
  if (control.hasError('wholeNumber') || control.hasError('min')) {
    return OUT_OF_RANGE[field] ?? 'Use zero or a greater number.';
  }
  return 'Check this field.';
}

export function firstFieldError(controls: Record<ItemField, AbstractControl>): string | null {
  const fields: ItemField[] = ['sku', 'name', 'quantityOnHand', 'unitPrice'];
  for (const field of fields) {
    const message = fieldError(field, controls[field]);
    if (message) {
      return message;
    }
  }
  return null;
}
