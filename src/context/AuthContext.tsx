import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';

export interface AuthUser {
  token: string;
  userId: string;
  username: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_STORAGE_KEY = 'fashion_gpt_auth';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!stored) return null;
      const parsed = JSON.parse(stored) as any;
      // Normalise legacy sessions that stored user_id (snake_case) instead of userId
      return {
        token: parsed.token,
        userId: parsed.userId ?? parsed.user_id ?? '',
        username: parsed.username,
      };
    } catch {
      return null;
    }
  });

  const login = (authUser: AuthUser) => {
    setUser(authUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
    try {
      // Clear all cached queries so the new user sees their own data fresh
      const { queryClient } = (window as any).__fashionGPTQueryClient || {};
      queryClient?.clear();
    } catch {}
  };

  const logout = () => {
    try {
      // Clear all cached queries so the next user doesn't see stale data
      const { queryClient } = (window as any).__fashionGPTQueryClient || {};
      queryClient?.clear();
    } catch {}
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
