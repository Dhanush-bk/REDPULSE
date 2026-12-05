import type { Response } from 'express'

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: Record<string, string[]>
  }
  meta?: {
    timestamp: string
    requestId?: string
  }
}

export function successResponse<T>(data: T, meta?: ApiResponse<T>['meta']): ApiResponse<T> {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  }
}

export function errorResponse(
  code: string,
  message: string,
  details?: Record<string, string[]>,
  statusCode: number = 400,
): { statusCode: number; body: ApiResponse } {
  return {
    statusCode,
    body: {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    },
  }
}

export function sendJson<T>(
  res: Response,
  statusCode: number,
  payload: ApiResponse<T>,
): Response {
  return res.status(statusCode).json(payload)
}
