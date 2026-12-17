import type { TimelineClip } from '../../view-models/effect-timeline.view-model';

export const ClipAction = {
  Edit: 'edit',
  Earlier: 'earlier',
  Later: 'later',
  Up: 'up',
  Down: 'down',
  Copy: 'copy',
  Duplicate: 'duplicate',
  Paste: 'paste',
  Remove: 'remove',
} as const;
export type ClipAction = (typeof ClipAction)[keyof typeof ClipAction];
export interface ClipCommand {
  readonly action: ClipAction;
  readonly clip?: TimelineClip;
}

export const clipTools = [
  { action: ClipAction.Earlier, icon: 'lucideArrowLeft' },
  { action: ClipAction.Later, icon: 'lucideArrowRight' },
  { action: ClipAction.Up, icon: 'lucideArrowUp' },
  { action: ClipAction.Down, icon: 'lucideArrowDown' },
  { action: ClipAction.Copy, icon: 'lucideCopy' },
  { action: ClipAction.Duplicate, icon: 'lucideCopyPlus' },
  { action: ClipAction.Paste, icon: 'lucideClipboardPaste' },
  { action: ClipAction.Edit, icon: 'lucidePencil' },
] as const;

export function clipShortcut(event: KeyboardEvent): ClipAction | undefined {
  if (
    event.defaultPrevented ||
    event.altKey ||
    !(event.target instanceof HTMLElement) ||
    event.target.closest(
      'input,textarea,select,[contenteditable=true],[role=slider],[role=combobox]',
    )
  )
    return;
  if (event.ctrlKey || event.metaKey) {
    if (event.target.ownerDocument.getSelection()?.toString()) return;
    switch (event.key.toLowerCase()) {
      case 'c':
        return ClipAction.Copy;
      case 'd':
        return ClipAction.Duplicate;
      case 'v':
        return ClipAction.Paste;
    }
  }
  if (!event.target.matches('[data-timeline-clip]')) return;
  switch (event.key) {
    case 'ArrowLeft':
      return event.ctrlKey || event.metaKey ? ClipAction.Earlier : undefined;
    case 'ArrowRight':
      return event.ctrlKey || event.metaKey ? ClipAction.Later : undefined;
    case 'ArrowUp':
      return ClipAction.Up;
    case 'ArrowDown':
      return ClipAction.Down;
    case 'Delete':
      return ClipAction.Remove;
  }
  return;
}
