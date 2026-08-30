import { db, AuditLogRow } from '../database/db.ts';

export interface CreateAuditLogParams {
  user_id: string;
  user_name: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  details?: Record<string, any> | string | null;
  ip_address?: string | null;
}

export class AuditLogService {
  public static log(params: CreateAuditLogParams): AuditLogRow {
    let sanitizedDetails: string | null = null;
    if (params.details) {
      if (typeof params.details === 'object') {
        // Sanitize sensitive fields if present
        const copy = { ...params.details };
        if ('password' in copy) copy.password = '[REDACTED]';
        if ('password_hash' in copy) copy.password_hash = '[REDACTED]';
        if ('webhook_url' in copy) copy.webhook_url = '[REDACTED_WEBHOOK]';
        if ('encrypted_url' in copy) copy.encrypted_url = '[REDACTED_ENCRYPTED]';
        sanitizedDetails = JSON.stringify(copy);
      } else {
        sanitizedDetails = String(params.details);
      }
    }

    const logEntry: AuditLogRow = {
      id: db.generateId(),
      user_id: params.user_id,
      user_name: params.user_name,
      action: params.action,
      entity_type: params.entity_type,
      entity_id: params.entity_id || null,
      details: sanitizedDetails,
      ip_address: params.ip_address || null,
      created_at: new Date().toISOString(),
    };

    db.schema.audit_logs.unshift(logEntry);
    // Keep max 500 audit logs
    if (db.schema.audit_logs.length > 500) {
      db.schema.audit_logs = db.schema.audit_logs.slice(0, 500);
    }
    db.save();
    return logEntry;
  }

  public static getLogs(page: number = 1, limit: number = 20) {
    const all = db.schema.audit_logs;
    const total = all.length;
    const startIndex = (page - 1) * limit;
    const items = all.slice(startIndex, startIndex + limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }
}
