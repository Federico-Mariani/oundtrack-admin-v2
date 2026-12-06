import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideActivity,
  lucideArrowDown,
  lucideArrowUp,
  lucideCpu,
  lucideRefreshCw,
  lucideServer,
  lucideZap,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { InfrastructureMetric } from '../../../domain/models/infrastructure-metric.model';
import type { InfrastructureMetrics } from '../../../domain/models/infrastructure-metrics.model';
import { InfrastructureStatus } from '../../../domain/models/infrastructure-status.model';

@Component({
  selector: 'app-infrastructure-panel',
  templateUrl: './infrastructure-panel.html',
  imports: [DatePipe, DecimalPipe, HlmButton, NgIcon, PanelHeading, TranslocoDirective],
  providers: [
    provideIcons({
      lucideActivity,
      lucideArrowDown,
      lucideArrowUp,
      lucideCpu,
      lucideRefreshCw,
      lucideServer,
      lucideZap,
    }),
  ],
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfrastructurePanel {
  readonly snapshot = input.required<InfrastructureMetrics | null>();
  readonly locale = input.required<string>();
  readonly pending = input.required<boolean>();
  readonly failed = input.required<boolean>();
  readonly refresh = output();
  protected readonly status = InfrastructureStatus;
  protected readonly metric = InfrastructureMetric;
  protected readonly cards = [
    { key: InfrastructureMetric.Status, icon: 'lucideActivity', accent: 'bg-info/10 text-info' },
    { key: InfrastructureMetric.Cpu, icon: 'lucideCpu', accent: 'bg-info/10 text-info' },
    { key: InfrastructureMetric.Credits, icon: 'lucideZap', accent: 'bg-warning/10 text-warning' },
    {
      key: InfrastructureMetric.NetworkIn,
      icon: 'lucideArrowDown',
      accent: 'bg-success/10 text-success',
    },
    {
      key: InfrastructureMetric.NetworkOut,
      icon: 'lucideArrowUp',
      accent: 'bg-success/10 text-success',
    },
  ] as const;

  protected toDisplayValue(key: InfrastructureMetric, value: number): number {
    return key === InfrastructureMetric.NetworkIn || key === InfrastructureMetric.NetworkOut
      ? value / (1024 * 1024)
      : value;
  }
}
