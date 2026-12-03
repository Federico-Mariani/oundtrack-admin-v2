export const IconUploadPhase = {
  Preparing: 'preparing',
  Uploading: 'uploading',
  Confirming: 'confirming',
} as const;
export type IconUploadPhase = (typeof IconUploadPhase)[keyof typeof IconUploadPhase];
export interface IconUploadProgress {
  readonly phase: IconUploadPhase;
  readonly percent: number;
  readonly confirmationId: string | null;
}
