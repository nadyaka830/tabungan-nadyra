import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'nadyaka_and_ara_secure_jwt_secret_key_2026_love',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  DISCORD_WEBHOOK_ENCRYPTION_KEY: process.env.DISCORD_WEBHOOK_ENCRYPTION_KEY || 'c4a89f921bc3987e4165d6e28892d1fa3e59021a839e248b11c97a542b8ef901',
};
