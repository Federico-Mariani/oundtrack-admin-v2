import { TestBed } from '@angular/core/testing';
import { DocumentTheme } from './platform/document-theme.adapter';
import { ThemeStorage } from './platform/theme-storage.adapter';
import { ThemeService } from './theme.service';

describe(ThemeService.name, () => {
  it.each([
    [null, 'dark'],
    ['light', 'light'],
    ['dark', 'dark'],
  ] as const)('initializes the dashboard from the saved preference %s', (saved, expected) => {
    const set = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        { provide: ThemeStorage, useValue: { read: () => saved, write: vi.fn() } },
        { provide: DocumentTheme, useValue: { set } },
      ],
    });
    const theme = TestBed.inject(ThemeService);
    theme.initialize();
    expect(theme.activeTheme()).toBe(expected);
    expect(set).toHaveBeenCalledWith(expected);
  });
});
