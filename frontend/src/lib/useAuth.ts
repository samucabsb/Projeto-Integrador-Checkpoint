import { useMemo } from 'react';

interface AuthUser {
  id: number;
  username: string;
  role: string;
}

function decodeJWT(token: string): any {
  try {
    const payload = token.split('.')[1];
    const decoded = atob(payload);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export function useAuth(): AuthUser | null {
  return useMemo(() => {
    const token = localStorage.getItem('checkpoint_access_token');
    if (!token) return null;
    
    const decoded = decodeJWT(token);
    if (!decoded) return null;

    // Check if token is expired
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      return null;
    }

    return {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role || 'user',
    };
  }, []);
}

export function isAdmin(): boolean {
  const user = useAuth();
  return user?.role === 'admin';
}
