import type { ApiError } from './api';

type Messages = Partial<Record<number, string>>;

const DEFAULTS: Messages = {
  0: 'Network error. Check your connection and try again.',
  422: 'Please check your details and try again.',
  429: 'Too many attempts. Please wait a while and try again.',
};

export function getErrorMessage(error: unknown, messages: Messages = {}): string {
  const status = (error as Partial<ApiError> | null)?.status ?? -1;
  return messages[status] ?? DEFAULTS[status] ?? 'Something went wrong. Please try again.';
}
