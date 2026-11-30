import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PendingInvitation } from '../invitations/invitation.model';
import { MembershipRole } from '../organizations/organization.model';
import { OrganizationService } from '../organizations/organization.service';
import { TeamStore } from './team.store';

const BASE_ROLES: readonly MembershipRole[] = ['MANAGER', 'PHARMACIST', 'STAFF', 'VIEWER'];

@Component({
  selector: 'app-team-page',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './team-page.component.html',
  styleUrl: './team-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamPageComponent implements OnInit {
  readonly store = inject(TeamStore);
  private readonly organizations = inject(OrganizationService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly organizationName = computed(() => this.organizations.selected()?.name ?? '');

  /** Only owners may grant the OWNER role. */
  readonly roleOptions = computed<readonly MembershipRole[]>(() =>
    this.organizations.selected()?.role === 'OWNER' ? ['OWNER', ...BASE_ROLES] : BASE_ROLES
  );

  readonly form = this.fb.nonNullable.group({
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    role: this.fb.nonNullable.control<MembershipRole>('STAFF'),
  });

  ngOnInit(): void {
    this.store.load();
  }

  invite(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, role } = this.form.getRawValue();
    this.store
      .invite({ email: email.trim(), role })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.reset());
  }

  revoke(invitation: PendingInvitation): void {
    this.store.revoke(invitation).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}
