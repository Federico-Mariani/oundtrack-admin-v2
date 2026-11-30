import type { Observable } from 'rxjs';
import type { UploadIconCommand } from '../commands/upload-icon.command';
import type { IconUploadProgress } from '../workflows/icon-upload.phase';
import type { Consumable } from '../../domain/models/consumable.model';
export interface ConsumableIconsPort {
  upload(command: UploadIconCommand): Observable<IconUploadProgress | Consumable>;
}
