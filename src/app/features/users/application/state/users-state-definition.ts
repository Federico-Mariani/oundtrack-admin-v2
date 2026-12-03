export const USERS_STATE_DEFINITION = { key: 'usersSupport', source: 'Users Support' } as const;

export function sanitizeUsersSupportState(state: object): object {
  if (!Object.hasOwn(state, USERS_STATE_DEFINITION.key)) return state;
  return { ...state, [USERS_STATE_DEFINITION.key]: '[redacted]' };
}

export function sanitizeUsersSupportAction<T extends { readonly type: string }>(
  action: T,
): T | { readonly type: string } {
  return action.type.startsWith(`[${USERS_STATE_DEFINITION.source} `)
    ? { type: action.type }
    : action;
}
