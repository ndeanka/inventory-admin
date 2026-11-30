import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopBarComponent } from './core/layout/top-bar.component';
import { NotificationComponent } from './shared/components/notification.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NotificationComponent, TopBarComponent],
  template: `
    <app-top-bar />
    <router-outlet />
    <app-notification />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
