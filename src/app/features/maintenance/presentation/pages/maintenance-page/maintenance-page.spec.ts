import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { EMPTY, Subject } from 'rxjs';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { NotificationService } from '@app/core/notifications/notification.service';
import { RequestErrorCode, type RequestError } from '@shared/state/request/request-error';
import { ModalService } from '@shared/ui/modal/modal.service';
import { MaintenanceFacade } from '../../../application/state/facades/maintenance.facade';
import {
  MaintenancePhase,
  type MaintenanceSnapshot,
} from '../../../domain/models/maintenance.model';
import { MaintenancePage } from './maintenance-page';

describe('Maintenance page status refresh', () => {
  it.each(['confirmed', 'dismissed', 'backdrop', 'other-session', 'observation-failed'] as const)(
    'blocks new games only on a current, explicit confirmation (%s)',
    (transition) => {
      const initial: MaintenanceSnapshot = {
        phase: MaintenancePhase.Open,
        revision: 1,
        updatedAt: null,
        activeGames: 0,
        activeMatches: 0,
      };
      const snapshot = signal(initial);
      const pollError = signal(false);
      const accepted = new Subject<boolean | undefined>();
      const update = vi.fn();
      const warning = vi.fn();
      const open = vi.fn(() => ({ closing$: EMPTY, closed$: accepted.asObservable() }));
      TestBed.configureTestingModule({
        providers: [
          { provide: LocaleFormatService, useValue: {} },
          { provide: NotificationService, useValue: { warning } },
          { provide: TranslocoService, useValue: { translate: (key: string) => key } },
          { provide: ModalService, useValue: { open } },
          {
            provide: MaintenanceFacade,
            useValue: {
              data: { snapshot },
              requests: {
                read: { isLoading: signal(false), isError: signal(false) },
                poll: { isError: pollError },
                update: {
                  isLoading: signal(false),
                  isSuccess: signal(false),
                  isError: signal(false),
                  error: signal(null),
                },
              },
              actions: { read: vi.fn(), poll: vi.fn(), update },
            },
          },
        ],
      });
      TestBed.overrideComponent(MaintenancePage, {
        set: {
          imports: [],
          template: '<button type="button" (click)="changeState()">Change state</button>',
        },
      });
      const fixture = TestBed.createComponent(MaintenancePage);
      try {
        fixture.detectChanges();
        const element = fixture.nativeElement as HTMLElement;
        element.querySelector('button')?.click();
        expect(open).toHaveBeenCalledOnce();
        if (transition === 'other-session') {
          snapshot.set({ ...initial, phase: MaintenancePhase.Draining, revision: 2 });
        } else if (transition === 'observation-failed') {
          pollError.set(true);
        }
        accepted.next(transition === 'backdrop' ? undefined : transition !== 'dismissed');
        if (transition === 'confirmed') {
          expect(update).toHaveBeenCalledExactlyOnceWith({ active: true, expectedRevision: 1 });
        } else {
          expect(update).not.toHaveBeenCalled();
        }
        expect(warning).toHaveBeenCalledTimes(
          transition === 'other-session' || transition === 'observation-failed' ? 1 : 0,
        );
      } finally {
        accepted.complete();
        fixture.destroy();
      }
    },
  );

  it('uses a slow interval when open or closed and reconciles failed commands', () => {
    const initial: MaintenanceSnapshot = {
      phase: MaintenancePhase.Open,
      revision: 1,
      updatedAt: null,
      activeGames: 0,
      activeMatches: 0,
    };
    const snapshot = signal(initial);
    const updateError = signal<RequestError | null>(null);
    const poll = vi.fn();
    const read = vi.fn();
    const interval = vi.spyOn(window, 'setInterval');
    TestBed.configureTestingModule({
      providers: [
        { provide: LocaleFormatService, useValue: {} },
        { provide: NotificationService, useValue: {} },
        { provide: TranslocoService, useValue: {} },
        { provide: ModalService, useValue: {} },
        {
          provide: MaintenanceFacade,
          useValue: {
            data: { snapshot },
            requests: {
              read: { isLoading: signal(false), isError: signal(false) },
              poll: { isError: signal(false) },
              update: {
                isLoading: signal(false),
                isSuccess: signal(false),
                isError: () => updateError() !== null,
                error: updateError,
              },
            },
            actions: { read, poll },
          },
        },
      ],
    });
    TestBed.overrideComponent(MaintenancePage, { set: { imports: [], template: '' } });
    const fixture = TestBed.createComponent(MaintenancePage);
    try {
      fixture.detectChanges();
      expect(read).toHaveBeenCalledOnce();
      expect(interval).toHaveBeenLastCalledWith(expect.any(Function), 30_000);
      snapshot.set({ ...initial, phase: MaintenancePhase.Draining, revision: 2 });
      fixture.detectChanges();
      expect(interval).toHaveBeenLastCalledWith(expect.any(Function), 5_000);
      snapshot.set({ ...initial, phase: MaintenancePhase.Closed, revision: 3 });
      fixture.detectChanges();
      expect(interval).toHaveBeenLastCalledWith(expect.any(Function), 30_000);
      updateError.set({ code: RequestErrorCode.Network });
      fixture.detectChanges();
      expect(poll).toHaveBeenCalledOnce();
    } finally {
      fixture.destroy();
      interval.mockRestore();
    }
  });
});
