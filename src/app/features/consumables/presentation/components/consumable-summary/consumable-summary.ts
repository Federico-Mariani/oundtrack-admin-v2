import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { MetadataTag } from '@shared/ui/metadata-tag/metadata-tag';
import type { Consumable } from '../../../domain/models/consumable.model';
import {
  catalogRarityTags,
  catalogRevisionTag,
  catalogStatusTags,
} from '../../view-models/catalog-tags.view-model';
import { consumableName } from '../../view-models/consumable-name.view-model';
import { ConsumableArtwork } from '../consumable-artwork/consumable-artwork';

@Component({
  selector: 'app-consumable-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConsumableArtwork, MetadataTag, TranslocoDirective],
  host: { class: '@container block min-w-0' },
  templateUrl: './consumable-summary.html',
})
export class ConsumableSummary {
  readonly item = input.required<Consumable>();
  private readonly language = inject(LanguageService);
  protected readonly name = computed(() =>
    consumableName(this.item(), this.language.activeLocale()),
  );
  protected readonly statuses = catalogStatusTags;
  protected readonly rarities = catalogRarityTags;
  protected readonly revision = catalogRevisionTag;
}
