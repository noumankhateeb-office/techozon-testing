import { cookies, headers } from 'next/headers';
import { adminAuth } from './firebaseAdmin';

export interface SessionUser {
  uid: string;
  email?: string | null;
  role: 'guest' | 'user' | 'hr' | 'admin';
}

export async function getServerUser(): Promise<SessionUser> {
  const token = (await cookies()).get('__Session')?.value            // 1) edge-safe
            || (await headers()).get('Authorization')?.split(' ')[1] // 2) API route
            || null;

  if (!token) return { uid: '', role: 'guest' };

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const role =
      (decoded.role as SessionUser['role'])  // custom claim (recommended)
        ?? 'user';                           // fallback

    return { uid: decoded.uid, email: decoded.email, role };
  } catch {
    return { uid: '', role: 'guest' };
  }
}
