import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideX } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import type { SelectItem } from '@shared/interfaces/select-item';
import { TextInput } from '@shared/ui/text-input/text-input';

import { effectIcon, timelineIcons } from '../../view-models/timeline-icons.view-model';

export interface EffectPickerItem extends SelectItem {
  readonly description?: string;
}

interface EffectGroup {
  readonly key: string;
  readonly label: string;
  readonly items: ReadonlyArray<EffectPickerItem>;
}

function searchable(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase();
}

@Component({
  selector: 'app-effect-picker',
  templateUrl: './effect-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButton, NgIcon, TextInput],
  providers: [provideIcons({ ...timelineIcons, lucidePlus, lucideX })],
  host: { class: 'block min-w-0', '(keydown.escape)': 'dismiss($event)' },
})
export class EffectPicker {
  private static nextId = 0;
  readonly items = input.required<ReadonlyArray<EffectPickerItem>>();
  readonly addLabel = input.required<string>();
  readonly closeLabel = input.required<string>();
  readonly searchLabel = input.required<string>();
  readonly emptyLabel = input.required<string>();
  readonly categoryLabels = input.required<Readonly<Record<string, string>>>();
  readonly allLabel = input('');
  readonly filterLabel = input('');
  protected readonly category = signal('');
  protected readonly categories = computed(() =>
    Array.from(new Map(this.catalog().map(({ key, category }) => [key, category])).entries()).map(
      ([value, label]) => ({ value, label }),
    ),
  );
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly restoreFocusOnPick = input(false);
  readonly embedded = input(false);
  readonly picked = output<string>();
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly search = viewChild<ElementRef<HTMLElement>>('search');
  private readonly results = viewChild<ElementRef<HTMLElement>>('results');
  protected readonly icon = effectIcon;
  protected readonly id = 'effect-picker-' + String(EffectPicker.nextId++);
  protected readonly open = signal(false);
  private readonly query = signal('');
  protected readonly searchField = form(this.query);
  private readonly catalog = computed(() => {
    const labels = this.categoryLabels();
    return this.items().map((item) => {
      const prefix = item.value.split('.')[0];
      const key = Object.hasOwn(labels, prefix) ? prefix : 'other';
      const category = labels[key] ?? '';
      return {
        item,
        key,
        category,
        text: searchable([item.label, item.description, category, item.value].join(' ')),
      };
    });
  });
  protected readonly groups = computed<ReadonlyArray<EffectGroup>>(() => {
    const tokens = searchable(this.query().trim()).split(/\s+/u).filter(Boolean);
    const groups = new Map<
      string,
      { key: string; label: string; items: Array<EffectPickerItem> }
    >();
    for (const { item, key, category, text } of this.catalog()) {
      if (this.category() && this.category() !== key) continue;
      if (!tokens.every((token) => text.includes(token))) continue;
      const group = groups.get(key);
      if (group) group.items.push(item);
      else groups.set(key, { key, label: category, items: [item] });
    }
    return [...groups.values()];
  });

  protected toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }
    if (this.disabled()) return;
    this.open.set(true);
    afterNextRender(() => this.search()?.nativeElement.querySelector('input')?.focus(), {
      injector: this.injector,
    });
  }

  protected dismiss(event: Event): void {
    if (!this.open()) return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
  }

  protected focusFirstResult(event: Event): void {
    event.preventDefault();
    this.results()
      ?.nativeElement.querySelector<HTMLButtonElement>('button:not(:disabled)')
      ?.focus();
  }

  protected pickFromSearch(event: Event): void {
    // The picker lives inside the offer form; Enter here must not save the offer.
    event.preventDefault();
    const groups = this.groups();
    const group = groups.at(0);
    const item = group?.items.at(0);
    if (groups.length === 1 && group?.items.length === 1 && item) this.pick(item);
  }

  protected pick(item: EffectPickerItem): void {
    if (this.disabled()) return;
    this.close(this.restoreFocusOnPick());
    this.picked.emit(item.value);
  }

  private close(restoreFocus = true): void {
    this.open.set(false);
    this.query.set('');
    this.category.set('');
    if (restoreFocus) this.trigger().nativeElement.focus();
  }
}
