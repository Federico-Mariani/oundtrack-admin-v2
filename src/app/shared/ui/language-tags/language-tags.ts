import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SupportedLocale } from '@shared/localization/supported-locale';

@Component({
  selector: 'app-language-tags',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-1.5">
      @for (language of languages(); track language) {
        <span
          class="inline-flex min-h-7 min-w-7 items-center justify-center rounded-md border border-foreground/15 bg-tile px-2 py-0.5 text-xs font-medium text-foreground"
          [attr.aria-label]="language === locales.Italian ? 'Italiano' : 'English'"
          [attr.title]="language === locales.Italian ? 'Italiano' : 'English'"
        >
          {{ language === locales.Italian ? 'IT' : 'EN' }}
        </span>
      } @empty {
        <span class="text-muted-foreground">—</span>
      }
    </div>
  `,
})
export class LanguageTags {
  protected readonly locales = SupportedLocale;
  readonly languages = input.required<ReadonlyArray<SupportedLocale>>();
}
