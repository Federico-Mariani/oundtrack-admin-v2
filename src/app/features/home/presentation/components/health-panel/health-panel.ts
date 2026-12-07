import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { ServiceHealth, type ServerHealth } from '../../../domain/models/server-health.model';

@Component({
  selector: 'app-health-panel',
  templateUrl: './health-panel.html',
  imports: [DatePipe, DecimalPipe, HlmButton, NgIcon, PanelHeading, Shimmer, TranslocoDirective],
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthPanel {
  readonly health = input.required<ServerHealth | null>();
  readonly pending = input.required<boolean>();
  readonly failed = input.required<boolean>();
  readonly locale = input.required<string>();
  readonly refresh = output();
  protected readonly healthy = ServiceHealth.Healthy;
  protected readonly services = computed(() => {
    const health = this.health();
    return health
      ? (['mysql', 'redis'] as const).map((name) => ({
          name,
          status: health.services[name],
        }))
      : [];
  });
  protected readonly uptime = computed(() => {
    const seconds = this.health()?.uptimeSeconds ?? 0;
    return {
      days: Math.floor(seconds / 86400),
      hours: Math.floor(seconds / 3600) % 24,
      minutes: Math.floor(seconds / 60) % 60,
    };
  });

  protected inMiB(bytes: number): number {
    return bytes / (1024 * 1024);
  }
}
