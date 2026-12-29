/** Validate while typing. Errors wait for a short pause; fixes clear at once. */
export const live = { mode: 'onChange', delayError: 500 } as const;
