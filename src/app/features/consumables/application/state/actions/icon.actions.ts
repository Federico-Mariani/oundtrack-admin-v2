import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import { CONSUMABLES_STATE } from '../consumables-state-definition';
import { ConsumablesOperation } from '../consumables-request-operation';
import type { Consumable } from '../../../domain/models/consumable.model';
import type { UploadIconCommand } from '../../commands/upload-icon.command';
import { createAction, props } from '@ngrx/store';
import type { IconUploadProgress } from '../../workflows/icon-upload.phase';
export const IconActions = createRequestActions<
  { readonly command: UploadIconCommand },
  { readonly item: Consumable },
  { readonly error: RequestError }
>(CONSUMABLES_STATE.source, ConsumablesOperation.Icon);
export const iconProgressed = createAction(
  `[${CONSUMABLES_STATE.source} ${ConsumablesOperation.Icon}] Progress`,
  props<{ readonly progress: IconUploadProgress }>(),
);
