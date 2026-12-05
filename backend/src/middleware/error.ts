import { NextFunction, Request, Response } from 'express'
import { errorResponse, sendJson } from '../utils/response'
import { logger } from '../utils/logger'

export interface AppError extends Error {
  statusCode?: number
  code?: string
  details?: Record<string, string[]>
}

export class HttpError extends Error implements AppError {
  statusCode: number
  code: string
  details?: Record<string, string[]>

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR') {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.name = 'HttpError'
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<Response | void>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError('Route not found', 404, 'NOT_FOUND'))
}

export function errorHandler(
  err: Error | AppError | HttpError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
) {
  let statusCode = 500
  let code = 'INTERNAL_ERROR'
  let message = 'An unexpected error occurred.'
  let details: Record<string, string[]> | undefined

  if (err instanceof HttpError) {
    statusCode = err.statusCode
    code = err.code
    message = err.message
    details = err.details
  } else if ((err as AppError).statusCode) {
    statusCode = (err as AppError).statusCode!
    code = (err as AppError).code ?? 'APPLICATION_ERROR'
    message = err.message
    details = (err as AppError).details
  }

  // Log unexpected errors
  if (statusCode >= 500) {
    logger.error('Unhandled server error', {
      error: err.message,
      stack: err.stack,
    })
  }

  // Never leak stack traces to the client
  const response = errorResponse(code, message, details, statusCode)

  return sendJson(res, response.statusCode, response.body)
}
