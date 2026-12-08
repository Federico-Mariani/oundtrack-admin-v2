import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { ModalService } from '@shared/ui/modal/modal.service';
import { CatalogPostersFacade } from '../../../application/state/facades/catalog-posters.facade';
import { CatalogPosterOwnerType } from '../../../domain/values/catalog-poster-owner-type';
import { CatalogPostersModal } from './catalog-posters-modal';

@Component({
  selector: 'app-catalog-posters-test-owner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
class CatalogPostersTestOwner {
  readonly view = inject(ViewContainerRef);
}

describe('CatalogPostersModal', () => {
  it.each([
    [null, false, false],
    [RequestErrorCode.Network, true, false],
    [null, true, true],
  ])(
    'closes with the correct refresh result (error %s, refresh %s, saved %s)',
    async (errorCode, refresh, saved) => {
      const selectError = signal<{ code: RequestErrorCode } | null>(null);
      const selectSucceeded = signal(false);
      TestBed.configureTestingModule({
        imports: [CatalogPostersTestOwner, CatalogPostersModal],
        providers: [
          {
            provide: CatalogPostersFacade,
            useValue: {
              requests: {
                load: { isSuccess: signal(false) },
                select: { error: selectError, isSuccess: selectSucceeded },
              },
              actions: { reset: vi.fn(), load: vi.fn() },
            },
          },
        ],
      });
      TestBed.overrideComponent(CatalogPostersModal, {
        set: {
          imports: [],
          providers: [],
          template: '<button type="button" (click)="ref.close(refreshOnDismiss())">Close</button>',
        },
      });
      const owner = TestBed.createComponent(CatalogPostersTestOwner);
      const ref = TestBed.inject(ModalService).open(
        CatalogPostersModal,
        {
          target: { type: CatalogPosterOwnerType.Movie, id: 'm1', locale: 'en-US' },
          title: 'Film',
          languageLabel: 'English',
        },
        { viewContainerRef: owner.componentInstance.view, disableClose: true },
      );
      const closed = vi.fn();
      ref.closed$.subscribe(closed);
      selectError.set(errorCode === null ? null : { code: errorCode });
      await owner.whenStable();
      const button = document.querySelector<HTMLButtonElement>('app-catalog-posters-modal button');

      expect(button).not.toBeNull();
      if (saved) selectSucceeded.set(true);
      else button?.click();
      await vi.waitFor(() => {
        expect(closed).toHaveBeenCalledExactlyOnceWith(refresh);
      });
      owner.destroy();
    },
  );
});
