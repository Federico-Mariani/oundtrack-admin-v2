import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideMoon, lucideSunMedium } from '@ng-icons/lucide';
import { HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { isSupportedLanguage } from '@app/core/i18n/language/supported-language';
import { ThemeService } from '@app/core/theme/theme.service';
import type { SelectItem } from '@shared/interfaces/select-item';
import { Select } from '@shared/ui/select/select';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { sidebarTranslationsLoader } from '../../i18n/sidebar-translations.loader';
@Component({
  selector: 'app-dashboard-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, HlmSidebarTrigger, IconButton, Select],
  providers: [provideIcons({ lucideMoon, lucideSunMedium })],
  viewProviders: [provideTranslocoScope({ scope: 'sidebar', loader: sidebarTranslationsLoader })],
  host: { class: 'block shrink-0' },
  templateUrl: './dashboard-toolbar.html',
})
export class DashboardToolbar {
  readonly group = input<string>();
  readonly section = input<string>();
  protected readonly language = inject(LanguageService);
  protected readonly theme = inject(ThemeService);
  protected readonly languagesAvailable: Array<SelectItem> = this.language.options.map(
    (option) => ({
      label: option.label,
      value: option.code,
    }),
  );
  protected changeLanguage(language: string): void {
    if (isSupportedLanguage(language)) {
      this.language.change(language);
    }
  }
}
