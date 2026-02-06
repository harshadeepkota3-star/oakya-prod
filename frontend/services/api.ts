// ═══════════════════════════════════════════════════════════════════════════
// API SERVICE - Production HTTP Client for JWT Auth
// ═══════════════════════════════════════════════════════════════════════════

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// Token Management
// ─────────────────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'oakya_auth_token';
const USER_KEY = 'oakya_user';

export const setToken = (token: string) => localStorage.setItem(STORAGE_KEY, token);
export const getToken = () => localStorage.getItem(STORAGE_KEY);
export const removeToken = () => localStorage.removeItem(STORAGE_KEY);

export const setUser = (user: any) => localStorage.setItem(USER_KEY, JSON.stringify(user));
export const getUser = () => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
};

// ─────────────────────────────────────────────────────────────────────────────
// Core Request Handler
// ─────────────────────────────────────────────────────────────────────────────
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = getToken();

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    };

    try {
        const response = await fetch(url, { ...options, headers });

        // Handle Token Expiry
        if (response.status === 401) {
            removeToken();
            localStorage.removeItem(USER_KEY);
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: {
                    code: data.error?.code || 'API_ERROR',
                    message: data.error?.message || 'An unexpected error occurred',
                },
            };
        }

        return data;
    } catch (error: any) {
        return {
            success: false,
            error: { code: 'NETWORK_ERROR', message: 'Connection to server failed.' },
        };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Exported API Methods
// ─────────────────────────────────────────────────────────────────────────────
export const api = {
    get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
    post: <T>(endpoint: string, body?: any) => request<T>(endpoint, {
        method: 'POST', body: JSON.stringify(body)
    }),
    put: <T>(endpoint: string, body?: any) => request<T>(endpoint, {
        method: 'PUT', body: JSON.stringify(body)
    }),
    delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};

export default api;
