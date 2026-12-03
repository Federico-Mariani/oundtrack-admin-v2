import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UsernameGrantAttempt {
  private readonly document = inject(DOCUMENT);

  begin(
    actorId: string,
    playerId: string,
  ): { readonly id: string; readonly complete: () => void } | null {
    try {
      const storage = this.document.defaultView?.sessionStorage;
      if (!storage) return null;
      const key = `oundtrack.username-grant.v1.${actorId.toLowerCase()}.${playerId.toLowerCase()}`;
      const id = storage.getItem(key) ?? crypto.randomUUID();
      if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(id))
        return null;
      storage.setItem(key, id);
      return {
        id,
        complete: () => {
          try {
            if (storage.getItem(key) === id) storage.removeItem(key);
          } catch {
            // Keep the existing key if access becomes unavailable. Reusing it cannot grant twice.
          }
        },
      };
    } catch {
      return null;
    }
  }
}
