import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class RefundAttemptKeys {
  private readonly document = inject(DOCUMENT);
  forOrder(actorId: string, orderId: string): string | null {
    const key = 'oundtrack.refund.v1.' + actorId.toLowerCase() + '.' + orderId.toLowerCase();
    try {
      const storage = this.document.defaultView?.sessionStorage;
      if (!storage) return null;
      const previous = storage.getItem(key);
      if (previous !== null)
        return /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(previous)
          ? previous
          : null;
      const uuid = crypto.randomUUID();
      storage.setItem(key, uuid);
      return uuid;
    } catch {
      return null;
    }
  }
}
