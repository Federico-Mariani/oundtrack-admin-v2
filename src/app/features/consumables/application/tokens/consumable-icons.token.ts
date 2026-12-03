import { InjectionToken } from '@angular/core';
import type { ConsumableIconsPort } from '../ports/consumable-icons.port';
export const CONSUMABLE_ICONS = new InjectionToken<ConsumableIconsPort>('ConsumableIcons');
