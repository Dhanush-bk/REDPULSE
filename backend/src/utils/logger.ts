type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogMeta {
  [key: string]: unknown
}

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const currentLevel: LogLevel =
  (process.env.LOG_LEVEL as LogLevel) ?? 'info'

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[currentLevel]
}

function formatMessage(level: LogLevel, message: string, meta?: LogMeta): string {
  const ts = new Date().toISOString()
  const metaStr = meta && Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : ''
  return `[${ts}] ${level}: ${message}${metaStr}`
}

export const logger = {
  debug(message: string, meta?: LogMeta): void {
    if (shouldLog('debug')) console.debug(formatMessage('debug', message, meta))
  },
  info(message: string, meta?: LogMeta): void {
    if (shouldLog('info')) console.info(formatMessage('info', message, meta))
  },
  warn(message: string, meta?: LogMeta): void {
    if (shouldLog('warn')) console.warn(formatMessage('warn', message, meta))
  },
  error(message: string, meta?: LogMeta): void {
    if (shouldLog('error')) console.error(formatMessage('error', message, meta))
  },
}
