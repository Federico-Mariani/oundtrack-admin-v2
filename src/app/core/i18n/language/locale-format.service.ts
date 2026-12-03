import { computed, inject, Injectable } from '@angular/core';
import { LanguageService } from './language.service';
@Injectable({ providedIn: 'root' })
export class LocaleFormatService {
  private readonly locale = inject(LanguageService).activeLocale;
  private readonly dateTime = computed(
    () => new Intl.DateTimeFormat(this.locale(), { dateStyle: 'medium', timeStyle: 'short' }),
  );
  private readonly number = computed(() => new Intl.NumberFormat(this.locale()));
  integer(value: number): string {
    return this.number().format(value);
  }
  decimal(value: number): string {
    return this.number().format(value);
  }
  timestamp(value: number): string {
    return Number.isFinite(new Date(value).getTime()) ? this.dateTime().format(value) : '—';
  }
}
