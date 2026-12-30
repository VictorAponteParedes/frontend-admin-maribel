import { create } from "zustand";
import { APP_STORAGE_KEYS } from "@/config/constants";
import { authService } from "@/features/auth/services/auth.service";

export type UserRole = "ADMIN" | "MANAGER" | "STAFF";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  permissions: string[];
}

const AUTH_USER_STORAGE_KEY = "maribel_admin_auth_user";

const loadStoredUser = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
};

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  initAuth: () => Promise<void>;
  login: (user: AuthUser, token: string, refreshToken?: string) => void;
  logout: () => void;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const initialToken = localStorage.getItem(APP_STORAGE_KEYS.AUTH_TOKEN);

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialToken ? loadStoredUser() : null,
  token: initialToken,
  isAuthenticated: Boolean(initialToken),
  initAuth: async () => {
    const token = localStorage.getItem(APP_STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      set({ isAuthenticated: false, user: null, token: null });
      return;
    }

    try {
      const profile = await authService.getProfile();
      localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(profile));
      set({ user: profile, token, isAuthenticated: true });
    } catch {
      localStorage.removeItem(APP_STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(APP_STORAGE_KEYS.AUTH_REFRESH_TOKEN);
      localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      set({ user: null, token: null, isAuthenticated: false });
    }
  },
  login: (user: AuthUser, token: string, refreshToken?: string) => {
    localStorage.setItem(APP_STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
    if (refreshToken) {
      localStorage.setItem(APP_STORAGE_KEYS.AUTH_REFRESH_TOKEN, refreshToken);
    }
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem(APP_STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(APP_STORAGE_KEYS.AUTH_REFRESH_TOKEN);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    set({ user: null, token: null, isAuthenticated: false });
  },
  hasRole: (roles: UserRole | UserRole[]) => {
    const user = get().user;
    if (!user) return false;
    if (user.role === "ADMIN") return true;
    const targetRoles = Array.isArray(roles) ? roles : [roles];
    return targetRoles.includes(user.role);
  },
  hasPermission: (permission: string) => {
    const user = get().user;
    if (!user) return false;
    if (user.role === "ADMIN" || user.permissions?.includes("*")) return true;
    return user.permissions?.includes(permission) ?? false;
  },
  hasAnyPermission: (permissions: string[]) => {
    const user = get().user;
    if (!user) return false;
    if (user.role === "ADMIN" || user.permissions?.includes("*")) return true;
    return permissions.some((p) => user.permissions?.includes(p));
  },
  hasAllPermissions: (permissions: string[]) => {
    const user = get().user;
    if (!user) return false;
    if (user.role === "ADMIN" || user.permissions?.includes("*")) return true;
    return permissions.every((p) => user.permissions?.includes(p));
  },
}));
