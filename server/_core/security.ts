import { Request, Response, NextFunction } from "express";

/**
 * Security Middleware
 * 
 * Implements:
 * - CORS configuration
 * - Rate limiting
 * - Input validation
 * - Security headers
 * - CSRF protection
 */

// Rate limiting store (in-memory for demo, use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

/**
 * Rate limiting middleware
 * Limits requests per IP address
 */
export function rateLimitMiddleware(
  windowMs: number = 60 * 1000, // 1 minute
  maxRequests: number = 100
) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || "unknown";
    const now = Date.now();

    let record = rateLimitStore.get(ip);

    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + windowMs };
      rateLimitStore.set(ip, record);
    }

    record.count++;

    if (record.count > maxRequests) {
      res.status(429).json({
        error: "Too many requests",
        retryAfter: Math.ceil((record.resetTime - now) / 1000),
      });
      return;
    }

    res.set("X-RateLimit-Limit", maxRequests.toString());
    res.set("X-RateLimit-Remaining", (maxRequests - record.count).toString());
    res.set("X-RateLimit-Reset", record.resetTime.toString());

    next();
  };
}

/**
 * CORS configuration
 */
export const corsConfig = {
  origin: process.env.ALLOWED_ORIGINS?.split(",") || ["http://localhost:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400,
};

/**
 * Security headers middleware
 */
export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction) {
  // Prevent clickjacking
  res.setHeader("X-Frame-Options", "DENY");

  // Prevent MIME type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");

  // Enable XSS protection
  res.setHeader("X-XSS-Protection", "1; mode=block");

  // Content Security Policy
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
  );

  // Referrer Policy
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  // Permissions Policy
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

  next();
}

/**
 * Input validation middleware
 */
export function validateInput(req: Request, res: Response, next: NextFunction) {
  // Sanitize request body
  if (req.body && typeof req.body === "object") {
    sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query && typeof req.query === "object") {
    sanitizeObject(req.query);
  }

  next();
}

/**
 * Recursively sanitize object to prevent XSS
 */
function sanitizeObject(obj: any): void {
  for (const key in obj) {
    if (typeof obj[key] === "string") {
      obj[key] = sanitizeString(obj[key]);
    } else if (typeof obj[key] === "object" && obj[key] !== null) {
      sanitizeObject(obj[key]);
    }
  }
}

/**
 * Sanitize string to prevent XSS attacks
 */
function sanitizeString(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

/**
 * CSRF token validation
 */
export function validateCSRFToken(req: Request, res: Response, next: NextFunction) {
  // Skip CSRF validation for GET requests
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return next();
  }

  const token = req.headers["x-csrf-token"] as string;
  const sessionToken = (req as any).session?.csrfToken;

  if (!token || token !== sessionToken) {
    res.status(403).json({ error: "CSRF token validation failed" });
    return;
  }

  next();
}

/**
 * Request logging middleware
 */
export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });

  next();
}

/**
 * Error handling middleware
 */
export function errorHandlingMiddleware(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error("Error:", err);

  // Don't expose internal error details in production
  const isDevelopment = process.env.NODE_ENV === "development";
  const errorMessage = isDevelopment ? err.message : "Internal server error";

  res.status(err.status || 500).json({
    error: errorMessage,
    ...(isDevelopment && { stack: err.stack }),
  });
}

/**
 * Validate API key
 */
export function validateAPIKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers["x-api-key"] as string;
  const validAPIKey = process.env.API_KEY;

  if (!validAPIKey) {
    return next(); // Skip validation if API key not configured
  }

  if (!apiKey || apiKey !== validAPIKey) {
    res.status(401).json({ error: "Invalid or missing API key" });
    return;
  }

  next();
}

/**
 * Validate request size
 */
export function validateRequestSize(maxSize: string = "10mb") {
  return (req: Request, res: Response, next: NextFunction) => {
    const contentLength = parseInt(req.headers["content-length"] || "0");
    const maxSizeBytes = parseSize(maxSize);

    if (contentLength > maxSizeBytes) {
      res.status(413).json({
        error: "Payload too large",
        maxSize,
      });
      return;
    }

    next();
  };
}

/**
 * Parse size string (e.g., "10mb" -> bytes)
 */
function parseSize(size: string): number {
  const units: { [key: string]: number } = {
    b: 1,
    kb: 1024,
    mb: 1024 * 1024,
    gb: 1024 * 1024 * 1024,
  };

  const match = size.toLowerCase().match(/^(\d+)([a-z]+)$/);
  if (!match) return 10 * 1024 * 1024; // Default 10MB

  const [, num, unit] = match;
  return parseInt(num) * (units[unit] || 1);
}

/**
 * SQL injection prevention - parameterized queries are handled by ORM
 * This is a reminder to always use parameterized queries
 */
export function preventSQLInjection(query: string): boolean {
  // Check for common SQL injection patterns
  const sqlInjectionPatterns = [
    /(\b(UNION|SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/i,
    /(-{2}|\/\*|\*\/|;)/,
    /(\bOR\b.*=.*|1\s*=\s*1)/i,
  ];

  return !sqlInjectionPatterns.some((pattern) => pattern.test(query));
}
