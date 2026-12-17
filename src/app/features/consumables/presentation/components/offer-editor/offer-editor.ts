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
import type { ImageSelection } from '@app/core/uploads/image-selection';
import { ImageUploadField } from '@shared/ui/image-upload-field/image-upload-field';
import { Button } from '@shared/ui/button/button';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Textarea } from '@shared/ui/textarea/textarea';
import { FormSection } from '@shared/ui/form-section/form-section';
import { Tabs } from '@shared/ui/tabs/tabs';
import { TabContent } from '@shared/ui/tabs/tab-content';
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
import type { EffectProgram, ProgramValue } from '../../../domain/models/effect-program.model';
import { equalProgramValue } from '../../../domain/policies/effect-program-schema.policy';
import { EffectProgramField } from '../effect-program-field/effect-program-field';
import { EffectProgramEditor } from '../effect-program-editor/effect-program-editor';
import { offerDraft, type OfferDraft } from '../../forms/offer-draft.form';
import {
  firstInvalidOfferSection,
  OfferEditorSection,
  offerSectionForField,
} from '../../view-models/offer-editor-section.view-model';
import { assessOffer, CATALOG_NUMBER_LIMIT } from '../../forms/offer-validation.form';
@Component({
  selector: 'app-offer-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslocoDirective,
    TranslocoPipe,
    Button,
    TextInput,
    Textarea,
    NumberInput,
    SelectField,
    DetailList,
    FormSection,
    Tabs,
    TabContent,
    EffectProgramEditor,
    EffectProgramField,
    ImageUploadField,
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
  readonly artwork = input<ImageSelection | null>(null);
  readonly save = output<CatalogChangeCommand>();
  readonly dismissed = output();
  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly sections = OfferEditorSection;
  protected readonly section = signal<OfferEditorSection>(OfferEditorSection.Studio);
  private readonly order = [
    OfferEditorSection.Languages,
    OfferEditorSection.Offer,
    OfferEditorSection.Studio,
  ];
  protected readonly creating = computed(() => this.item() === null);
  protected readonly stepIndex = computed(() => this.order.indexOf(this.section()));
  protected readonly lastStep = computed(() => this.stepIndex() === this.order.length - 1);
  protected readonly draftProgramFields = computed(
    () => this.definitions().schema.properties ?? {},
  );
  protected readonly showTechnicalErrors = computed(() => this.showsErrors('program.category'));
  private readonly checkedSections = signal<ReadonlySet<OfferEditorSection>>(new Set());
  protected readonly artworkInvalid = computed(() => {
    const artwork = this.artwork();
    return !!artwork && (artwork.invalid() || artwork.multiple());
  });
  protected readonly validationAttempt = signal(0);
  private readonly initial = this.splitDraft(null);
  private readonly offer = signal(this.initial.fields);
  private readonly program = signal(this.initial.program);
  protected readonly draft = computed<OfferDraft>(() => ({
    ...this.offer(),
    program: this.program(),
  }));
  protected readonly fields = form(this.offer);
  protected readonly submitted = signal(false);
  protected readonly limit = CATALOG_NUMBER_LIMIT;
  protected readonly timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  protected readonly revisingProgram = computed(() => {
    const saved = this.item();
    return !!saved && !equalProgramValue(saved.program, this.draft().program);
  });
  protected readonly assessment = computed(() =>
    assessOffer(this.draft(), this.item(), this.definitions()),
  );
  protected readonly invalidSections = computed(() => {
    const local = Object.keys(this.assessment().errors).filter((field) => this.showsErrors(field));
    const remote = Object.keys(this.failure()?.fieldErrors ?? {});
    const invalid = new Set([...local, ...remote].map(offerSectionForField));
    if (this.artworkInvalid()) invalid.add(OfferEditorSection.Languages);
    return invalid;
  });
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
  protected changeSection(value: string): void {
    const section = Object.values(OfferEditorSection).find((candidate) => candidate === value);
    if (section) this.section.set(section);
  }
  ngOnInit(): void {
    const { fields, program } = this.splitDraft(this.item());
    this.offer.set(fields);
    this.program.set(program);
    if (this.creating()) this.section.set(OfferEditorSection.Languages);
  }
  private splitDraft(item: Consumable | null): {
    fields: Omit<OfferDraft, 'program'>;
    program: EffectProgram;
  } {
    const { program, ...fields } = offerDraft(item);
    return { program, fields };
  }
  protected setProgram(program: EffectProgram): void {
    this.program.set(program);
  }
  protected setCategory(value: ProgramValue | undefined): void {
    this.program.update((program) => ({
      ...program,
      category: typeof value === 'string' ? value : '',
    }));
  }
  protected setPriority(value: ProgramValue | undefined): void {
    this.program.update((program) => ({
      ...program,
      priority: typeof value === 'number' ? value : NaN,
    }));
  }

  protected messages(field: keyof OfferDraft, serverField: string = field): Array<string> {
    const issue = this.assessment().errors[field];
    return [
      ...(this.showsErrors(field) && issue
        ? [this.i18n.translate('consumables.editor.validation.' + issue)]
        : []),
      ...(field === 'program'
        ? Object.entries(this.failure()?.fieldErrors ?? {})
            .filter(
              ([key]) =>
                (key === 'program' || key.startsWith('program.')) &&
                offerSectionForField(key) === OfferEditorSection.Studio,
            )
            .flatMap(([, errors]) => errors)
        : (this.failure()?.fieldErrors?.[serverField] ?? [])),
    ];
  }
  protected submit(event: Event): void {
    event.preventDefault();
    if (this.busy() || this.blocked() || this.artwork()?.checking()) return;
    if (this.creating() && !this.lastStep()) {
      this.advance();
      return;
    }
    this.submitted.set(true);
    const { errors, command } = this.assessment();
    if (this.artworkInvalid()) {
      this.goTo(OfferEditorSection.Languages, '[data-artwork-recovery] button');
      return;
    }
    this.revealInvalid(Object.keys(errors));
    if (command) this.save.emit(command);
  }

  protected goBack(): void {
    const index = this.stepIndex();
    if (index > 0) this.goTo(this.order[index - 1]);
  }

  private advance(): void {
    const current = this.section();
    this.checkedSections.update((sections) => new Set([...sections, current]));
    const errors = Object.keys(this.assessment().errors).filter(
      (field) => offerSectionForField(field) === current,
    );
    if (errors.length) {
      this.revealInvalid(errors);
    } else if (current === OfferEditorSection.Languages && this.artworkInvalid()) {
      this.goTo(current, '[data-artwork-recovery] button');
    } else {
      const next = this.order.at(this.stepIndex() + 1);
      if (next) this.goTo(next);
    }
  }

  private goTo(section: OfferEditorSection, selector = '[data-offer-step-heading]'): void {
    this.section.set(section);
    afterNextRender(
      () => {
        this.root.nativeElement
          .querySelector<HTMLElement>('[data-editor-section="' + section + '"] ' + selector)
          ?.focus();
      },
      { injector: this.injector },
    );
  }

  private showsErrors(field: string): boolean {
    return this.submitted() || this.checkedSections().has(offerSectionForField(field));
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
