import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { wholeNumber } from './item.validators';

export type ItemForm = FormGroup<{
  sku: FormControl<string>;
  name: FormControl<string>;
  quantityOnHand: FormControl<number>;
  unitPrice: FormControl<number>;
}>;

/** Blank values that satisfy the numeric rules and fail only the text rules. */
export const blankItem = {
  sku: '',
  name: '',
  quantityOnHand: 0,
  unitPrice: 0,
};

/** One form shape for create and edit, matching the inventory-api limits. */
export function buildItemForm(formBuilder: FormBuilder): ItemForm {
  return formBuilder.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(64)]],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    quantityOnHand: [0, [Validators.required, Validators.min(0), wholeNumber()]],
    unitPrice: [0, [Validators.required, Validators.min(0)]],
  });
}
