// ═══════════════════════════════════════════════════════════════════════════
// AUTH SERVICE - Standalone JWT Implementation
// ═══════════════════════════════════════════════════════════════════════════

import { api, setToken, setUser, removeToken } from './api';

export interface User {
    id: string;
    name: string;
    email: string;
    role: 'customer' | 'admin';
}

export const authService = {
    // ─────────────────────────────────────────────────────────────────────────────
    // Login with Email/Password
    // ─────────────────────────────────────────────────────────────────────────────
    login: async (email: string, password: string) => {
        const res = await api.post('/auth/login', { email, password }) as any;

        if (res.success && res.data) {
            setToken(res.data.token);
            setUser(res.data.user);
            return { success: true, user: res.data.user };
        }

        return { success: false, error: res.error?.message };
    },

    // ─────────────────────────────────────────────────────────────────────────────
    // Registration
    // ─────────────────────────────────────────────────────────────────────────────
    register: async (name: string, email: string, password: string) => {
        const res = await api.post('/auth/register', { name, email, password }) as any;

        if (res.success && res.data) {
            setToken(res.data.token);
            setUser(res.data.user);
            return { success: true, user: res.data.user };
        }

        return { success: false, error: res.error?.message };
    },

    // ─────────────────────────────────────────────────────────────────────────────
    // Persistence & Logout
    // ─────────────────────────────────────────────────────────────────────────────
    logout: () => {
        removeToken();
        localStorage.removeItem('oakya_user');
        window.location.href = '/login';
    },

    getCurrentUser: (): User | null => {
        const user = localStorage.getItem('oakya_user');
        return user ? JSON.parse(user) : null;
    },

    isAdmin: (): boolean => {
        const user = authService.getCurrentUser();
        return user?.role === 'admin';
    }
};

export default authService;
