import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  type OnInit,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { TextInput } from '@shared/ui/text-input/text-input';
import { TextArea } from '@shared/ui/text-area/text-area';
import { NumberInput } from '@shared/ui/number-input/number-input';
import { Select } from '@shared/ui/select/select';
import { SelectField } from '@shared/ui/select-field/select-field';
import type { RequestError } from '@shared/state/request/request-error';
import type { SelectItem } from '@shared/interfaces/select-item';
import { LanguageService } from '@app/core/i18n/language/language.service';
import type { CatalogChangeCommand } from '../../../application/commands/catalog-change.command';
import { CatalogRarity } from '../../../domain/models/catalog-rarity.model';
import { editableStatuses } from '../../../domain/models/catalog-status.model';
import type { Consumable } from '../../../domain/models/consumable.model';
import {
  SUPPORTED_EFFECT_SCHEMA,
  type EffectDefinition,
} from '../../../domain/models/effect-definition.model';
import { offerDraft, type OfferDraft } from '../../forms/offer-draft.form';
import { assessOffer, CATALOG_NUMBER_LIMIT } from '../../forms/offer-validation.form';
@Component({
  selector: 'app-offer-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button, TextInput, TextArea, NumberInput, Select, SelectField],
  templateUrl: './offer-editor.html',
})
export class OfferEditor implements OnInit {
  private readonly i18n = inject(TranslocoService);
  private readonly language = inject(LanguageService);
  readonly item = input.required<Consumable | null>();
  readonly definitions = input.required<ReadonlyArray<EffectDefinition>>();
  readonly busy = input(false);
  readonly blocked = input(false);
  readonly failure = input<RequestError | null>(null);
  readonly save = output<CatalogChangeCommand>();
  readonly dismissed = output();
  protected readonly draft = signal(offerDraft(null));
  protected readonly fields = form(this.draft);
  protected readonly submitted = signal(false);
  protected readonly limit = CATALOG_NUMBER_LIMIT;
  protected readonly timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  protected readonly effects = computed(() =>
    this.definitions()
      .filter((d) => d.schemaVersion === SUPPORTED_EFFECT_SCHEMA)
      .map((d) => ({ value: d.effectType, label: this.effectLabel(d.effectType) })),
  );
  protected readonly definition = computed(() =>
    this.definitions().find((d) => d.effectType === this.draft().effectType),
  );
  protected readonly assessment = computed(() =>
    assessOffer(this.draft(), this.item(), this.definition()),
  );
  protected readonly unchanged = computed(
    () =>
      this.item() !== null &&
      !this.assessment().command &&
      !Object.keys(this.assessment().errors).length,
  );
  protected readonly rarities = computed(() =>
    this.options('rarities', Object.values(CatalogRarity)),
  );
  protected readonly statuses = computed(() =>
    this.options('statuses', editableStatuses(this.item()?.status)),
  );
  ngOnInit(): void {
    const item = this.item();
    this.draft.set(
      offerDraft(
        item,
        this.definitions().find((d) =>
          item ? d.effectType === item.effectType : d.schemaVersion === SUPPORTED_EFFECT_SCHEMA,
        ),
      ),
    );
  }
  protected selectEffect(type: string): void {
    const d = this.definitions().find((def) => def.effectType === type);
    if (d)
      this.draft.update((draft) => ({
        ...draft,
        effectType: type,
        durationMs: String(d.defaultMs),
      }));
  }
  protected messages(field: keyof OfferDraft, serverField: string = field): Array<string> {
    const issue = this.assessment().errors[field];
    return [
      ...(this.submitted() && issue
        ? [this.i18n.translate('consumables.editor.validation.' + issue)]
        : []),
      ...(this.failure()?.fieldErrors?.[serverField] ?? []),
    ];
  }
  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const command = this.assessment().command;
    if (command && !this.busy() && !this.blocked()) this.save.emit(command);
  }
  protected effectLabel(type: string): string {
    this.language.activeLanguage();
    const labels = this.i18n.translateObject<Record<string, string>>('consumables.editor.effects');
    return labels[type] ?? type.replaceAll('_', ' ');
  }
  private options(group: string, values: ReadonlyArray<string>): Array<SelectItem> {
    this.language.activeLanguage();
    return values.map((value) => ({
      value,
      label: this.i18n.translate('consumables.table.' + group + '.' + value),
    }));
  }
}
