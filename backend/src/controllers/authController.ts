import { Request, Response } from 'express'
import { ZodError } from 'zod'
import {
  sendJson,
  successResponse,
  errorResponse,
} from '../utils/response'
import { AuthService } from '../services/authService'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators/authValidators'
import { asyncHandler, HttpError } from '../middleware/error'

const SESSION_COOKIE_NAME = 'rp_session'

export class AuthController {
  static register = asyncHandler(async (req: Request, res: Response) => {
    const input = registerSchema.parse(req.body)
    const { user } = await AuthService.register(input)
    return sendJson(res, 201, successResponse(user))
  })

  static login = asyncHandler(async (req: Request, res: Response) => {
    const input = loginSchema.parse(req.body)
    const { user, session } = await AuthService.login(input)

    res.cookie(SESSION_COOKIE_NAME, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 86400000, // 24 hours
    })

    return sendJson(res, 200, successResponse({ user, sessionId: session.id }))
  })

  static logout = asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.[SESSION_COOKIE_NAME]
    if (token) {
      await AuthService.logout(token)
    }
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })
    return sendJson(res, 200, successResponse({ message: 'Logged out successfully.' }))
  })

  static me = asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.[SESSION_COOKIE_NAME]
    if (!token) {
      throw new HttpError('No active session.', 401, 'NO_SESSION')
    }

    const user = await AuthService.getMe(token)
    if (!user) {
      throw new HttpError('Session expired or invalid.', 401, 'SESSION_EXPIRED')
    }

    return sendJson(res, 200, successResponse(user))
  })

  static forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const input = forgotPasswordSchema.parse(req.body)
    const result = await AuthService.forgotPassword(input.email)
    return sendJson(res, 200, successResponse(result))
  })

  static resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const input = resetPasswordSchema.parse(req.body)
    const result = await AuthService.resetPassword(input.token, input.newPassword)
    return sendJson(res, 200, successResponse(result))
  })

  // Centralized Zod error wrapper for all controllers
  static handleZodError(err: unknown, res: Response): Response | undefined {
    if (err instanceof ZodError) {
      const details: Record<string, string[]> = {}
      for (const issue of err.issues) {
        const path = issue.path.join('.') || 'body'
        if (!details[path]) details[path] = []
        details[path].push(issue.message)
      }
      const response = errorResponse('VALIDATION_ERROR', 'Invalid request data.', details)
      return sendJson(res, response.statusCode, response.body)
    }
    return undefined
  }
}
