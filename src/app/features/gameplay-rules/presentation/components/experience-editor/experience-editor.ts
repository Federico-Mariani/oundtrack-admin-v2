import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideSparkles } from '@ng-icons/lucide';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { FormSection } from '@shared/ui/form-section/form-section';
import { NumberInput } from '@shared/ui/number-input/number-input';
import { Reveal } from '@shared/ui/motion/reveal';
import { HINT_WEIGHT_FIELDS, XP_FIELDS } from '../../../domain/models/experience-rules.model';
import { GAMEPLAY_RULE_LIMITS } from '../../../domain/models/gameplay-rule-limits.model';
import type { GameplayRulesDraft } from '../../forms/gameplay-rules-draft.form';

@Component({
  selector: 'app-experience-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, PanelHeading, FormSection, NumberInput, Reveal],
  providers: [provideIcons({ lucideSparkles })],
  host: { class: 'block min-w-0' },
  templateUrl: './experience-editor.html',
})
export class ExperienceEditor {
  readonly fields = input.required<FieldTree<GameplayRulesDraft['experience']>>();
  readonly messages = input.required<(name: string) => ReadonlyArray<string>>();
  protected readonly xpFields = XP_FIELDS;
  protected readonly hintFields = HINT_WEIGHT_FIELDS;
  protected readonly limits = GAMEPLAY_RULE_LIMITS;
}
