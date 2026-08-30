import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db, UserRow } from '../database/db.ts';
import { ENV } from '../config/env.ts';

export interface UserDTO {
  id: string;
  username: string;
  name: string;
  avatar_color: string;
  avatar_initial: string;
}

export class AuthService {
  public static toDTO(user: UserRow): UserDTO {
    return {
      id: user.id,
      username: user.username,
      name: user.name,
      avatar_color: user.avatar_color,
      avatar_initial: user.avatar_initial,
    };
  }

  public static async login(username: string, password: string): Promise<{ token: string; user: UserDTO }> {
    const cleanUsername = (username || '').trim().toLowerCase();
    const user = db.schema.users.find((u) => u.username.toLowerCase() === cleanUsername);

    if (!user) {
      throw new Error('Username atau password tidak valid.');
    }

    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      throw new Error('Username atau password tidak valid.');
    }

    const payload = {
      id: user.id,
      username: user.username,
      name: user.name,
    };

    const token = jwt.sign(payload, ENV.JWT_SECRET, {
      expiresIn: ENV.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });

    return {
      token,
      user: this.toDTO(user),
    };
  }

  public static verifyToken(token: string): { id: string; username: string; name: string } {
    try {
      return jwt.verify(token, ENV.JWT_SECRET) as { id: string; username: string; name: string };
    } catch {
      throw new Error('Sesi telah berakhir atau token tidak valid. Silakan login kembali.');
    }
  }

  public static getUserById(id: string): UserRow | undefined {
    return db.schema.users.find((u) => u.id === id);
  }

  public static getAllUsers(): UserDTO[] {
    return db.schema.users.map((u) => this.toDTO(u));
  }
}
