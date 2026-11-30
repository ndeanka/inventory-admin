import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { fieldError } from './field-error';
import { ItemForm } from './item-form';

@Component({
  selector: 'app-item-form-fields',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './item-form-fields.component.html',
  styleUrl: './item-form-fields.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemFormFieldsComponent implements OnInit {
  readonly form = input.required<ItemForm>();
  readonly messageFor = fieldError;

  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.form()
      .events.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.changeDetector.markForCheck());
  }
}
