import { InjectionToken } from '@angular/core';
import type { UsersSupportRepositoryPort } from '../ports/users-support-repository.port';
export const USERS_SUPPORT_REPOSITORY = new InjectionToken<UsersSupportRepositoryPort>(
  'USERS_SUPPORT_REPOSITORY',
);
