import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import type { RequestSignals } from '@shared/state/request-signals';
import type { RequestError } from '@shared/state/request/request-error';

@Component({
  selector: 'app-user-section-state',
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button, Shimmer],
  template: `
    <ng-container *transloco="let t; prefix: 'usersSupport.support'">
      @if (request().isError()) {
        <div
          role="alert"
          class="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-card p-4"
        >
          <p class="text-sm text-destructive">{{ message() || t('loadFailed') }}</p>
          <app-button variant="outline" size="sm" [text]="t('retry')" (click)="retry.emit()" />
        </div>
      } @else if (request().isLoading() && !hasContent()) {
        <div
          role="status"
          class="animate-placeholder space-y-3 rounded-md border bg-card p-(--layout-panel)"
        >
          <span class="sr-only">{{ t('loading') }}</span>
          <app-shimmer class="block h-5 w-36 rounded-md" />
          <app-shimmer class="block h-16 w-full rounded-md" />
          <app-shimmer class="block h-16 w-full rounded-md" />
        </div>
      }
      @if (hasContent()) {
        <ng-content />
      }
    </ng-container>
  `,
})
export class UserSectionState {
  readonly request = input.required<RequestSignals<RequestError>>();
  readonly hasContent = input(false);
  readonly message = input('');
  readonly retry = output();
}
