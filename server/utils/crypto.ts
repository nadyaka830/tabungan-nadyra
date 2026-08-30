import crypto from 'crypto';
import { ENV } from '../config/env.ts';

// Derive 32-byte key from DISCORD_WEBHOOK_ENCRYPTION_KEY
function getKey(): Buffer {
  return crypto.createHash('sha256').update(ENV.DISCORD_WEBHOOK_ENCRYPTION_KEY).digest();
}

export interface EncryptedData {
  encryptedText: string;
  iv: string;
  authTag: string;
}

export function encryptString(plainText: string): EncryptedData {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  let encrypted = cipher.update(plainText, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return {
    encryptedText: encrypted,
    iv: iv.toString('hex'),
    authTag,
  };
}

export function decryptString(data: EncryptedData): string {
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(data.iv, 'hex'));
  decipher.setAuthTag(Buffer.from(data.authTag, 'hex'));
  let decrypted = decipher.update(data.encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

export function maskWebhookUrl(url: string | null | undefined): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length >= 3) {
      const id = parts[parts.length - 2];
      return `https://discord.com/api/webhooks/${id}/••••••••••••`;
    }
    return 'https://discord.com/api/webhooks/••••••••••••';
  } catch {
    return '••••••••••••••••••••••••';
  }
}
