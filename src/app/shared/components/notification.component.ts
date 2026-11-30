import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  template: `
    <div class="notification-container" aria-live="polite">
      @for (notification of notifications(); track notification.id) {
        <div class="notification notification--{{ notification.type }}" role="status">
          <span>{{ notification.message }}</span>
          <button
            type="button"
            (click)="service.remove(notification.id)"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .notification-container {
        position: fixed;
        top: 1rem;
        right: 1rem;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        max-width: 400px;
      }

      .notification {
        padding: 0.85rem 1rem;
        border-radius: var(--radius);
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        box-shadow: var(--shadow);
      }

      .notification button {
        background: none;
        border: none;
        color: var(--muted);
        font-size: 1.25rem;
        line-height: 1;
        cursor: pointer;
        padding: 0;
      }

      .notification--success {
        border-left: 3px solid var(--tone-in);
      }

      .notification--error {
        border-left: 3px solid var(--danger);
      }

      .notification--info {
        border-left: 3px solid var(--accent);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationComponent {
  readonly service = inject(NotificationService);
  readonly notifications = this.service.notifications;
}
