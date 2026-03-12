/**
 * hooks/useAuth.ts
 * Auth functions using local SQLite — no network calls, fully offline.
 */
import { useState } from 'react';
import { getDb } from '../lib/db';

// ─── Simple hash (production-д device keychain + bcrypt ашиглана) ─────────────
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  // ─── БҮРТГҮҮЛЭХ ─────────────────────────────────────────────────────────────
  async function register(data: {
    name: string;
    gender: string;
    password: string;
    country?: string;
    province?: string;
    location?: string;
    birthYear?: number;
    birthMonth?: number;
    birthDay?: number;
    securityQuestion?: string;
    securityAnswer?: string;
  }) {
    setLoading(true);
    setError(null);
    try {
      const db = await getDb();

      const existing = await db.getFirstAsync<{ id: string }>(
        'SELECT id FROM user WHERE name = ?',
        [data.name.trim()]
      );
      if (existing) {
        setError('Энэ нэр аль хэдийн бүртгэлтэй байна.');
        return { success: false };
      }

      const id = generateId();
      await db.runAsync(
        `INSERT INTO user
          (id, name, gender, password, country, province, location,
           birth_year, birth_month, birth_day, security_question, security_answer)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.name.trim(),
          data.gender ?? '',
          simpleHash(data.password),
          data.country ?? '',
          data.province ?? '',
          data.location ?? '',
          data.birthYear ?? null,
          data.birthMonth ?? null,
          data.birthDay ?? null,
          data.securityQuestion ?? '',
          data.securityAnswer
            ? simpleHash(data.securityAnswer.trim().toLowerCase())
            : '',
        ]
      );

      return { success: true, userId: id };
    } catch (e: any) {
      setError('Бүртгэл үүсгэхэд алдаа гарлаа: ' + (e?.message ?? ''));
      return { success: false };
    } finally {
      setLoading(false);
    }
  }

  // ─── НЭВТРЭХ ────────────────────────────────────────────────────────────────
  async function login(name: string, password: string) {
    setLoading(true);
    setError(null);
    try {
      const db = await getDb();
      const user = await db.getFirstAsync<{ id: string; name: string }>(
        'SELECT id, name FROM user WHERE name = ? AND password = ?',
        [name.trim(), simpleHash(password)]
      );
      if (!user) {
        setError('Нэр эсвэл нууц үг буруу байна.');
        return { success: false };
      }
      return { success: true, user, userId: user.id };
    } catch (e: any) {
      setError('Нэвтрэхэд алдаа гарлаа.');
      return { success: false };
    } finally {
      setLoading(false);
    }
  }

  // ─── НУУЦ ҮГ СЭРГЭЭХ — 1: нэр шалгах ──────────────────────────────────────
  async function checkUserExists(name: string): Promise<{
    success: boolean;
    userId?: string;
    securityQuestion?: string | null;
  }> {
    setLoading(true);
    setError(null);
    try {
      const db = await getDb();
      const user = await db.getFirstAsync<{
        id: string;
        security_question: string;
      }>(
        'SELECT id, security_question FROM user WHERE name = ?',
        [name.trim()]
      );
      if (!user) {
        setError('Энэ нэртэй хэрэглэгч олдсонгүй.');
        return { success: false };
      }
      return {
        success: true,
        userId: user.id,
        securityQuestion: user.security_question,
      };
    } catch (e: any) {
      setError('Алдаа гарлаа.');
      return { success: false };
    } finally {
      setLoading(false);
    }
  }

  // ─── НУУЦ ҮГ СЭРГЭЭХ — 2: нууц асуулт шалгах ──────────────────────────────
  async function verifySecurityAnswer(userId: string, answer: string) {
    setLoading(true);
    setError(null);
    try {
      const db = await getDb();
      const normalizedAnswer = answer.trim().toLowerCase();
      const hashedAnswer     = simpleHash(normalizedAnswer);

      const user = await db.getFirstAsync<{ id: string; security_answer: string }>(
        'SELECT id, security_answer FROM user WHERE id = ?',
        [userId]
      );
      if (!user) {
        setError('Хэрэглэгч олдсонгүй.');
        return { success: false };
      }

      const stored = user.security_answer ?? '';
      const isMatch = stored === hashedAnswer || stored === normalizedAnswer;

      if (!isMatch) {
        setError('Нууц асуултын хариулт буруу байна.');
        return { success: false };
      }

      // Plain text байвал hash болгон шинэчлэх
      if (stored === normalizedAnswer) {
        await db.runAsync(
          'UPDATE user SET security_answer = ? WHERE id = ?',
          [hashedAnswer, userId]
        );
      }

      return { success: true };
    } catch (e: any) {
      setError('Алдаа гарлаа.');
      return { success: false };
    } finally {
      setLoading(false);
    }
  }

  // ─── НУУЦ ҮГ СЭРГЭЭХ — 3: шинэ нууц үг ────────────────────────────────────
  async function resetPassword(userId: string, newPassword: string) {
    setLoading(true);
    setError(null);
    try {
      const db = await getDb();
      await db.runAsync(
        'UPDATE user SET password = ? WHERE id = ?',
        [simpleHash(newPassword), userId]
      );
      return { success: true };
    } catch (e: any) {
      setError('Нууц үг шинэчлэхэд алдаа гарлаа.');
      return { success: false };
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    error,
    setError,
    register,
    login,
    checkUserExists,
    verifySecurityAnswer,
    resetPassword,
  };
}
