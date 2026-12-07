import type { ViewContainerRef } from '@angular/core';

export const ModalSize = {
  Compact: 'w-[32rem]',
  Form: 'w-[36rem]',
  Preview: 'w-[42rem]',
  Detail: 'w-[64rem]',
  Workspace: 'w-[66rem]',
} as const;

export type ModalSize = (typeof ModalSize)[keyof typeof ModalSize];

export interface ModalOptions {
  /** Pass the opening component's view container to retain feature-scoped providers. */
  readonly viewContainerRef: ViewContainerRef;
  readonly disableClose?: boolean;
  readonly size?: ModalSize;
}
