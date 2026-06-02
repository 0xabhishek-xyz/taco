/**
 * Taco — logger wrapper.
 *
 * Always use this instead of raw console.log (enforced by ESLint).
 *
 * Day 7 will wire @sentry/react-native here (requires EAS dev client).
 * Until then this is dev-console only.
 */

/* eslint-disable no-console */

type Ctx = Record<string, unknown> | undefined;

const isDev = __DEV__;

export const log = {
  debug(msg: string, ctx?: Ctx) {
    if (isDev) console.log(`[debug] ${msg}`, ctx ?? '');
  },
  info(msg: string, ctx?: Ctx) {
    console.log(`[info]  ${msg}`, ctx ?? '');
    // TODO Day 7: Sentry.addBreadcrumb({ message: msg, level: 'info', data: ctx });
  },
  warn(msg: string, ctx?: Ctx) {
    console.warn(`[warn]  ${msg}`, ctx ?? '');
    // TODO Day 7: Sentry.addBreadcrumb({ message: msg, level: 'warning', data: ctx });
  },
  error(msg: string, err?: Error | unknown, ctx?: Ctx) {
    const realErr = err instanceof Error ? err : err ? new Error(String(err)) : new Error(msg);
    console.error(`[error] ${msg}`, realErr, ctx ?? '');
    // TODO Day 7: Sentry.captureException(realErr, { extra: ctx });
  },
};
