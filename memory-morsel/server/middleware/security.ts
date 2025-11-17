import rateLimit from 'express-rate-limit';
import { AppError } from '../_core/errorHandler';

/**
 * Rate limiting middleware for API endpoints
 */

// General API rate limit (100 requests per 15 minutes)
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      message: 'Too many requests from this IP, please try again after 15 minutes',
      retryAfter: req.rateLimit.resetTime,
    });
  },
});

// Stricter rate limit for AI endpoints (10 requests per 3 minutes)
export const aiLimiter = rateLimit({
  windowMs: 3 * 60 * 1000, // 3 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      message: 'Too many AI requests, please slow down. You can send 10 requests every 3 minutes.',
      retryAfter: req.rateLimit.resetTime,
    });
  },
});

// Strict rate limit for auth endpoints (5 requests per 15 minutes)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      message: 'Too many authentication attempts, please try again after 15 minutes',
      retryAfter: req.rateLimit.resetTime,
    });
  },
});

// Input sanitization helper - Note: Content should be sanitized on the client
export const sanitizeInput = (input: string) => {
  // Basic sanitization - but for comprehensive XSS protection,
  // content should be sanitized before rendering in the frontend
  if (typeof input !== 'string') return '';
  return input.trim();
};

// Validate user ID
export const validateUserId = (userId: number | undefined): number => {
  if (!userId || typeof userId !== 'number' || userId <= 0) {
    throw new AppError(
      'UNAUTHORIZED',
      'Invalid user ID',
      401,
      { userId }
    );
  }
  return userId;
};

// Validate story ID
export const validateStoryId = (storyId: number) => {
  if (!storyId || typeof storyId !== 'number' || storyId <= 0) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Invalid story ID',
      400,
      { storyId }
    );
  }
  return storyId;
};

// Validate pagination params
export const validatePagination = (limit: unknown, offset: unknown) => {
  const parsedLimit = typeof limit === 'string' ? parseInt(limit) : limit;
  const parsedOffset = typeof offset === 'string' ? parseInt(offset) : offset;

  const finalLimit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : 50;
  const finalOffset = Number.isFinite(parsedOffset) ? Math.max(parsedOffset, 0) : 0;

  return { limit: finalLimit, offset: finalOffset };
};

// Validation error handler
export const handleValidationError = (error: unknown, res: Response) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: {
        type: error.type,
        message: error.message,
        details: error.metadata,
      },
    });
  }

  if (error instanceof Error) {
    // Don't expose internal errors in production
    const isProduction = process.env.NODE_ENV === 'production';
    return res.status(500).json({
      error: {
        type: 'INTERNAL_ERROR',
        message: isProduction ? 'Something went wrong' : error.message,
        details: isProduction ? undefined : error.stack,
      },
    });
  }

  return res.status(500).json({
    error: {
      type: 'UNKNOWN_ERROR',
      message: 'Unknown error occurred',
    },
  });
};

// Comprehensive HTML sanitization using regex patterns for server-side
// Note: Frontend should use DOMPurify for client-side sanitization
export const sanitizeHtmlContent = (content: string): string => {
  if (typeof content !== 'string') return '';

  // Remove script tags and content
  let sanitized = content.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove event handler attributes (onclick, onerror, etc.)
  sanitized = sanitized.replace(/\s+on\w+\s*=\s*["']?[^"']*["']?/gi, '');

  // Remove javascript: URLs
  sanitized = sanitized.replace(/href\s*=\s*["']?javascript:[^"']*["']?/gi, 'href="#"');

  // Remove data URLs that could contain scripts
  sanitized = sanitized.replace(/src\s*=\s*["']?data:[^"']*["']?/gi, '');

  return sanitized.trim();
};
