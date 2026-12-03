import { PageHeader } from '@shared/ui/page-header/page-header';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  ViewContainerRef,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucidePackage, lucidePlus } from '@ng-icons/lucide';
import { Button } from '@shared/ui/button/button';
import { ModalService } from '@shared/ui/modal/modal.service';
import { ConsumablesFacade } from '../../../application/state/facades/consumables.facade';
import {
  CatalogDialogMode,
  type CatalogDialogParams,
} from '../../view-models/catalog-dialog-mode.view-model';
import { CatalogItemDialog } from '../../components/catalog-item-dialog/catalog-item-dialog';
import { ConsumablesTable } from '../../components/consumables-table/consumables-table';
@Component({
  selector: 'app-consumables-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeader, TranslocoDirective, Button, ConsumablesTable],
  providers: [provideIcons({ lucidePackage, lucidePlus })],
  templateUrl: './consumables-page.html',
})
export class ConsumablesPage {
  protected readonly facade = inject(ConsumablesFacade);
  protected readonly modes = CatalogDialogMode;
  private readonly modal = inject(ModalService);
  private readonly view = inject(ViewContainerRef);
  private readonly destroy = inject(DestroyRef);
  private opened = false;
  constructor() {
    this.reload();
    this.destroy.onDestroy(() => {
      this.facade.actions.resetCatalog();
    });
  }
  protected reload(): void {
    this.facade.actions.loadCatalog();
    this.facade.actions.loadDefinitions();
  }
  protected manage(params: CatalogDialogParams): void {
    if (this.opened) return;
    this.opened = true;
    this.modal
      .open(CatalogItemDialog, params, {
        viewContainerRef: this.view,
        disableClose: true,
        contentClass:
          params.mode === CatalogDialogMode.Create || params.mode === CatalogDialogMode.Edit
            ? 'w-[min(66rem,calc(100vw-2rem))] max-w-none scroll-pt-14 scroll-pb-36 p-6 sm:max-w-none sm:scroll-pb-24 sm:p-8'
            : 'w-[min(42rem,calc(100vw-2rem))] max-w-none p-6 sm:max-w-none sm:p-8',
      })
      .closed$.subscribe((changed) => {
        this.opened = false;
        if (changed && !this.destroy.destroyed) this.facade.actions.loadCatalog();
      });
  }
}
