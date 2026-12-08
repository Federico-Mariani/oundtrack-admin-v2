import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideTrash2, lucideTarget } from '@ng-icons/lucide';
import { Button } from '@shared/ui/button/button';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { FormSection } from '@shared/ui/form-section/form-section';
import { NumberInput } from '@shared/ui/number-input/number-input';
import { CheckboxChoice } from '@shared/ui/checkbox-choice/checkbox-choice';
import { Reveal } from '@shared/ui/motion/reveal';
import { GAMEPLAY_RULE_LIMITS } from '../../../domain/models/gameplay-rule-limits.model';
import type { GameplayRulesDraft } from '../../forms/gameplay-rules-draft.form';

@Component({
  selector: 'app-round-scoring-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslocoDirective,
    Button,
    IconButton,
    PanelHeading,
    FormSection,
    NumberInput,
    CheckboxChoice,
    Reveal,
  ],
  providers: [provideIcons({ lucidePlus, lucideTrash2, lucideTarget })],
  host: { class: 'block min-w-0' },
  templateUrl: './round-scoring-editor.html',
})
export class RoundScoringEditor {
  readonly fields = input.required<FieldTree<GameplayRulesDraft>>();
  readonly disabled = input(false);
  readonly messages = input.required<(name: string) => ReadonlyArray<string>>();
  readonly added = output();
  readonly removed = output<number>();
  protected readonly limits = GAMEPLAY_RULE_LIMITS;
}
