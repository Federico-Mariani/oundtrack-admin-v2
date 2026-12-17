import {
  lucideArchive,
  lucideCircleCheck,
  lucideGem,
  lucideHistory,
  lucidePencilLine,
} from '@ng-icons/lucide';
import { TagTone, type TagAppearance } from '@shared/ui/metadata-tag/metadata-tag';
import { CatalogRarity } from '../../domain/models/catalog-rarity.model';
import { CatalogStatus } from '../../domain/models/catalog-status.model';

export const catalogStatusTags = {
  [CatalogStatus.Active]: { tone: TagTone.Success, icon: lucideCircleCheck },
  [CatalogStatus.Draft]: { tone: TagTone.Warning, icon: lucidePencilLine },
  [CatalogStatus.Archived]: { tone: TagTone.Neutral, icon: lucideArchive },
} satisfies Record<CatalogStatus, TagAppearance>;

export const catalogRarityTags = {
  [CatalogRarity.Common]: { tone: TagTone.Neutral, icon: lucideGem },
  [CatalogRarity.Rare]: { tone: TagTone.Info, icon: lucideGem },
  [CatalogRarity.Epic]: { tone: TagTone.Accent, icon: lucideGem },
} satisfies Record<CatalogRarity, TagAppearance>;

export const catalogRevisionTag = {
  tone: TagTone.Neutral,
  icon: lucideHistory,
} satisfies TagAppearance;
