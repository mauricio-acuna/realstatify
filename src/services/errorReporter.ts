// Minimal error reporter stub. Configure SENTRY_DSN in environment when available.
import type { ReportFunc } from '../types'

const SENTRY_DSN = typeof process !== 'undefined' ? (process.env.SENTRY_DSN as string | undefined) : undefined

export function initErrorReporting(): void {
  if (!SENTRY_DSN) return
  // Example: dynamic import of Sentry (commented because it requires network and packages)
  // import('@sentry/browser').then(Sentry => Sentry.init({ dsn: SENTRY_DSN }))
}

export function captureException(e: unknown) {
  // If Sentry is configured, forward exception. Otherwise, fallback to console.error
  // Sentry.captureException?.(e)
  console.error('Captured exception:', e)
}
