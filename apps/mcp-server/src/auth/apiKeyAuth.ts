// API Key authentication and authorization

import crypto from 'crypto';

export interface AuthContext {
  workspaceId: string;
  userId: string;
  apiKeyId: string;
  permissions: string[];
  rateLimit: number; // requests per minute
  createdAt: Date;
}

export interface RateLimitConfig {
  maxRequestsPerMinute: number;
  maxRequestsPerHour: number;
}

/**
 * Authenticate API key and return auth context
 */
export async function authenticateApiKey(
  apiKey: string
): Promise<AuthContext | null> {
  if (!apiKey || !apiKey.startsWith('vf_')) {
    return null;
  }

  // In production, lookup API key in Subspace
  // For now, mock authentication
  const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');

  if (!keyHash) {
    return null;
  }

  // Mock valid key
  return {
    workspaceId: 'workspace-1',
    userId: 'user-1',
    apiKeyId: keyHash,
    permissions: [
      'projects:read',
      'projects:write',
      'generations:read',
      'generations:write',
      'assets:read',
      'assets:write',
      'workflows:read',
      'workflows:write',
    ],
    rateLimit: 100, // 100 requests per minute
    createdAt: new Date(),
  };
}

/**
 * Check if auth context has permission
 */
export function hasPermission(
  auth: AuthContext,
  permission: string
): boolean {
  return auth.permissions.includes(permission) || auth.permissions.includes('*');
}

/**
 * Rate limiter
 */
export class RateLimiter {
  private requestCounts: Map<string, { count: number; resetTime: number }> =
    new Map();

  constructor(private config: RateLimitConfig) {}

  isAllowed(apiKeyId: string): boolean {
    const now = Date.now();
    const record = this.requestCounts.get(apiKeyId);

    if (!record || now > record.resetTime) {
      // Reset or create new record
      this.requestCounts.set(apiKeyId, {
        count: 1,
        resetTime: now + 60000, // 1 minute
      });
      return true;
    }

    if (record.count >= this.config.maxRequestsPerMinute) {
      return false;
    }

    record.count++;
    return true;
  }

  getRemainingRequests(apiKeyId: string): number {
    const record = this.requestCounts.get(apiKeyId);
    if (!record) {
      return this.config.maxRequestsPerMinute;
    }
    return Math.max(0, this.config.maxRequestsPerMinute - record.count);
  }
}

/**
 * Request validator
 */
export interface RequestValidationOptions {
  requireAuth: boolean;
  requireWorkspace: boolean;
  requiredPermission?: string;
}

export function validateRequest(
  auth: AuthContext | null,
  options: RequestValidationOptions
): { valid: boolean; error?: string } {
  if (options.requireAuth && !auth) {
    return { valid: false, error: 'Missing or invalid API key' };
  }

  if (options.requireWorkspace && !auth?.workspaceId) {
    return { valid: false, error: 'Missing workspace context' };
  }

  if (options.requiredPermission && auth && !hasPermission(auth, options.requiredPermission)) {
    return {
      valid: false,
      error: `Missing required permission: ${options.requiredPermission}`,
    };
  }

  return { valid: true };
}

/**
 * Audit logger
 */
export interface AuditLogEntry {
  timestamp: Date;
  workspaceId: string;
  userId: string;
  action: string;
  resource: string;
  status: 'success' | 'failure';
  details?: Record<string, unknown>;
}

export class AuditLogger {
  private logs: AuditLogEntry[] = [];

  log(
    auth: AuthContext,
    action: string,
    resource: string,
    status: 'success' | 'failure',
    details?: Record<string, unknown>
  ): void {
    const entry: AuditLogEntry = {
      timestamp: new Date(),
      workspaceId: auth.workspaceId,
      userId: auth.userId,
      action,
      resource,
      status,
      details,
    };

    this.logs.push(entry);

    // In production, persist to database
    console.log(`[AUDIT] ${action} ${resource} - ${status}`, details);
  }

  getLogs(workspaceId: string, limit: number = 100): AuditLogEntry[] {
    return this.logs
      .filter((log) => log.workspaceId === workspaceId)
      .slice(-limit);
  }
}

// Global instances
export const auditLogger = new AuditLogger();
export const rateLimiter = new RateLimiter({
  maxRequestsPerMinute: 100,
  maxRequestsPerHour: 10000,
});
