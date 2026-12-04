import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PageHeader } from '../page-header/page-header';

@Component({
  selector: 'app-catalog-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeader],
  host: { class: 'grid min-w-0 grid-cols-1 gap-(--layout-panel)' },
  templateUrl: './catalog-workspace.html',
})
export class CatalogWorkspace {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly icon = input.required<string>();
}
