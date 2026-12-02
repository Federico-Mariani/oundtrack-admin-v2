import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  Injector,
  output,
  signal,
  type OnInit,
  untracked,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Textarea } from '@shared/ui/textarea/textarea';
import { FormSection } from '@shared/ui/form-section/form-section';
import { ActionMenu } from '@shared/ui/action-menu/action-menu';
import type { ActionMenuItem } from '@shared/ui/action-menu/action-menu-item';
import { DetailList } from '@shared/ui/detail-list/detail-list';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { NumberInput } from '@shared/ui/number-input/number-input';
import { SelectField } from '@shared/ui/select-field/select-field';
import type { RequestError } from '@shared/state/request/request-error';
import type { SelectItem } from '@shared/interfaces/select-item';
import { LanguageService } from '@app/core/i18n/language/language.service';
import type { CatalogChangeCommand } from '../../../application/commands/catalog-change.command';
import { CatalogRarity } from '../../../domain/models/catalog-rarity.model';
import { editableStatuses } from '../../../domain/models/catalog-status.model';
import type { Consumable } from '../../../domain/models/consumable.model';
import type { EffectDefinition } from '../../../domain/models/effect-definition.model';
import type { EffectProgram } from '../../../domain/models/effect-program.model';
import { EffectProgramEditor } from '../effect-program-editor/effect-program-editor';
import { offerDraft, type OfferDraft } from '../../forms/offer-draft.form';
import {
  firstInvalidOfferSection,
  OfferEditorSection,
} from '../../view-models/offer-editor-section.view-model';
import { assessOffer, CATALOG_NUMBER_LIMIT } from '../../forms/offer-validation.form';
@Component({
  selector: 'app-offer-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    TranslocoDirective,
    TranslocoPipe,
    Button,
    TextInput,
    Textarea,
    NumberInput,
    SelectField,
    DetailList,
    FormSection,
    ActionMenu,
    EffectProgramEditor,
  ],
  templateUrl: './offer-editor.html',
})
export class OfferEditor implements OnInit {
  protected readonly format = inject(LocaleFormatService);
  private readonly i18n = inject(TranslocoService);
  private readonly language = inject(LanguageService);
  readonly item = input.required<Consumable | null>();
  readonly definitions = input.required<EffectDefinition>();
  readonly busy = input(false);
  readonly blocked = input(false);
  readonly failure = input<RequestError | null>(null);
  readonly save = output<CatalogChangeCommand>();
  readonly dismissed = output();
  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly sections = OfferEditorSection;
  protected readonly section = signal<OfferEditorSection>(OfferEditorSection.Studio);
  protected readonly validationAttempt = signal(0);
  protected readonly draft = signal(offerDraft(null));
  protected readonly fields = form(this.draft);
  protected readonly submitted = signal(false);
  protected readonly limit = CATALOG_NUMBER_LIMIT;
  protected readonly timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  protected readonly assessment = computed(() =>
    assessOffer(this.draft(), this.item(), this.definitions()),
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
  constructor() {
    effect(() => {
      const fields = Object.keys(this.failure()?.fieldErrors ?? {});
      if (fields.length)
        untracked(() => {
          this.revealInvalid(fields);
        });
    });
  }
  protected changeSection(section: OfferEditorSection): void {
    this.section.set(section);
    afterNextRender(
      () => {
        this.root.nativeElement
          .querySelector<HTMLElement>(`[data-editor-section="${section}"] [data-section-heading]`)
          ?.focus();
      },
      { injector: this.injector },
    );
  }
  protected editorMenu(t: (key: string) => string): Array<ActionMenuItem<OfferEditorSection>> {
    return Object.values(OfferEditorSection)
      .filter((section) => section !== this.section())
      .map((section) => ({ value: section, label: t('sections.' + section) }));
  }
  ngOnInit(): void {
    this.draft.set(offerDraft(this.item()));
  }
  protected setProgram(program: EffectProgram): void {
    this.draft.update((draft) => ({ ...draft, program }));
  }
  protected messages(field: keyof OfferDraft, serverField: string = field): Array<string> {
    const issue = this.assessment().errors[field];
    return [
      ...(this.submitted() && issue
        ? [this.i18n.translate('consumables.editor.validation.' + issue)]
        : []),
      ...(field === 'program'
        ? Object.entries(this.failure()?.fieldErrors ?? {})
            .filter(([key]) => key === 'program' || key.startsWith('program.'))
            .flatMap(([, errors]) => errors)
        : (this.failure()?.fieldErrors?.[serverField] ?? [])),
    ];
  }
  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const { errors, command } = this.assessment();
    this.revealInvalid(Object.keys(errors));
    if (command && !this.busy() && !this.blocked()) this.save.emit(command);
  }
  private revealInvalid(fields: ReadonlyArray<string>): void {
    const target = firstInvalidOfferSection(fields, this.section());
    if (!target) return;
    this.section.set(target);
    if (target === OfferEditorSection.Studio) {
      this.validationAttempt.update((value) => value + 1);
      return;
    }
    afterNextRender(
      () => {
        const panel = this.root.nativeElement.querySelector<HTMLElement>(
          '[data-editor-section="' + target + '"]',
        );
        const selector =
          ':is(input, textarea, select, button, [role="combobox"])[aria-invalid="true"]:not(:disabled)';
        const first = Array.from(panel?.querySelectorAll<HTMLElement>(selector) ?? []).find(
          (element) => element.getClientRects().length > 0,
        );
        (first ?? panel?.querySelector<HTMLElement>('[data-editor-error]'))?.focus();
      },
      { injector: this.injector },
    );
  }
  private options(group: string, values: ReadonlyArray<string>): Array<SelectItem> {
    this.language.activeLanguage();
    return values.map((value) => ({
      value,
      label: this.i18n.translate('consumables.table.' + group + '.' + value),
    }));
  }
}
